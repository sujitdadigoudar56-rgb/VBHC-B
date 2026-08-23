import { DomainEvent } from '../../../../../shared/domain/domain-event';

export const PRESS_RELEASE_EVENTS = {
  PUBLISHED: 'content.press-release.published',
} as const;

export interface PressReleasePublishedPayload {
  pressReleaseId: string;
  slug: string;
}

export class PressReleasePublishedEvent extends DomainEvent<PressReleasePublishedPayload> {
  constructor(payload: PressReleasePublishedPayload, correlationId?: string) {
    super(PRESS_RELEASE_EVENTS.PUBLISHED, payload, correlationId);
  }
}
