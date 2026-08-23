import { Module } from '@nestjs/common';
import { PROJECT_REPOSITORY } from './domain/project-repository.interface';
import { PROPERTY_TYPE_REPOSITORY } from './domain/property-type-repository.interface';
import { PrismaProjectRepository } from './infrastructure/prisma-project.repository';
import { PrismaPropertyTypeRepository } from './infrastructure/prisma-property-type.repository';
import { ProjectQueryService } from './application/project-query.service';
import { ProjectAdminService } from './application/project-admin.service';
import { PropertyTypeService } from './application/property-type.service';
import { ProjectsController } from './api/projects.controller';
import { AdminProjectsController } from './api/admin-projects.controller';

/**
 * Project bounded context. ProjectQueryService is exported as this module's
 * public read interface — other contexts (e.g. Content validating a
 * testimonial's projectId) depend on it rather than on the repository or
 * Prisma, per the domain dependency rules in Section 30 of the plan.
 */
@Module({
  controllers: [ProjectsController, AdminProjectsController],
  providers: [
    { provide: PROJECT_REPOSITORY, useClass: PrismaProjectRepository },
    {
      provide: PROPERTY_TYPE_REPOSITORY,
      useClass: PrismaPropertyTypeRepository,
    },
    ProjectQueryService,
    ProjectAdminService,
    PropertyTypeService,
  ],
  exports: [ProjectQueryService],
})
export class ProjectModule {}
