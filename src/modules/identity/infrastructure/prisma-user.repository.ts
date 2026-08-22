import { Injectable } from '@nestjs/common';
import type { UserModel } from '../../../../generated/prisma/models';
import { UserRole } from '../../../../generated/prisma/enums';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../shared/application/pagination/pagination-query.dto';
import {
  CreateAdminUserData,
  IUserRepository,
  UpsertVisitorData,
} from '../domain/user-repository.interface';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<UserModel | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string): Promise<UserModel | null> {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
  }

  createAdmin(data: CreateAdminUserData): Promise<UserModel> {
    return this.prisma.user.create({
      data: {
        fullName: data.fullName,
        email: data.email.toLowerCase(),
        passwordHash: data.passwordHash,
        role: data.role,
      },
    });
  }

  /**
   * The one write path into identity.users for anonymous site visitors (Section 4:
   * USER upsert-by-email pattern). Keyed on the unique email column; on an existing
   * visitor it refreshes contact details rather than creating a duplicate.
   */
  upsertVisitorByEmail(data: UpsertVisitorData): Promise<UserModel> {
    const email = data.email.toLowerCase();
    return this.prisma.user.upsert({
      where: { email },
      create: {
        email,
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        countryCode: data.countryCode,
        countryOfResidence: data.countryOfResidence,
        isNri: data.isNri ?? false,
        role: UserRole.VISITOR,
      },
      update: {
        fullName: data.fullName,
        phoneNumber: data.phoneNumber,
        countryCode: data.countryCode,
        countryOfResidence: data.countryOfResidence,
        ...(data.isNri !== undefined ? { isNri: data.isNri } : {}),
      },
    });
  }

  updateRole(id: string, role: UserRole): Promise<UserModel> {
    return this.prisma.user.update({ where: { id }, data: { role } });
  }

  async listAdmins(
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<UserModel>> {
    const where = { role: { not: UserRole.VISITOR } };
    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count({ where }),
    ]);
    return PaginatedResult.create(
      items,
      total,
      pagination.page,
      pagination.limit,
    );
  }
}
