import { DomainEvent } from '../../../../../shared/domain/domain-event';

export const TESTIMONIAL_EVENTS = {
  CHANGED: 'content.testimonial.changed',
} as const;

/**
 * One "changed" event rather than created/updated/deleted variants: consumers
 * of this content (today, frontend cache invalidation) care that the published
 * set moved, never which row moved or how.
 */
export interface TestimonialChangedPayload {
  testimonialId?: string;
}

export class TestimonialChangedEvent extends DomainEvent<TestimonialChangedPayload> {
  constructor(payload: TestimonialChangedPayload = {}, correlationId?: string) {
    super(TESTIMONIAL_EVENTS.CHANGED, payload, correlationId);
  }
}
