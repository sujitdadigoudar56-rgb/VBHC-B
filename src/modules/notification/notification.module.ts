import { Module } from '@nestjs/common';
import { MAILER } from './domain/mailer.interface';
import { SmtpMailerAdapter } from './infrastructure/adapters/smtp-mailer.adapter';
import { NotificationService } from './application/notification.service';
import { LeadNotificationListener } from './application/lead-notification.listener';

/**
 * Notification bounded context. Purely a consumer of domain events — it exposes
 * no controllers and nothing calls into it directly. SMS/FCM would join as
 * additional adapters behind IMailer-style interfaces (Section 29).
 */
@Module({
  providers: [
    { provide: MAILER, useClass: SmtpMailerAdapter },
    NotificationService,
    LeadNotificationListener,
  ],
})
export class NotificationModule {}
