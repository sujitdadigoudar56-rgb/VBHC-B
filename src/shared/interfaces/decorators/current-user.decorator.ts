import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
}

interface RequestWithUser extends Request {
  user?: AuthenticatedUser;
}

/**
 * Extracts the authenticated admin/staff user attached by JwtAuthGuard's passport
 * strategy (Identity module, Step 4). Only meaningful on routes behind the guard —
 * undefined on @Public() routes.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser | undefined => {
    const request = ctx.switchToHttp().getRequest<RequestWithUser>();
    return request.user;
  },
);
