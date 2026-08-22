import { randomUUID } from 'crypto';

/**
 * Base shape for every domain/integration event in the system (Section 13 of the
 * architecture plan). Emitted in-process today via EventEmitter2 (see
 * shared/application/event-bus), shaped so a later swap to SNS/SQS per bounded
 * context needs no call-site changes — only the IEventPublisher binding changes.
 */
export abstract class DomainEvent<TPayload = unknown> {
  readonly eventId: string = randomUUID();
  readonly occurredAt: Date = new Date();
  /** Propagated from the originating HTTP request so async processing stays traceable. */
  readonly correlationId?: string;

  protected constructor(
    public readonly eventName: string,
    public readonly payload: TPayload,
    correlationId?: string,
  ) {
    this.correlationId = correlationId;
  }
}
