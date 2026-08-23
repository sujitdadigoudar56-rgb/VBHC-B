import { DomainEvent } from '../../../../../shared/domain/domain-event';

export interface PressReleasePublishedPayload {
  pressReleaseId: string;
  slug: string;
}

export class PressReleasePublishedEvent extends DomainEvent<PressReleasePublishedPayload> {
  constructor(payload: PressReleasePublishedPayload, correlationId?: string) {
    super('content.press-release.published', payload, correlationId);
  }
}
