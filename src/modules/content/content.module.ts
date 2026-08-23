import { Module } from '@nestjs/common';
import { COMPANY_STAT_REPOSITORY } from './company-stats/domain/company-stat-repository.interface';
import { PrismaCompanyStatRepository } from './company-stats/infrastructure/prisma-company-stat.repository';
import { CompanyStatService } from './company-stats/application/company-stat.service';
import { CompanyStatsController } from './company-stats/api/company-stats.controller';
import { AdminCompanyStatsController } from './company-stats/api/admin-company-stats.controller';

import { TEAM_MEMBER_REPOSITORY } from './team-members/domain/team-member-repository.interface';
import { PrismaTeamMemberRepository } from './team-members/infrastructure/prisma-team-member.repository';
import { TeamMemberService } from './team-members/application/team-member.service';
import { TeamMembersController } from './team-members/api/team-members.controller';
import { AdminTeamMembersController } from './team-members/api/admin-team-members.controller';

// Testimonials, Press Releases, and Latest Updates join this module as their
// own sub-features (same shape as company-stats/ and team-members/) as the
// remaining Figma pages that need them are built.
@Module({
  controllers: [
    CompanyStatsController,
    AdminCompanyStatsController,
    TeamMembersController,
    AdminTeamMembersController,
  ],
  providers: [
    { provide: COMPANY_STAT_REPOSITORY, useClass: PrismaCompanyStatRepository },
    CompanyStatService,
    { provide: TEAM_MEMBER_REPOSITORY, useClass: PrismaTeamMemberRepository },
    TeamMemberService,
  ],
})
export class ContentModule {}
