import { SetMetadata } from '@nestjs/common';

export const AUDITED_KEY = 'audited';

export interface AuditedOptions {
  action: string;
  entityType: string;
}

/**
 * Marks a handler for the AuditInterceptor (Section 8: every admin mutation and
 * every lead status change is written to audit.audit_logs). Pair with a handler
 * that returns the mutated entity (or at least its id) so the interceptor can
 * record entityId.
 */
export const Audited = (options: AuditedOptions) =>
  SetMetadata(AUDITED_KEY, options);
