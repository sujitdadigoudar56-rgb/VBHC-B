import { DomainEvent } from '../../../../../shared/domain/domain-event';

export interface LatestUpdatePublishedPayload {
  latestUpdateId: string;
  slug: string;
}

export class LatestUpdatePublishedEvent extends DomainEvent<LatestUpdatePublishedPayload> {
  constructor(payload: LatestUpdatePublishedPayload, correlationId?: string) {
    super('content.latest-update.published', payload, correlationId);
  }
}
