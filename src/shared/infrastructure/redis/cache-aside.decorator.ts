import { RedisService } from './redis.service';

export interface CacheableOptions {
  /** Cache key prefix, e.g. 'projects:list'. Combined with a stable hash of the method args. */
  keyPrefix: string;
  ttlSeconds: number;
}

type AsyncMethod = (...args: unknown[]) => Promise<unknown>;

/**
 * Cache-aside decorator for read-only application-service methods (Section 8 /
 * 10 of the architecture plan). The decorated class MUST have a `redisService:
 * RedisService` property (constructor-injected) — this decorator reads `this.redisService`
 * at call time rather than injecting it itself, since decorators run outside Nest's DI context.
 *
 * On a cache miss it calls through to Postgres via the original method and populates
 * Redis; Redis is never treated as the source of truth. Cache eviction happens
 * explicitly in each domain's *Published/*Updated event handler via
 * RedisService.delByPrefix(), not via TTL alone.
 *
 * Generic over the decorated method's own signature (rather than the fixed
 * `AsyncMethod` alias) so TypeScript's decorator-return-type check — which
 * requires the returned descriptor to be assignable back to the original
 * method's exact type — is satisfied for every caller's real return type.
 */
export function Cacheable<T extends AsyncMethod>(options: CacheableOptions) {
  return function (
    _target: object,
    _propertyKey: string | symbol,
    descriptor: TypedPropertyDescriptor<T>,
  ): TypedPropertyDescriptor<T> {
    const original = descriptor.value;
    if (!original) return descriptor;

    const wrapped = async function (
      this: { redisService?: RedisService },
      ...args: unknown[]
    ): Promise<unknown> {
      const redis = this.redisService;
      if (!redis) {
        // No RedisService on this instance (e.g. a unit test double) — behave as a passthrough.
        return original.apply(this, args);
      }

      const key = `${options.keyPrefix}:${stableArgsKey(args)}`;
      const cached = await redis.get<unknown>(key);
      if (cached !== null) return cached;

      // `strictBindCallApply` is off in tsconfig (Nest CLI default), which otherwise
      // widens Function.prototype.apply's return to `any` — cast back to `unknown` explicitly.
      const result = (await original.apply(this, args)) as unknown;
      await redis.set(key, result, options.ttlSeconds);
      return result;
    };

    descriptor.value = wrapped as T;
    return descriptor;
  };
}

function stableArgsKey(args: unknown[]): string {
  return JSON.stringify(args, (_key, value: unknown) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.keys(value)
          .sort()
          .reduce<Record<string, unknown>>((acc, k) => {
            acc[k] = (value as Record<string, unknown>)[k];
            return acc;
          }, {})
      : value,
  );
}
