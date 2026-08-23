import { Module } from '@nestjs/common';
import { SITE_REVALIDATOR } from './domain/site-revalidator.interface';
import { HttpSiteRevalidatorAdapter } from './infrastructure/adapters/http-site-revalidator.adapter';
import { SiteRevalidationListener } from './application/site-revalidation.listener';

/**
 * Keeps the Next.js frontend's ISR caches in step with content publishes.
 *
 * Its own module rather than a corner of Notification: notifying a human and
 * invalidating a web cache fail differently, are configured differently, and
 * would be extracted into different services (Section 29). Like Notification it
 * is a pure event consumer with no controllers.
 *
 * The HTTP adapter is bound behind ISiteRevalidator so the delivery mechanism
 * can become SNS/SQS, or a CDN purge, without touching the listener.
 */
@Module({
  providers: [
    { provide: SITE_REVALIDATOR, useClass: HttpSiteRevalidatorAdapter },
    SiteRevalidationListener,
  ],
  exports: [SITE_REVALIDATOR],
})
export class SiteRevalidationModule {}
