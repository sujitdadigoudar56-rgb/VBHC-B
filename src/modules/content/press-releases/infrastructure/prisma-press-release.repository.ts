import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../../generated/prisma/client';
import type { PressReleaseModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';
import {
  CreatePressReleaseData,
  IPressReleaseRepository,
  PressReleaseFilter,
  UpdatePressReleaseData,
} from '../domain/press-release-repository.interface';

@Injectable()
export class PrismaPressReleaseRepository implements IPressReleaseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findManyPublished(
    filter: PressReleaseFilter,
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<PressReleaseModel>> {
    const where: Prisma.PressReleaseWhereInput = { isActive: true };
    if (filter.category) where.category = filter.category;
    if (filter.isFeatured !== undefined) where.isFeatured = filter.isFeatured;

    const [items, total] = await Promise.all([
      this.prisma.pressRelease.findMany({
        where,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { publishedDate: 'desc' },
      }),
      this.prisma.pressRelease.count({ where }),
    ]);

    return PaginatedResult.create(
      items,
      total,
      pagination.page,
      pagination.limit,
    );
  }

  findBySlug(slug: string): Promise<PressReleaseModel | null> {
    return this.prisma.pressRelease.findFirst({
      where: { slug, isActive: true },
    });
  }

  findById(id: string): Promise<PressReleaseModel | null> {
    return this.prisma.pressRelease.findUnique({ where: { id } });
  }

  create(data: CreatePressReleaseData): Promise<PressReleaseModel> {
    return this.prisma.pressRelease.create({ data });
  }

  update(id: string, data: UpdatePressReleaseData): Promise<PressReleaseModel> {
    return this.prisma.pressRelease.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.pressRelease.delete({ where: { id } });
  }
}
