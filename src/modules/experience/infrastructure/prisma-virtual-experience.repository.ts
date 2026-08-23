import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../generated/prisma/client';
import type { VirtualExperienceModel } from '../../../../generated/prisma/models';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  CreateVirtualExperienceData,
  IVirtualExperienceRepository,
  UpdateVirtualExperienceData,
  VirtualExperienceFilter,
} from '../domain/virtual-experience-repository.interface';

@Injectable()
export class PrismaVirtualExperienceRepository implements IVirtualExperienceRepository {
  constructor(private readonly prisma: PrismaService) {}

  findManyActive(
    filter: VirtualExperienceFilter,
  ): Promise<VirtualExperienceModel[]> {
    const where: Prisma.VirtualExperienceWhereInput = { isActive: true };
    if (filter.projectId) where.projectId = filter.projectId;
    if (filter.experienceType) where.experienceType = filter.experienceType;

    return this.prisma.virtualExperience.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });
  }

  findById(id: string): Promise<VirtualExperienceModel | null> {
    return this.prisma.virtualExperience.findUnique({ where: { id } });
  }

  create(data: CreateVirtualExperienceData): Promise<VirtualExperienceModel> {
    return this.prisma.virtualExperience.create({ data });
  }

  update(
    id: string,
    data: UpdateVirtualExperienceData,
  ): Promise<VirtualExperienceModel> {
    return this.prisma.virtualExperience.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.virtualExperience.delete({ where: { id } });
  }
}
