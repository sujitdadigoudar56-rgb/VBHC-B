import { Module } from '@nestjs/common';
import { COMPANY_STAT_REPOSITORY } from './company-stats/domain/company-stat-repository.interface';
import { PrismaCompanyStatRepository } from './company-stats/infrastructure/prisma-company-stat.repository';
import { CompanyStatService } from './company-stats/application/company-stat.service';
import { CompanyStatsController } from './company-stats/api/company-stats.controller';
import { AdminCompanyStatsController } from './company-stats/api/admin-company-stats.controller';

// Team Members, Testimonials, Press Releases, and Latest Updates join this
// module as their own sub-features (same shape as company-stats/) as the
// remaining Figma pages that need them are built.
@Module({
  controllers: [CompanyStatsController, AdminCompanyStatsController],
  providers: [
    { provide: COMPANY_STAT_REPOSITORY, useClass: PrismaCompanyStatRepository },
    CompanyStatService,
  ],
})
export class ContentModule {}
