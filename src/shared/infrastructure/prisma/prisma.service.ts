import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../../../generated/prisma/client';

/**
 * Thin wrapper around the generated Prisma client, exposed application-wide via
 * PrismaModule. Every bounded-context repository injects this instead of
 * instantiating its own PrismaClient, so the app shares one connection pool.
 *
 * Prisma 7's "prisma-client" generator requires an explicit driver adapter for
 * SQL providers (see .agents/skills/prisma-upgrade-v7) — there is no bundled
 * engine binary anymore.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL as string,
      connectionTimeoutMillis: 5000,
    });
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log('Connected to PostgreSQL');
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  /**
   * True when the connection pool can actually round-trip a query — used by the
   * /health/ready endpoint (Section 8, Observability).
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
