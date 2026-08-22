import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marks a controller/handler as not requiring admin JWT authentication — every
 * public GET/POST endpoint in Section 5 of the API surface uses this. Everything
 * else is authenticated by default (JwtAuthGuard is registered as a global guard).
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
