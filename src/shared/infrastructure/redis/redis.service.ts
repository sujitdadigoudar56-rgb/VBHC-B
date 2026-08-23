import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { RedisConfig } from '../../../config/redis.config';

/**
 * Thin wrapper around ioredis. Redis is cache-aside only (Section 8 / 10 of the
 * architecture plan) — it is never the source of truth, so every read here must
 * tolerate a miss and fall back to Postgres.
 */
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client!: Redis;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit(): void {
    const { host, port, password } =
      this.configService.get<RedisConfig>('redis')!;
    this.client = new Redis({
      host,
      port,
      password,
      lazyConnect: false,
      maxRetriesPerRequest: 1,
      // Critical for cache-aside: ioredis otherwise QUEUES commands while
      // disconnected, so a get() never settles and the request that was merely
      // trying to read cache hangs instead of falling through to Postgres.
      // Failing fast is what makes "Redis is down" a cache miss, not an outage.
      enableOfflineQueue: false,
      connectTimeout: 2000,
      // Back off reconnect attempts rather than hammering a dead server.
      retryStrategy: (attempt) => Math.min(attempt * 500, 10_000),
    });
    // Logged at debug: with enableOfflineQueue off, a down Redis emits an error
    // per reconnect attempt, and that is an expected degraded state (cache
    // misses), not an application failure worth an ERROR line per attempt.
    this.client.on('error', (err) =>
      this.logger.debug(
        `Redis unavailable (serving cache misses): ${err.message}`,
      ),
    );
    this.client.on('connect', () => this.logger.log('Connected to Redis'));
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.quit();
  }

  getClient(): Redis {
    return this.client;
  }

  /**
   * Cache-aside reads/writes never throw — a disconnected or unavailable Redis
   * must degrade to "always a miss", never break the request it's caching for
   * (Section 8/10: Redis is never the source of truth).
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await this.client.get(key);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch {
      // swallow — see get() comment above
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch {
      // swallow — see get() comment above
    }
  }

  /** Delete every key matching a prefix, e.g. cache eviction on a *Published event. */
  async delByPrefix(prefix: string): Promise<void> {
    try {
      const stream = this.client.scanStream({
        match: `${prefix}*`,
        count: 100,
      });
      const pipeline = this.client.pipeline();
      let queued = 0;

      for await (const keys of stream as AsyncIterable<string[]>) {
        if (keys.length) {
          keys.forEach((key) => pipeline.del(key));
          queued += keys.length;
        }
      }

      if (queued > 0) await pipeline.exec();
    } catch {
      // swallow — see get() comment above
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      const pong = await this.client.ping();
      return pong === 'PONG';
    } catch {
      return false;
    }
  }
}
