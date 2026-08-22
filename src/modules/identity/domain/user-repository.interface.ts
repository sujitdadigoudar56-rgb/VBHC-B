import type { UserModel } from '../../../../generated/prisma/models';
import { UserRole } from '../../../../generated/prisma/enums';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../shared/application/pagination/pagination-query.dto';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateAdminUserData {
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface UpsertVisitorData {
  email: string;
  fullName: string;
  phoneNumber?: string;
  countryCode?: string;
  countryOfResidence?: string;
  isNri?: boolean;
}

/**
 * Repository Pattern (Section 2/25 of the architecture plan): Identity's
 * application services depend on this interface, not on Prisma directly, so
 * persistence stays swappable and Identity's write path stays the ONLY place
 * that ever touches identity.users (Section 4 — the USER upsert-by-email rule).
 */
export interface IUserRepository {
  findById(id: string): Promise<UserModel | null>;
  findByEmail(email: string): Promise<UserModel | null>;
  createAdmin(data: CreateAdminUserData): Promise<UserModel>;
  upsertVisitorByEmail(data: UpsertVisitorData): Promise<UserModel>;
  updateRole(id: string, role: UserRole): Promise<UserModel>;
  listAdmins(
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<UserModel>>;
}
