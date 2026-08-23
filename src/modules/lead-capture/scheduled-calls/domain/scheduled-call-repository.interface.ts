import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { ScheduledCallModel } from '../../../../../generated/prisma/models';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';

export const SCHEDULED_CALL_REPOSITORY = Symbol('SCHEDULED_CALL_REPOSITORY');

export interface CreateScheduledCallData {
  userId?: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  preferredDate?: Date;
  preferredTime?: string;
  purposeOfCall?: string;
  briefMessage?: string;
}

export interface IScheduledCallRepository {
  create(data: CreateScheduledCallData): Promise<ScheduledCallModel>;
  findById(id: string): Promise<ScheduledCallModel | null>;
  findManyForAdmin(
    filter: { status?: LeadStatus },
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<ScheduledCallModel>>;
  updateStatus(id: string, status: LeadStatus): Promise<ScheduledCallModel>;
}
