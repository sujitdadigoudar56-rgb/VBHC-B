import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Prisma } from '../../../../generated/prisma/client';
import { PrismaService } from '../../infrastructure/prisma/prisma.service';
import { AuditedOptions, AUDITED_KEY } from '../decorators/audited.decorator';
import { AuthenticatedUser } from '../decorators/current-user.decorator';

/**
 * Persists an audit.audit_logs row for every handler marked @Audited() — every
 * admin mutation and every lead status change (Section 8: Security/RBAC model).
 * Runs as a global interceptor; handlers without @Audited() are a no-op pass-through.
 *
 * beforeData is intentionally not captured here — that would require this generic
 * interceptor to know how to fetch prior state per entity type. Handlers that need
 * a before/after diff pass it explicitly (e.g. a lead status change service calling
 * the audit write itself with both states) rather than relying on this interceptor
 * to infer it.
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const options = this.reflector.getAllAndOverride<
      AuditedOptions | undefined
    >(AUDITED_KEY, [context.getHandler(), context.getClass()]);
    if (!options) return next.handle();

    const request = context
      .switchToHttp()
      .getRequest<
        Request & { user?: AuthenticatedUser; correlationId?: string }
      >();

    return next.handle().pipe(
      tap((result) => {
        const entityId = extractEntityId(result, request.params);
        void this.prisma.auditLog
          .create({
            data: {
              actorUserId: request.user?.id ?? null,
              action: options.action,
              entityType: options.entityType,
              entityId: entityId ?? null,
              afterData: safeJson(result),
            },
          })
          .catch(() => {
            // Audit logging must never fail the request it's observing.
          });
      }),
    );
  }
}

function extractEntityId(
  result: unknown,
  params: Record<string, string | string[] | undefined>,
): string | undefined {
  if (result && typeof result === 'object' && 'id' in result) {
    const id = (result as { id?: unknown }).id;
    if (typeof id === 'string') return id;
  }
  const param = params?.id;
  return Array.isArray(param) ? param[0] : param;
}

function safeJson(value: unknown): Prisma.InputJsonValue | undefined {
  try {
    return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
  } catch {
    return undefined;
  }
}
