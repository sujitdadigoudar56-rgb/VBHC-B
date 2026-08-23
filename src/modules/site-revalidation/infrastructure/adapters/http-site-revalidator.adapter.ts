import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { RevalidationConfig } from '../../../../config/revalidation.config';
import type {
  ISiteRevalidator,
  RevalidatableEntity,
} from '../../domain/site-revalidator.interface';

/**
 * Calls the Next.js ISR revalidation webhook over HTTP.
 *
 * Deliberately fire-and-forget from the caller's perspective: publishing
 * content must never fail, or even slow down, because the web tier is
 * unreachable. The worst case is a page serving stale content until its own
 * revalidate window expires, which is exactly the behaviour we had before this
 * webhook existed.
 */
@Injectable()
export class HttpSiteRevalidatorAdapter implements ISiteRevalidator {
  private readonly logger = new Logger(HttpSiteRevalidatorAdapter.name);
  private readonly config: RevalidationConfig;

  constructor(configService: ConfigService) {
    this.config = configService.get<RevalidationConfig>('revalidation')!;
  }

  async revalidate(
    entityType: RevalidatableEntity,
    options: { slug?: string; correlationId?: string } = {},
  ): Promise<void> {
    const { webhookUrl, secret, timeoutMs } = this.config;

    // Unconfigured is a normal local/test state, not an error — the site simply
    // falls back to time-based ISR.
    if (!webhookUrl || !secret) {
      this.logger.debug(
        `Revalidation not configured; skipping ${entityType}${options.slug ? ` (${options.slug})` : ''}`,
      );
      return;
    }

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-secret': secret,
          ...(options.correlationId
            ? { 'x-correlation-id': options.correlationId }
            : {}),
        },
        body: JSON.stringify({ entityType, slug: options.slug }),
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        // Surfaced at warn, not error: the publish itself succeeded.
        this.logger.warn(
          `Revalidation for ${entityType} returned ${response.status} ${response.statusText}`,
        );
        return;
      }

      this.logger.log(
        `Revalidated ${entityType}${options.slug ? ` (${options.slug})` : ''} [correlationId=${options.correlationId ?? 'n/a'}]`,
      );
    } catch (error) {
      this.logger.warn(
        `Revalidation for ${entityType} failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
