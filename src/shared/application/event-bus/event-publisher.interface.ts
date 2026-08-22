import { DomainEvent } from '../../domain/domain-event';

/**
 * Every module depends on this interface, never on EventEmitter2 directly
 * (Section 8/13/29 of the architecture plan). Swapping the concrete binding to
 * SNS/SQS later — module by module, starting with Media — needs no call-site
 * changes anywhere else in the codebase.
 */
export const EVENT_PUBLISHER = Symbol('EVENT_PUBLISHER');

export interface IEventPublisher {
  publish<T>(event: DomainEvent<T>): Promise<void> | void;
}
