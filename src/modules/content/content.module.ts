import { Module } from '@nestjs/common';
import { ProjectModule } from '../project/project.module';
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

import { TESTIMONIAL_REPOSITORY } from './testimonials/domain/testimonial-repository.interface';
import { PrismaTestimonialRepository } from './testimonials/infrastructure/prisma-testimonial.repository';
import { TestimonialService } from './testimonials/application/testimonial.service';
import {
  TestimonialsController,
  AdminTestimonialsController,
} from './testimonials/api/testimonials.controller';

import { SITE_CONTENT_REPOSITORY } from './site-content/domain/site-content-repository.interface';
import { PrismaSiteContentRepository } from './site-content/infrastructure/prisma-site-content.repository';
import { SiteContentService } from './site-content/application/site-content.service';
import {
  SiteContentController,
  AdminSiteContentController,
} from './site-content/api/site-content.controller';

/**
 * Content bounded context. Imports ProjectModule solely for its exported
 * ProjectQueryService, which Testimonials uses to validate its unenforced
 * projectId column at write time (Section 30).
 */
@Module({
  imports: [ProjectModule],
  controllers: [
    CompanyStatsController,
    AdminCompanyStatsController,
    TeamMembersController,
    AdminTeamMembersController,
    PressReleasesController,
    AdminPressReleasesController,
    LatestUpdatesController,
    AdminLatestUpdatesController,
    TestimonialsController,
    AdminTestimonialsController,
    SiteContentController,
    AdminSiteContentController,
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
    { provide: TESTIMONIAL_REPOSITORY, useClass: PrismaTestimonialRepository },
    TestimonialService,
    { provide: SITE_CONTENT_REPOSITORY, useClass: PrismaSiteContentRepository },
    SiteContentService,
  ],
})
export class ContentModule {}
