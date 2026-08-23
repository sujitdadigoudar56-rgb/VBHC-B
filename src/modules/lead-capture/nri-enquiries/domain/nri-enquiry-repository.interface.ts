import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { NriEnquiryModel } from '../../../../../generated/prisma/models';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';

export const NRI_ENQUIRY_REPOSITORY = Symbol('NRI_ENQUIRY_REPOSITORY');

export interface CreateNriEnquiryData {
  userId?: string;
  fullName: string;
  email: string;
  phoneCountryCode?: string;
  phoneNumber: string;
  countryOfResidence?: string;
  propertyInterest?: string;
  preferredContactTime?: string;
  investmentStage?: string;
}

export interface INriEnquiryRepository {
  create(data: CreateNriEnquiryData): Promise<NriEnquiryModel>;
  findById(id: string): Promise<NriEnquiryModel | null>;
  findManyForAdmin(
    filter: { status?: LeadStatus },
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<NriEnquiryModel>>;
  updateStatus(id: string, status: LeadStatus): Promise<NriEnquiryModel>;
}
