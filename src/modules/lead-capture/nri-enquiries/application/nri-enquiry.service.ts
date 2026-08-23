import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import type { LeadStatus } from '../../../../../generated/prisma/enums';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { UserService } from '../../../identity/application/user.service';
import {
  NRI_ENQUIRY_REPOSITORY,
  type INriEnquiryRepository,
} from '../domain/nri-enquiry-repository.interface';
import {
  LeadStatusChangedEvent,
  NriEnquirySubmittedEvent,
} from '../../domain/events/lead.events';
import {
  ListNriEnquiriesQueryDto,
  NriEnquiryResponseDto,
  SubmitNriEnquiryDto,
} from './dto/nri-enquiry.dto';

@Injectable()
export class NriEnquiryService {
  private readonly logger = new Logger(NriEnquiryService.name);

  constructor(
    @Inject(NRI_ENQUIRY_REPOSITORY)
    private readonly repository: INriEnquiryRepository,
    private readonly userService: UserService,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
  ) {}

  async submit(
    dto: SubmitNriEnquiryDto,
    correlationId?: string,
  ): Promise<{ id: string; status: string }> {
    const visitor = await this.userService.findOrCreateVisitorByEmail(
      {
        email: dto.email,
        fullName: dto.fullName,
        phoneNumber: dto.phoneNumber,
        countryCode: dto.phoneCountryCode,
        countryOfResidence: dto.countryOfResidence,
        // This form is by definition an NRI enquiry, so the visitor record is
        // flagged accordingly for future segmentation.
        isNri: true,
      },
      correlationId,
    );

    const lead = await this.repository.create({ userId: visitor.id, ...dto });

    void this.eventPublisher.publish(
      new NriEnquirySubmittedEvent(
        {
          leadId: lead.id,
          leadType: 'NRI_ENQUIRY',
          fullName: lead.fullName,
          email: lead.email,
          phoneNumber: [lead.phoneCountryCode, lead.phoneNumber]
            .filter(Boolean)
            .join(' '),
          details: this.buildAlertDetails(dto),
        },
        correlationId,
      ),
    );

    this.logger.log(`NRI enquiry ${lead.id} captured`);
    return { id: lead.id, status: 'RECEIVED' };
  }

  async listForAdmin(
    query: ListNriEnquiriesQueryDto,
  ): Promise<PaginatedResult<NriEnquiryResponseDto>> {
    const result = await this.repository.findManyForAdmin(
      { status: query.status },
      query,
    );
    return PaginatedResult.create(
      result.items.map((item) => NriEnquiryResponseDto.fromEntity(item)),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }

  async updateStatus(
    id: string,
    status: LeadStatus,
    correlationId?: string,
  ): Promise<NriEnquiryResponseDto> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`NRI enquiry ${id} not found`);

    const updated = await this.repository.updateStatus(id, status);
    void this.eventPublisher.publish(
      new LeadStatusChangedEvent(
        {
          leadId: id,
          leadType: 'NRI_ENQUIRY',
          previousStatus: existing.status,
          newStatus: status,
        },
        correlationId,
      ),
    );
    return NriEnquiryResponseDto.fromEntity(updated);
  }

  private buildAlertDetails(
    dto: SubmitNriEnquiryDto,
  ): Array<{ label: string; value: string }> {
    const rows: Array<{ label: string; value: string }> = [];
    if (dto.countryOfResidence) {
      rows.push({
        label: 'Country of Residence',
        value: dto.countryOfResidence,
      });
    }
    if (dto.propertyInterest)
      rows.push({ label: 'Property Interest', value: dto.propertyInterest });
    if (dto.preferredContactTime) {
      rows.push({
        label: 'Preferred Contact Time',
        value: dto.preferredContactTime,
      });
    }
    if (dto.investmentStage)
      rows.push({ label: 'Investment Stage', value: dto.investmentStage });
    return rows;
  }
}
