import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  LEAD_SUBMITTED_EVENTS,
  type LeadSubmittedPayload,
} from '../../lead-capture/domain/events/lead.events';
import type { DomainEvent } from '../../../shared/domain/domain-event';
import { NotificationService } from './notification.service';

/**
 * Notification is a leaf CONSUMER of the lead events (Section 3 of the plan) —
 * Lead Capture publishes and moves on, it never calls this module. That keeps
 * a mail outage from ever affecting whether a lead is captured.
 *
 * Handlers are idempotent-safe in the sense that re-delivering an event only
 * re-sends mail; nothing here mutates domain state.
 */
@Injectable()
export class LeadNotificationListener {
  private readonly logger = new Logger(LeadNotificationListener.name);

  constructor(private readonly notificationService: NotificationService) {}

  @OnEvent(LEAD_SUBMITTED_EVENTS.CONSULTATION_REQUEST)
  @OnEvent(LEAD_SUBMITTED_EVENTS.NRI_ENQUIRY)
  @OnEvent(LEAD_SUBMITTED_EVENTS.SCHEDULED_CALL)
  @OnEvent(LEAD_SUBMITTED_EVENTS.CHAT_MESSAGE)
  async handleLeadSubmitted(
    event: DomainEvent<LeadSubmittedPayload>,
  ): Promise<void> {
    const { leadType, leadId, ...data } = event.payload;
    this.logger.log(
      `Notifying for ${leadType} ${leadId} [correlationId=${event.correlationId ?? 'n/a'}]`,
    );

    // Both sends already swallow their own failures inside the mailer adapter.
    await Promise.all([
      this.notificationService.sendLeadConfirmation(leadType, data),
      this.notificationService.sendInternalLeadAlert(leadType, data),
    ]);
  }
}
