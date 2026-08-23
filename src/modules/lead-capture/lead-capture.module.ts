import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { CONSULTATION_REQUEST_REPOSITORY } from './consultation-requests/domain/consultation-request-repository.interface';
import { PrismaConsultationRequestRepository } from './consultation-requests/infrastructure/prisma-consultation-request.repository';
import { ConsultationRequestService } from './consultation-requests/application/consultation-request.service';
import { ConsultationRequestsController } from './consultation-requests/api/consultation-requests.controller';
import { AdminConsultationRequestsController } from './consultation-requests/api/admin-consultation-requests.controller';

/**
 * Lead Capture bounded context. Imports IdentityModule for its exported
 * UserService — the only sanctioned path to upsert a visitor record, since
 * identity.users belongs to Identity (Section 4).
 *
 * NRI Enquiries and Scheduled Calls join as sibling sub-features when the
 * pages that need them are built.
 */
@Module({
  imports: [IdentityModule],
  controllers: [
    ConsultationRequestsController,
    AdminConsultationRequestsController,
  ],
  providers: [
    {
      provide: CONSULTATION_REQUEST_REPOSITORY,
      useClass: PrismaConsultationRequestRepository,
    },
    ConsultationRequestService,
  ],
})
export class LeadCaptureModule {}
