import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../generated/prisma/client';
import type { FinancialReportModel } from '../../../../generated/prisma/models';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  CreateFinancialReportData,
  FinancialReportFilter,
  IFinancialReportRepository,
  UpdateFinancialReportData,
} from '../domain/financial-report-repository.interface';

@Injectable()
export class PrismaFinancialReportRepository implements IFinancialReportRepository {
  constructor(private readonly prisma: PrismaService) {}

  findManyActive(
    filter: FinancialReportFilter,
  ): Promise<FinancialReportModel[]> {
    const where: Prisma.FinancialReportWhereInput = { isActive: true };
    if (filter.reportType) where.reportType = filter.reportType;
    if (filter.fiscalYear) where.fiscalYear = filter.fiscalYear;
    if (filter.quarter) where.quarter = filter.quarter;

    return this.prisma.financialReport.findMany({
      where,
      // Newest disclosure first; a report with no published date sorts last
      // rather than jumping the queue.
      orderBy: [{ publishedDate: { sort: 'desc', nulls: 'last' } }],
    });
  }

  findById(id: string): Promise<FinancialReportModel | null> {
    return this.prisma.financialReport.findUnique({ where: { id } });
  }

  create(data: CreateFinancialReportData): Promise<FinancialReportModel> {
    return this.prisma.financialReport.create({ data });
  }

  update(
    id: string,
    data: UpdateFinancialReportData,
  ): Promise<FinancialReportModel> {
    return this.prisma.financialReport.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.financialReport.delete({ where: { id } });
  }
}
