import { registerAs } from '@nestjs/config';

export interface RevalidationConfig {
  /** Full URL of the frontend's ISR webhook, e.g. https://vbhc.com/api/revalidate. */
  webhookUrl?: string;
  /** Shared secret sent as x-revalidate-secret; must match the frontend's. */
  secret?: string;
  timeoutMs: number;
}

export default registerAs('revalidation', (): RevalidationConfig => ({
  webhookUrl: process.env.FRONTEND_REVALIDATE_URL || undefined,
  secret: process.env.REVALIDATE_SECRET || undefined,
  timeoutMs: parseInt(process.env.REVALIDATE_TIMEOUT_MS ?? '5000', 10),
}));
