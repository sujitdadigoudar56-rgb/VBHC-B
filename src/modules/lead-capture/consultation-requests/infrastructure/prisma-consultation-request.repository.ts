import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../../generated/prisma/client';
import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { ConsultationRequestModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';
import {
  CreateConsultationRequestData,
  IConsultationRequestRepository,
} from '../domain/consultation-request-repository.interface';

@Injectable()
export class PrismaConsultationRequestRepository implements IConsultationRequestRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(
    data: CreateConsultationRequestData,
  ): Promise<ConsultationRequestModel> {
    return this.prisma.consultationRequest.create({ data });
  }

  findById(id: string): Promise<ConsultationRequestModel | null> {
    return this.prisma.consultationRequest.findUnique({ where: { id } });
  }

  async findManyForAdmin(
    filter: { status?: LeadStatus },
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<ConsultationRequestModel>> {
    const where: Prisma.ConsultationRequestWhereInput = {};
    if (filter.status) where.status = filter.status;

    const [items, total] = await Promise.all([
      this.prisma.consultationRequest.findMany({
        where,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.consultationRequest.count({ where }),
    ]);

    return PaginatedResult.create(
      items,
      total,
      pagination.page,
      pagination.limit,
    );
  }

  updateStatus(
    id: string,
    status: LeadStatus,
  ): Promise<ConsultationRequestModel> {
    return this.prisma.consultationRequest.update({
      where: { id },
      data: { status },
    });
  }
}
