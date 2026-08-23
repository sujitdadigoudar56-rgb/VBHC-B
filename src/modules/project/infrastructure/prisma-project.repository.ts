import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../generated/prisma/client';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../shared/application/pagination/pagination-query.dto';
import {
  CreateProjectData,
  IProjectRepository,
  LinkPropertyTypeData,
  ProjectFilter,
  ProjectWithPropertyTypes,
  UpdateProjectData,
} from '../domain/project-repository.interface';

const WITH_PROPERTY_TYPES = {
  propertyTypes: { include: { propertyType: true } },
} satisfies Prisma.ProjectInclude;

@Injectable()
export class PrismaProjectRepository implements IProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhere(
    filter: ProjectFilter,
    publishedOnly = true,
  ): Prisma.ProjectWhereInput {
    const where: Prisma.ProjectWhereInput = {};
    if (publishedOnly) where.isPublished = true;
    if (filter.status) where.status = filter.status;
    if (filter.city) where.city = filter.city;
    if (filter.isFeatured !== undefined) where.isFeatured = filter.isFeatured;
    if (filter.isNriPopular !== undefined)
      where.isNriPopular = filter.isNriPopular;
    if (filter.propertyTypeSlug) {
      where.propertyTypes = {
        some: { propertyType: { slug: filter.propertyTypeSlug } },
      };
    }
    return where;
  }

  async findManyPublished(
    filter: ProjectFilter,
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<ProjectWithPropertyTypes>> {
    const where = this.buildWhere(filter);
    const [items, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: WITH_PROPERTY_TYPES,
        skip: pagination.skip,
        take: pagination.limit,
        // Completed projects read newest-delivered first; upcoming read soonest-first.
        // A stable secondary sort on name keeps pagination deterministic.
        orderBy: [
          { deliveryDate: 'desc' },
          { expectedCompletion: 'asc' },
          { name: 'asc' },
        ],
      }),
      this.prisma.project.count({ where }),
    ]);
    return PaginatedResult.create(
      items,
      total,
      pagination.page,
      pagination.limit,
    );
  }

  findBySlug(slug: string): Promise<ProjectWithPropertyTypes | null> {
    return this.prisma.project.findFirst({
      where: { slug, isPublished: true },
      include: WITH_PROPERTY_TYPES,
    });
  }

  findById(id: string): Promise<ProjectWithPropertyTypes | null> {
    return this.prisma.project.findUnique({
      where: { id },
      include: WITH_PROPERTY_TYPES,
    });
  }

  async existsById(id: string): Promise<boolean> {
    const count = await this.prisma.project.count({ where: { id } });
    return count > 0;
  }

  listPublishedSlugs(): Promise<Array<{ slug: string; updatedAt: Date }>> {
    return this.prisma.project.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    });
  }

  create(data: CreateProjectData): Promise<ProjectWithPropertyTypes> {
    return this.prisma.project.create({ data, include: WITH_PROPERTY_TYPES });
  }

  update(
    id: string,
    data: UpdateProjectData,
  ): Promise<ProjectWithPropertyTypes> {
    return this.prisma.project.update({
      where: { id },
      data,
      include: WITH_PROPERTY_TYPES,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.project.delete({ where: { id } });
  }

  async linkPropertyType(
    projectId: string,
    data: LinkPropertyTypeData,
  ): Promise<void> {
    await this.prisma.projectPropertyType.upsert({
      where: {
        projectId_propertyTypeId: {
          projectId,
          propertyTypeId: data.propertyTypeId,
        },
      },
      create: { projectId, ...data },
      update: {
        priceRange: data.priceRange,
        areaRange: data.areaRange,
        bhkConfig: data.bhkConfig,
      },
    });
  }

  async unlinkPropertyType(
    projectId: string,
    propertyTypeId: string,
  ): Promise<void> {
    await this.prisma.projectPropertyType.delete({
      where: { projectId_propertyTypeId: { projectId, propertyTypeId } },
    });
  }
}
