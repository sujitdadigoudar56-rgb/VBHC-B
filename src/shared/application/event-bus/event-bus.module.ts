import { Global, Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { EventBusService } from './event-bus.service';
import { EVENT_PUBLISHER } from './event-publisher.interface';

@Global()
@Module({
  imports: [
    EventEmitterModule.forRoot({
      // Namespaced events (e.g. "project.published") stay distinct; wildcards stay off by
      // default so a typo in an event name fails loudly (no listener) rather than silently
      // matching more than intended.
      wildcard: false,
      delimiter: '.',
      maxListeners: 20,
      verboseMemoryLeak: true,
    }),
  ],
  providers: [
    EventBusService,
    { provide: EVENT_PUBLISHER, useExisting: EventBusService },
  ],
  exports: [EVENT_PUBLISHER, EventBusService, EventEmitterModule],
})
export class EventBusModule {}
