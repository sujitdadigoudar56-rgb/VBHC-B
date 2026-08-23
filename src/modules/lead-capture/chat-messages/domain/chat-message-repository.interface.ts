import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { ChatMessageModel } from '../../../../../generated/prisma/models';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';

export const CHAT_MESSAGE_REPOSITORY = Symbol('CHAT_MESSAGE_REPOSITORY');

export interface CreateChatMessageData {
  userId?: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  message: string;
  pageUrl?: string;
}

export interface IChatMessageRepository {
  create(data: CreateChatMessageData): Promise<ChatMessageModel>;
  findById(id: string): Promise<ChatMessageModel | null>;
  findManyForAdmin(
    filter: { status?: LeadStatus },
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<ChatMessageModel>>;
  updateStatus(id: string, status: LeadStatus): Promise<ChatMessageModel>;
}
