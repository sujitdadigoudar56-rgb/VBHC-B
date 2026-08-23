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

import { PRESS_RELEASE_REPOSITORY } from './press-releases/domain/press-release-repository.interface';
import { PrismaPressReleaseRepository } from './press-releases/infrastructure/prisma-press-release.repository';
import { PressReleaseService } from './press-releases/application/press-release.service';
import { PressReleasesController } from './press-releases/api/press-releases.controller';
import { AdminPressReleasesController } from './press-releases/api/admin-press-releases.controller';

import { LATEST_UPDATE_REPOSITORY } from './latest-updates/domain/latest-update-repository.interface';
import { PrismaLatestUpdateRepository } from './latest-updates/infrastructure/prisma-latest-update.repository';
import { LatestUpdateService } from './latest-updates/application/latest-update.service';
import { LatestUpdatesController } from './latest-updates/api/latest-updates.controller';
import { AdminLatestUpdatesController } from './latest-updates/api/admin-latest-updates.controller';

// Testimonials joins this module as its own sub-feature (same shape as the
// others) when the NRI Corner page that needs it is built.
@Module({
  controllers: [
    CompanyStatsController,
    AdminCompanyStatsController,
    TeamMembersController,
    AdminTeamMembersController,
    PressReleasesController,
    AdminPressReleasesController,
    LatestUpdatesController,
    AdminLatestUpdatesController,
  ],
  providers: [
    { provide: COMPANY_STAT_REPOSITORY, useClass: PrismaCompanyStatRepository },
    CompanyStatService,
    { provide: TEAM_MEMBER_REPOSITORY, useClass: PrismaTeamMemberRepository },
    TeamMemberService,
    {
      provide: PRESS_RELEASE_REPOSITORY,
      useClass: PrismaPressReleaseRepository,
    },
    PressReleaseService,
    {
      provide: LATEST_UPDATE_REPOSITORY,
      useClass: PrismaLatestUpdateRepository,
    },
    LatestUpdateService,
  ],
})
export class ContentModule {}
