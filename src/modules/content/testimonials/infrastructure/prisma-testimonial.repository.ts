import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../../generated/prisma/client';
import type { TestimonialModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  CreateTestimonialData,
  ITestimonialRepository,
  TestimonialFilter,
  UpdateTestimonialData,
} from '../domain/testimonial-repository.interface';

@Injectable()
export class PrismaTestimonialRepository implements ITestimonialRepository {
  constructor(private readonly prisma: PrismaService) {}

  findManyActive(filter: TestimonialFilter): Promise<TestimonialModel[]> {
    const where: Prisma.TestimonialWhereInput = { isActive: true };
    if (filter.projectId) where.projectId = filter.projectId;
    if (filter.isNriTestimonial !== undefined)
      where.isNriTestimonial = filter.isNriTestimonial;
    if (filter.isFeatured !== undefined) where.isFeatured = filter.isFeatured;

    return this.prisma.testimonial.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  findById(id: string): Promise<TestimonialModel | null> {
    return this.prisma.testimonial.findUnique({ where: { id } });
  }

  create(data: CreateTestimonialData): Promise<TestimonialModel> {
    return this.prisma.testimonial.create({ data });
  }

  update(id: string, data: UpdateTestimonialData): Promise<TestimonialModel> {
    return this.prisma.testimonial.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.testimonial.delete({ where: { id } });
  }
}
