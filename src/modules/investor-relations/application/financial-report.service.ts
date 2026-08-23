import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../shared/application/event-bus/event-publisher.interface';
import { Cacheable } from '../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../shared/infrastructure/redis/redis.service';
import {
  FINANCIAL_REPORT_REPOSITORY,
  type IFinancialReportRepository,
} from '../domain/financial-report-repository.interface';
import { FinancialReportPublishedEvent } from '../domain/events/investor-relations.events';
import {
  CreateFinancialReportDto,
  FinancialReportResponseDto,
  ListFinancialReportsQueryDto,
  UpdateFinancialReportDto,
} from './dto/financial-report.dto';

const CACHE_PREFIX = 'financial-reports';
const CACHE_TTL_SECONDS = 300;

@Injectable()
export class FinancialReportService {
  constructor(
    @Inject(FINANCIAL_REPORT_REPOSITORY)
    private readonly repository: IFinancialReportRepository,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
    private readonly redisService: RedisService,
  ) {}

  @Cacheable({
    keyPrefix: `${CACHE_PREFIX}:list`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async list(
    query: ListFinancialReportsQueryDto,
  ): Promise<FinancialReportResponseDto[]> {
    const reports = await this.repository.findManyActive(query);
    return reports.map((report) =>
      FinancialReportResponseDto.fromEntity(report),
    );
  }

  async create(
    dto: CreateFinancialReportDto,
    correlationId?: string,
  ): Promise<FinancialReportResponseDto> {
    const entity = await this.repository.create(dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new FinancialReportPublishedEvent(
        { financialReportId: entity.id, reportType: entity.reportType },
        correlationId,
      ),
    );
    return FinancialReportResponseDto.fromEntity(entity);
  }

  async update(
    id: string,
    dto: UpdateFinancialReportDto,
    correlationId?: string,
  ): Promise<FinancialReportResponseDto> {
    await this.assertExists(id);
    const entity = await this.repository.update(id, dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new FinancialReportPublishedEvent(
        { financialReportId: entity.id, reportType: entity.reportType },
        correlationId,
      ),
    );
    return FinancialReportResponseDto.fromEntity(entity);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.invalidateCache();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing)
      throw new NotFoundException(`Financial report ${id} not found`);
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
  }
}
