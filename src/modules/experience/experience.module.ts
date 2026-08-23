import { Module } from '@nestjs/common';
import { ProjectModule } from '../project/project.module';
import { VIRTUAL_EXPERIENCE_REPOSITORY } from './domain/virtual-experience-repository.interface';
import { PrismaVirtualExperienceRepository } from './infrastructure/prisma-virtual-experience.repository';
import { VirtualExperienceService } from './application/virtual-experience.service';
import { VirtualExperiencesController } from './api/virtual-experiences.controller';
import { AdminVirtualExperiencesController } from './api/admin-virtual-experiences.controller';

/**
 * Experience bounded context. Imports ProjectModule purely to consume its
 * exported ProjectQueryService for validating projectId references — it never
 * reaches into the project schema itself.
 */
@Module({
  imports: [ProjectModule],
  controllers: [
    VirtualExperiencesController,
    AdminVirtualExperiencesController,
  ],
  providers: [
    {
      provide: VIRTUAL_EXPERIENCE_REPOSITORY,
      useClass: PrismaVirtualExperienceRepository,
    },
    VirtualExperienceService,
  ],
})
export class ExperienceModule {}
