import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../../../generated/prisma/enums';

export const ROLES_KEY = 'roles';

/**
 * Section 8 RBAC model: SUPER_ADMIN, CONTENT_ADMIN, LEAD_MANAGER,
 * INVESTOR_RELATIONS_ADMIN, VIEWER. Enforced by RolesGuard against the JWT
 * payload's role claim.
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
