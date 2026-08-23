import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { LeadStatus } from '../../../../../generated/prisma/enums';
import type { ChatConfig } from '../../../../config/chat.config';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { UserService } from '../../../identity/application/user.service';
import {
  CHAT_MESSAGE_REPOSITORY,
  type IChatMessageRepository,
} from '../domain/chat-message-repository.interface';
import {
  ChatMessageSubmittedEvent,
  LeadStatusChangedEvent,
} from '../../domain/events/lead.events';
import {
  ChatAvailabilityDto,
  ChatMessageResponseDto,
  ListChatMessagesQueryDto,
  SubmitChatMessageDto,
} from './dto/chat-message.dto';

@Injectable()
export class ChatMessageService {
  private readonly logger = new Logger(ChatMessageService.name);
  private readonly chatConfig: ChatConfig;

  constructor(
    @Inject(CHAT_MESSAGE_REPOSITORY)
    private readonly repository: IChatMessageRepository,
    private readonly userService: UserService,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
    configService: ConfigService,
  ) {
    this.chatConfig = configService.get<ChatConfig>('chat')!;
  }

  async submit(
    dto: SubmitChatMessageDto,
    correlationId?: string,
  ): Promise<{ id: string; status: string }> {
    const visitor = await this.userService.findOrCreateVisitorByEmail(
      {
        email: dto.email,
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
      },
      correlationId,
    );

    const lead = await this.repository.create({ userId: visitor.id, ...dto });

    void this.eventPublisher.publish(
      new ChatMessageSubmittedEvent(
        {
          leadId: lead.id,
          leadType: 'CHAT_MESSAGE',
          fullName: lead.fullName,
          email: lead.email,
          phoneNumber: lead.phoneNumber ?? undefined,
          details: [
            { label: 'Message', value: lead.message },
            ...(lead.pageUrl
              ? [{ label: 'Sent from', value: lead.pageUrl }]
              : []),
          ],
        },
        correlationId,
      ),
    );

    this.logger.log(`Chat message ${lead.id} captured`);
    return { id: lead.id, status: 'RECEIVED' };
  }

  /**
   * Staffed-hours availability for the widget. Computed from configuration
   * rather than any live agent presence: this chat is asynchronous, so "online"
   * only ever means "someone is at the desk to reply quickly", and promising
   * more than that in the UI would be a lie.
   */
  getAvailability(): ChatAvailabilityDto {
    const { timezone, openHour, closeHour, days, daysLabel, replyWindow } =
      this.chatConfig;

    // Read the wall clock in the desk's own timezone, not the server's.
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      weekday: 'short',
      hour: '2-digit',
      hour12: false,
    }).formatToParts(new Date());

    const hour = Number.parseInt(
      parts.find((part) => part.type === 'hour')?.value ?? '0',
      10,
    );
    const weekdayLabel = parts.find((part) => part.type === 'weekday')?.value;
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(
      weekdayLabel ?? '',
    );

    const dto = new ChatAvailabilityDto();
    dto.isOnline =
      days.includes(weekday) && hour >= openHour && hour < closeHour;
    dto.timezone = timezone;
    dto.opensAt = `${String(openHour).padStart(2, '0')}:00`;
    dto.closesAt = `${String(closeHour).padStart(2, '0')}:00`;
    dto.days = daysLabel;
    dto.replyWindow = replyWindow;
    return dto;
  }

  async listForAdmin(
    query: ListChatMessagesQueryDto,
  ): Promise<PaginatedResult<ChatMessageResponseDto>> {
    const result = await this.repository.findManyForAdmin(
      { status: query.status },
      query,
    );
    return PaginatedResult.create(
      result.items.map((item) => ChatMessageResponseDto.fromEntity(item)),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }

  async updateStatus(
    id: string,
    status: LeadStatus,
    correlationId?: string,
  ): Promise<ChatMessageResponseDto> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`Chat message ${id} not found`);

    const updated = await this.repository.updateStatus(id, status);
    void this.eventPublisher.publish(
      new LeadStatusChangedEvent(
        {
          leadId: id,
          leadType: 'CHAT_MESSAGE',
          previousStatus: existing.status,
          newStatus: status,
        },
        correlationId,
      ),
    );
    return ChatMessageResponseDto.fromEntity(updated);
  }
}
