import { Module } from '@nestjs/common';
import { FinancialReportService } from './application/financial-report.service';
import { ShareInfoService } from './application/share-info.service';
import { FINANCIAL_REPORT_REPOSITORY } from './domain/financial-report-repository.interface';
import { SHARE_INFO_REPOSITORY } from './domain/share-info-repository.interface';
import { PrismaFinancialReportRepository } from './infrastructure/prisma-financial-report.repository';
import { PrismaShareInfoRepository } from './infrastructure/prisma-share-info.repository';
import { AdminFinancialReportsController } from './api/admin-financial-reports.controller';
import { FinancialReportsController } from './api/financial-reports.controller';
import {
  AdminShareInfoController,
  ShareInfoController,
} from './api/share-info.controller';

/**
 * Investor Relations bounded context (Section 3). Owns financial_reports and
 * share_info. Admin surfaces sit behind INVESTOR_RELATIONS_ADMIN — deliberately
 * a separate role from CONTENT_ADMIN, since disclosure documents carry
 * regulatory weight that marketing copy does not.
 */
@Module({
  controllers: [
    FinancialReportsController,
    AdminFinancialReportsController,
    ShareInfoController,
    AdminShareInfoController,
  ],
  providers: [
    {
      provide: FINANCIAL_REPORT_REPOSITORY,
      useClass: PrismaFinancialReportRepository,
    },
    FinancialReportService,
    { provide: SHARE_INFO_REPOSITORY, useClass: PrismaShareInfoRepository },
    ShareInfoService,
  ],
})
export class InvestorRelationsModule {}
