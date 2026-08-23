import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../../generated/prisma/client';
import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { ChatMessageModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';
import {
  CreateChatMessageData,
  IChatMessageRepository,
} from '../domain/chat-message-repository.interface';

@Injectable()
export class PrismaChatMessageRepository implements IChatMessageRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateChatMessageData): Promise<ChatMessageModel> {
    return this.prisma.chatMessage.create({ data });
  }

  findById(id: string): Promise<ChatMessageModel | null> {
    return this.prisma.chatMessage.findUnique({ where: { id } });
  }

  async findManyForAdmin(
    filter: { status?: LeadStatus },
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<ChatMessageModel>> {
    const where: Prisma.ChatMessageWhereInput = {};
    if (filter.status) where.status = filter.status;

    const [items, total] = await Promise.all([
      this.prisma.chatMessage.findMany({
        where,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.chatMessage.count({ where }),
    ]);

    return PaginatedResult.create(
      items,
      total,
      pagination.page,
      pagination.limit,
    );
  }

  updateStatus(id: string, status: LeadStatus): Promise<ChatMessageModel> {
    return this.prisma.chatMessage.update({
      where: { id },
      data: { status },
    });
  }
}
