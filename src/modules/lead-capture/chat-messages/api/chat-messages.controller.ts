import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { ChatMessageService } from '../application/chat-message.service';
import { UpdateLeadStatusDto } from '../../consultation-requests/application/dto/consultation-request.dto';
import {
  ChatAvailabilityDto,
  ChatMessageResponseDto,
  ListChatMessagesQueryDto,
  SubmitChatMessageDto,
} from '../application/dto/chat-message.dto';

@ApiTags('chat')
@Controller('chat')
export class ChatMessagesController {
  constructor(private readonly service: ChatMessageService) {}

  /** Polled by the widget so it can open in the right state. */
  @Public()
  @Get('availability')
  availability(): ChatAvailabilityDto {
    return this.service.getAvailability();
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('messages')
  @HttpCode(HttpStatus.ACCEPTED)
  submit(
    @Body() dto: SubmitChatMessageDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<{ id: string; status: string }> {
    return this.service.submit(dto, req.correlationId);
  }
}

@ApiTags('admin-chat-messages')
@ApiBearerAuth()
@Roles(UserRole.LEAD_MANAGER)
@Controller('admin/chat-messages')
export class AdminChatMessagesController {
  constructor(private readonly service: ChatMessageService) {}

  @Get()
  list(
    @Query() query: ListChatMessagesQueryDto,
  ): Promise<PaginatedResult<ChatMessageResponseDto>> {
    return this.service.listForAdmin(query);
  }

  @Patch(':id/status')
  @Audited({ action: 'chat_message.status_change', entityType: 'ChatMessage' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLeadStatusDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ChatMessageResponseDto> {
    return this.service.updateStatus(id, dto.status, req.correlationId);
  }
}
