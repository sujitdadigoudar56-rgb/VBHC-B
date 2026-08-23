import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { LeadStatus } from '../../../../../generated/prisma/enums';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { UserService } from '../../../identity/application/user.service';
import {
  CONSULTATION_REQUEST_REPOSITORY,
  type IConsultationRequestRepository,
} from '../domain/consultation-request-repository.interface';
import {
  ConsultationRequestSubmittedEvent,
  LeadStatusChangedEvent,
} from '../../domain/events/lead.events';
import {
  ConsultationRequestAcknowledgementDto,
  ConsultationRequestResponseDto,
  ListConsultationRequestsQueryDto,
  SubmitConsultationRequestDto,
} from './dto/consultation-request.dto';

const PURPOSE_LABELS: Record<string, string> = {
  SELF_USE: 'Self Use',
  INVESTMENT: 'Investment',
  NRI_PURCHASE: 'NRI Purchase',
};

const MODE_LABELS: Record<string, string> = {
  IN_PERSON: 'In-Person',
  VIDEO_CALL: 'Video Call',
  PHONE_CALL: 'Phone Call',
};

@Injectable()
export class ConsultationRequestService {
  private readonly logger = new Logger(ConsultationRequestService.name);

  constructor(
    @Inject(CONSULTATION_REQUEST_REPOSITORY)
    private readonly repository: IConsultationRequestRepository,
    // Identity owns identity.users; this module never writes that table itself
    // (Section 4: the USER upsert-by-email rule).
    private readonly userService: UserService,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
  ) {}

  async submit(
    dto: SubmitConsultationRequestDto,
    correlationId?: string,
  ): Promise<ConsultationRequestAcknowledgementDto> {
    const visitor = await this.userService.findOrCreateVisitorByEmail(
      {
        email: dto.email,
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        isNri: dto.purpose === 'NRI_PURCHASE',
      },
      correlationId,
    );

    const lead = await this.repository.create({
      userId: visitor.id,
      projectId: dto.projectId,
      fullName: dto.fullName,
      email: dto.email,
      phoneNumber: dto.phoneNumber,
      propertyInterest: dto.propertyInterest,
      budgetRange: dto.budgetRange,
      purpose: dto.purpose,
      preferredMode: dto.preferredMode,
      preferredDate: dto.preferredDate
        ? new Date(dto.preferredDate)
        : undefined,
      preferredTime: dto.preferredTime,
      additionalRequirements: dto.additionalRequirements,
    });

    // Fire-and-forget: Notification consumes this. A mail outage must never
    // affect whether the lead was captured.
    void this.eventPublisher.publish(
      new ConsultationRequestSubmittedEvent(
        {
          leadId: lead.id,
          leadType: 'CONSULTATION_REQUEST',
          fullName: lead.fullName,
          email: lead.email,
          phoneNumber: lead.phoneNumber,
          details: this.buildAlertDetails(dto),
        },
        correlationId,
      ),
    );

    this.logger.log(`Consultation request ${lead.id} captured`);
    return { id: lead.id, status: 'RECEIVED' };
  }

  async listForAdmin(
    query: ListConsultationRequestsQueryDto,
  ): Promise<PaginatedResult<ConsultationRequestResponseDto>> {
    const result = await this.repository.findManyForAdmin(
      { status: query.status },
      query,
    );
    return PaginatedResult.create(
      result.items.map((item) =>
        ConsultationRequestResponseDto.fromEntity(item),
      ),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }

  async updateStatus(
    id: string,
    status: LeadStatus,
    correlationId?: string,
  ): Promise<ConsultationRequestResponseDto> {
    const existing = await this.repository.findById(id);
    if (!existing)
      throw new NotFoundException(`Consultation request ${id} not found`);

    const updated = await this.repository.updateStatus(id, status);
    void this.eventPublisher.publish(
      new LeadStatusChangedEvent(
        {
          leadId: id,
          leadType: 'CONSULTATION_REQUEST',
          previousStatus: existing.status,
          newStatus: status,
        },
        correlationId,
      ),
    );
    return ConsultationRequestResponseDto.fromEntity(updated);
  }

  private buildAlertDetails(
    dto: SubmitConsultationRequestDto,
  ): Array<{ label: string; value: string }> {
    const rows: Array<{ label: string; value: string }> = [];
    if (dto.propertyInterest)
      rows.push({ label: 'Property Interest', value: dto.propertyInterest });
    if (dto.budgetRange)
      rows.push({ label: 'Budget Range', value: dto.budgetRange });
    if (dto.purpose)
      rows.push({
        label: 'Purpose',
        value: PURPOSE_LABELS[dto.purpose] ?? dto.purpose,
      });
    if (dto.preferredMode) {
      rows.push({
        label: 'Preferred Mode',
        value: MODE_LABELS[dto.preferredMode] ?? dto.preferredMode,
      });
    }
    if (dto.preferredDate)
      rows.push({ label: 'Preferred Date', value: dto.preferredDate });
    if (dto.preferredTime)
      rows.push({ label: 'Preferred Time', value: dto.preferredTime });
    if (dto.additionalRequirements) {
      rows.push({
        label: 'Additional Requirements',
        value: dto.additionalRequirements,
      });
    }
    return rows;
  }
}
