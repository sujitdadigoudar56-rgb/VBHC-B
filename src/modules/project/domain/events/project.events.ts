import { DomainEvent } from '../../../../shared/domain/domain-event';

/**
 * Section 9 of the architecture plan: these events are deliberately shaped as
 * future INTEGRATION events. A Search bounded context (OpenSearch/PostGIS) is
 * added later purely by subscribing to them — the Project write path never
 * changes to accommodate it.
 */

export const PROJECT_EVENTS = {
  CREATED: 'project.created',
  UPDATED: 'project.updated',
  PUBLISHED: 'project.published',
  PROPERTY_TYPE_LINKED: 'project.property-type.linked',
} as const;

export interface ProjectEventPayload {
  projectId: string;
  slug: string;
  status: string;
}

export class ProjectCreatedEvent extends DomainEvent<ProjectEventPayload> {
  constructor(payload: ProjectEventPayload, correlationId?: string) {
    super(PROJECT_EVENTS.CREATED, payload, correlationId);
  }
}

export class ProjectUpdatedEvent extends DomainEvent<ProjectEventPayload> {
  constructor(payload: ProjectEventPayload, correlationId?: string) {
    super(PROJECT_EVENTS.UPDATED, payload, correlationId);
  }
}

export class ProjectPublishedEvent extends DomainEvent<ProjectEventPayload> {
  constructor(payload: ProjectEventPayload, correlationId?: string) {
    super(PROJECT_EVENTS.PUBLISHED, payload, correlationId);
  }
}

export interface ProjectPropertyTypeLinkedPayload {
  projectId: string;
  propertyTypeId: string;
}

export class ProjectPropertyTypeLinkedEvent extends DomainEvent<ProjectPropertyTypeLinkedPayload> {
  constructor(
    payload: ProjectPropertyTypeLinkedPayload,
    correlationId?: string,
  ) {
    super(PROJECT_EVENTS.PROPERTY_TYPE_LINKED, payload, correlationId);
  }
}
