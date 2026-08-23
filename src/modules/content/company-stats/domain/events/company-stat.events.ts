import { DomainEvent } from '../../../../../shared/domain/domain-event';

export const COMPANY_STAT_EVENTS = {
  CHANGED: 'content.company-stat.changed',
} as const;

/**
 * One "changed" event rather than created/updated/deleted variants: consumers
 * of this content (today, frontend cache invalidation) care that the published
 * set moved, never which row moved or how.
 */
export interface CompanyStatChangedPayload {
  companyStatId?: string;
}

export class CompanyStatChangedEvent extends DomainEvent<CompanyStatChangedPayload> {
  constructor(payload: CompanyStatChangedPayload = {}, correlationId?: string) {
    super(COMPANY_STAT_EVENTS.CHANGED, payload, correlationId);
  }
}
