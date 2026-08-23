import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../../generated/prisma/client';
import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { NriEnquiryModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';
import {
  CreateNriEnquiryData,
  INriEnquiryRepository,
} from '../domain/nri-enquiry-repository.interface';

@Injectable()
export class PrismaNriEnquiryRepository implements INriEnquiryRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateNriEnquiryData): Promise<NriEnquiryModel> {
    return this.prisma.nriEnquiry.create({ data });
  }

  findById(id: string): Promise<NriEnquiryModel | null> {
    return this.prisma.nriEnquiry.findUnique({ where: { id } });
  }

  async findManyForAdmin(
    filter: { status?: LeadStatus },
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<NriEnquiryModel>> {
    const where: Prisma.NriEnquiryWhereInput = {};
    if (filter.status) where.status = filter.status;

    const [items, total] = await Promise.all([
      this.prisma.nriEnquiry.findMany({
        where,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.nriEnquiry.count({ where }),
    ]);

    return PaginatedResult.create(
      items,
      total,
      pagination.page,
      pagination.limit,
    );
  }

  updateStatus(id: string, status: LeadStatus): Promise<NriEnquiryModel> {
    return this.prisma.nriEnquiry.update({ where: { id }, data: { status } });
  }
}
