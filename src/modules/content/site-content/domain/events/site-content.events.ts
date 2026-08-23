import { DomainEvent } from '../../../../../shared/domain/domain-event';

export const SITE_CONTENT_EVENTS = {
  CHANGED: 'content.site-content.changed',
} as const;

export interface SiteContentChangedPayload {
  /** Lets a consumer narrow revalidation to the page that owns the section. */
  sectionKey?: string;
}

export class SiteContentChangedEvent extends DomainEvent<SiteContentChangedPayload> {
  constructor(payload: SiteContentChangedPayload = {}, correlationId?: string) {
    super(SITE_CONTENT_EVENTS.CHANGED, payload, correlationId);
  }
}
