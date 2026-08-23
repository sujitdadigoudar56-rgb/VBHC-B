import { DomainEvent } from '../../../../../shared/domain/domain-event';

export const LATEST_UPDATE_EVENTS = {
  PUBLISHED: 'content.latest-update.published',
} as const;

export interface LatestUpdatePublishedPayload {
  latestUpdateId: string;
  slug: string;
}

export class LatestUpdatePublishedEvent extends DomainEvent<LatestUpdatePublishedPayload> {
  constructor(payload: LatestUpdatePublishedPayload, correlationId?: string) {
    super(LATEST_UPDATE_EVENTS.PUBLISHED, payload, correlationId);
  }
}
