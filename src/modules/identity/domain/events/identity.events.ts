import { DomainEvent } from '../../../../shared/domain/domain-event';

export interface AdminUserCreatedPayload {
  userId: string;
  email: string;
  role: string;
}

export class AdminUserCreatedEvent extends DomainEvent<AdminUserCreatedPayload> {
  constructor(payload: AdminUserCreatedPayload, correlationId?: string) {
    super('identity.admin-user.created', payload, correlationId);
  }
}

export interface VisitorUserUpsertedPayload {
  userId: string;
  email: string;
}

export class VisitorUserUpsertedEvent extends DomainEvent<VisitorUserUpsertedPayload> {
  constructor(payload: VisitorUserUpsertedPayload, correlationId?: string) {
    super('identity.visitor-user.upserted', payload, correlationId);
  }
}

export interface AdminLoginSucceededPayload {
  userId: string;
  email: string;
}

export class AdminLoginSucceededEvent extends DomainEvent<AdminLoginSucceededPayload> {
  constructor(payload: AdminLoginSucceededPayload, correlationId?: string) {
    super('identity.admin-login.succeeded', payload, correlationId);
  }
}

export interface AdminLoginFailedPayload {
  email: string;
}

export class AdminLoginFailedEvent extends DomainEvent<AdminLoginFailedPayload> {
  constructor(payload: AdminLoginFailedPayload, correlationId?: string) {
    super('identity.admin-login.failed', payload, correlationId);
  }
}
