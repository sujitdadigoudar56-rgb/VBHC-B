import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { CONSULTATION_REQUEST_REPOSITORY } from './consultation-requests/domain/consultation-request-repository.interface';
import { PrismaConsultationRequestRepository } from './consultation-requests/infrastructure/prisma-consultation-request.repository';
import { ConsultationRequestService } from './consultation-requests/application/consultation-request.service';
import { ConsultationRequestsController } from './consultation-requests/api/consultation-requests.controller';
import { AdminConsultationRequestsController } from './consultation-requests/api/admin-consultation-requests.controller';

import { NRI_ENQUIRY_REPOSITORY } from './nri-enquiries/domain/nri-enquiry-repository.interface';
import { PrismaNriEnquiryRepository } from './nri-enquiries/infrastructure/prisma-nri-enquiry.repository';
import { NriEnquiryService } from './nri-enquiries/application/nri-enquiry.service';
import {
  NriEnquiriesController,
  AdminNriEnquiriesController,
} from './nri-enquiries/api/nri-enquiries.controller';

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
    NriEnquiriesController,
    AdminNriEnquiriesController,
  ],
  providers: [
    {
      provide: CONSULTATION_REQUEST_REPOSITORY,
      useClass: PrismaConsultationRequestRepository,
    },
    ConsultationRequestService,
    { provide: NRI_ENQUIRY_REPOSITORY, useClass: PrismaNriEnquiryRepository },
    NriEnquiryService,
  ],
})
export class LeadCaptureModule {}
