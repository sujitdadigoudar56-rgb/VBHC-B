import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { LeadStatus } from '../../../../../generated/prisma/enums';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { UserService } from '../../../identity/application/user.service';
import {
  SCHEDULED_CALL_REPOSITORY,
  type IScheduledCallRepository,
} from '../domain/scheduled-call-repository.interface';
import {
  LeadStatusChangedEvent,
  ScheduledCallSubmittedEvent,
} from '../../domain/events/lead.events';
import {
  ListScheduledCallsQueryDto,
  ScheduledCallResponseDto,
  SubmitScheduledCallDto,
} from './dto/scheduled-call.dto';

@Injectable()
export class ScheduledCallService {
  private readonly logger = new Logger(ScheduledCallService.name);

  constructor(
    @Inject(SCHEDULED_CALL_REPOSITORY)
    private readonly repository: IScheduledCallRepository,
    private readonly userService: UserService,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
  ) {}

  async submit(
    dto: SubmitScheduledCallDto,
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
      new ScheduledCallSubmittedEvent(
        {
          leadId: lead.id,
          leadType: 'SCHEDULED_CALL',
          fullName: lead.fullName,
          email: lead.email,
          phoneNumber: lead.phoneNumber,
          details: this.buildAlertDetails(lead),
        },
        correlationId,
      ),
    );

    this.logger.log(`Scheduled call ${lead.id} captured`);
    return { id: lead.id, status: 'RECEIVED' };
  }

  async listForAdmin(
    query: ListScheduledCallsQueryDto,
  ): Promise<PaginatedResult<ScheduledCallResponseDto>> {
    const result = await this.repository.findManyForAdmin(
      { status: query.status },
      query,
    );
    return PaginatedResult.create(
      result.items.map((item) => ScheduledCallResponseDto.fromEntity(item)),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }

  async updateStatus(
    id: string,
    status: LeadStatus,
    correlationId?: string,
  ): Promise<ScheduledCallResponseDto> {
    const existing = await this.repository.findById(id);
    if (!existing)
      throw new NotFoundException(`Scheduled call ${id} not found`);

    const updated = await this.repository.updateStatus(id, status);
    void this.eventPublisher.publish(
      new LeadStatusChangedEvent(
        {
          leadId: id,
          leadType: 'SCHEDULED_CALL',
          previousStatus: existing.status,
          newStatus: status,
        },
        correlationId,
      ),
    );
    return ScheduledCallResponseDto.fromEntity(updated);
  }

  /**
   * Built from the persisted row rather than the DTO so the date shown in the
   * internal alert is the one actually stored — the whole point of this lead is
   * the slot the sales desk has to honour.
   */
  private buildAlertDetails(lead: {
    preferredDate: Date | null;
    preferredTime: string | null;
    purposeOfCall: string | null;
    briefMessage: string | null;
  }): Array<{ label: string; value: string }> {
    const rows: Array<{ label: string; value: string }> = [];
    if (lead.preferredDate) {
      rows.push({
        label: 'Preferred Date',
        value: lead.preferredDate.toISOString().slice(0, 10),
      });
    }
    if (lead.preferredTime)
      rows.push({ label: 'Preferred Time', value: lead.preferredTime });
    if (lead.purposeOfCall)
      rows.push({ label: 'Purpose of Call', value: lead.purposeOfCall });
    if (lead.briefMessage)
      rows.push({ label: 'Message', value: lead.briefMessage });
    return rows;
  }
}
