import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { ConsultationRequestModel } from '../../../../../generated/prisma/models';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';

export const CONSULTATION_REQUEST_REPOSITORY = Symbol(
  'CONSULTATION_REQUEST_REPOSITORY',
);

export interface CreateConsultationRequestData {
  /** Resolved via IdentityService.findOrCreateVisitorByEmail — never written here directly. */
  userId?: string;
  projectId?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  propertyInterest?: string;
  budgetRange?: string;
  purpose?: string;
  preferredMode?: string;
  preferredDate?: Date;
  preferredTime?: string;
  additionalRequirements?: string;
}

export interface IConsultationRequestRepository {
  create(
    data: CreateConsultationRequestData,
  ): Promise<ConsultationRequestModel>;
  findById(id: string): Promise<ConsultationRequestModel | null>;
  findManyForAdmin(
    filter: { status?: LeadStatus },
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<ConsultationRequestModel>>;
  updateStatus(
    id: string,
    status: LeadStatus,
  ): Promise<ConsultationRequestModel>;
}
