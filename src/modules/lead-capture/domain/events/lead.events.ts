import { DomainEvent } from '../../../../shared/domain/domain-event';

export const LEAD_SUBMITTED_EVENTS = {
  CONSULTATION_REQUEST: 'lead.consultation-request.submitted',
  NRI_ENQUIRY: 'lead.nri-enquiry.submitted',
  SCHEDULED_CALL: 'lead.scheduled-call.submitted',
  CHAT_MESSAGE: 'lead.chat-message.submitted',
} as const;

export interface LeadSubmittedPayload {
  leadId: string;
  leadType:
    'CONSULTATION_REQUEST' | 'NRI_ENQUIRY' | 'SCHEDULED_CALL' | 'CHAT_MESSAGE';
  fullName: string;
  email: string;
  phoneNumber?: string;
  /** Label/value rows surfaced in the internal alert email. */
  details?: Array<{ label: string; value: string }>;
}

export class ConsultationRequestSubmittedEvent extends DomainEvent<LeadSubmittedPayload> {
  constructor(payload: LeadSubmittedPayload, correlationId?: string) {
    super(LEAD_SUBMITTED_EVENTS.CONSULTATION_REQUEST, payload, correlationId);
  }
}

export class NriEnquirySubmittedEvent extends DomainEvent<LeadSubmittedPayload> {
  constructor(payload: LeadSubmittedPayload, correlationId?: string) {
    super(LEAD_SUBMITTED_EVENTS.NRI_ENQUIRY, payload, correlationId);
  }
}

export class ScheduledCallSubmittedEvent extends DomainEvent<LeadSubmittedPayload> {
  constructor(payload: LeadSubmittedPayload, correlationId?: string) {
    super(LEAD_SUBMITTED_EVENTS.SCHEDULED_CALL, payload, correlationId);
  }
}

export class ChatMessageSubmittedEvent extends DomainEvent<LeadSubmittedPayload> {
  constructor(payload: LeadSubmittedPayload, correlationId?: string) {
    super(LEAD_SUBMITTED_EVENTS.CHAT_MESSAGE, payload, correlationId);
  }
}

export interface LeadStatusChangedPayload {
  leadId: string;
  leadType: LeadSubmittedPayload['leadType'];
  previousStatus: string;
  newStatus: string;
}

export class LeadStatusChangedEvent extends DomainEvent<LeadStatusChangedPayload> {
  constructor(payload: LeadStatusChangedPayload, correlationId?: string) {
    super('lead.status.changed', payload, correlationId);
  }
}
