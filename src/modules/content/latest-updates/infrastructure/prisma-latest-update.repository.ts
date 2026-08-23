import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../../generated/prisma/client';
import type { LatestUpdateModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';
import {
  CreateLatestUpdateData,
  ILatestUpdateRepository,
  LatestUpdateFilter,
  UpdateLatestUpdateData,
} from '../domain/latest-update-repository.interface';

@Injectable()
export class PrismaLatestUpdateRepository implements ILatestUpdateRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findManyPublished(
    filter: LatestUpdateFilter,
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<LatestUpdateModel>> {
    const where: Prisma.LatestUpdateWhereInput = { isActive: true };
    if (filter.category) where.category = filter.category;

    const [items, total] = await Promise.all([
      this.prisma.latestUpdate.findMany({
        where,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { publishedDate: 'desc' },
      }),
      this.prisma.latestUpdate.count({ where }),
    ]);

    return PaginatedResult.create(
      items,
      total,
      pagination.page,
      pagination.limit,
    );
  }

  findBySlug(slug: string): Promise<LatestUpdateModel | null> {
    return this.prisma.latestUpdate.findFirst({
      where: { slug, isActive: true },
    });
  }

  findById(id: string): Promise<LatestUpdateModel | null> {
    return this.prisma.latestUpdate.findUnique({ where: { id } });
  }

  create(data: CreateLatestUpdateData): Promise<LatestUpdateModel> {
    return this.prisma.latestUpdate.create({ data });
  }

  update(id: string, data: UpdateLatestUpdateData): Promise<LatestUpdateModel> {
    return this.prisma.latestUpdate.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.latestUpdate.delete({ where: { id } });
  }
}
