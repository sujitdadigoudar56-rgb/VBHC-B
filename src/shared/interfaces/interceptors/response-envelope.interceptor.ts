import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PaginatedResult } from '../../application/pagination/paginated-result';

export interface SuccessResponseBody<T> {
  success: true;
  data: T;
  meta?: PaginatedResult<unknown>['meta'];
  traceId: string;
  timestamp: string;
}

/**
 * Wraps every successful controller return value in the standard success envelope
 * (Section 22) so responses have a predictable contract regardless of which
 * bounded context served them. Pairs with HttpExceptionFilter on the error side.
 */
@Injectable()
export class ResponseEnvelopeInterceptor<T> implements NestInterceptor<
  T,
  SuccessResponseBody<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<SuccessResponseBody<T>> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { correlationId?: string }>();

    return next.handle().pipe(
      map((result) => {
        const isPaginated = result instanceof PaginatedResult;
        return {
          success: true,
          data: (isPaginated
            ? (result as PaginatedResult<unknown>).items
            : result) as T,
          meta: isPaginated
            ? (result as PaginatedResult<unknown>).meta
            : undefined,
          traceId: request.correlationId ?? 'unknown',
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
