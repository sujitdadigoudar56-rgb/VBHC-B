import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DomainEvent } from '../../domain/domain-event';
import { IEventPublisher } from './event-publisher.interface';

/**
 * In-process implementation of IEventPublisher, backed by @nestjs/event-emitter.
 * Listeners register with @OnEvent(eventName) and MUST be idempotent (Section 13) —
 * this bus makes no delivery guarantees beyond "handlers run in the same process".
 */
@Injectable()
export class EventBusService implements IEventPublisher {
  private readonly logger = new Logger(EventBusService.name);

  constructor(private readonly emitter: EventEmitter2) {}

  publish<T>(event: DomainEvent<T>): void {
    this.logger.debug(
      `Publishing ${event.eventName} [eventId=${event.eventId}, correlationId=${event.correlationId ?? 'n/a'}]`,
    );
    this.emitter.emit(event.eventName, event);
  }
}
