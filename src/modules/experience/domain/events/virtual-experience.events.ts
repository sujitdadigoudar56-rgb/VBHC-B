import { DomainEvent } from '../../../../shared/domain/domain-event';

export const VIRTUAL_EXPERIENCE_EVENTS = {
  CHANGED: 'experience.virtual-experience.changed',
} as const;

/**
 * One "changed" event rather than created/updated/deleted variants: consumers
 * of this content (today, frontend cache invalidation) care that the published
 * set moved, never which row moved or how.
 */
export interface VirtualExperienceChangedPayload {
  virtualExperienceId?: string;
}

export class VirtualExperienceChangedEvent extends DomainEvent<VirtualExperienceChangedPayload> {
  constructor(
    payload: VirtualExperienceChangedPayload = {},
    correlationId?: string,
  ) {
    super(VIRTUAL_EXPERIENCE_EVENTS.CHANGED, payload, correlationId);
  }
}
