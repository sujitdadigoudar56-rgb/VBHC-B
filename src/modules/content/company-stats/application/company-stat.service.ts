import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Cacheable } from '../../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { CompanyStatChangedEvent } from '../domain/events/company-stat.events';
import {
  COMPANY_STAT_REPOSITORY,
  type ICompanyStatRepository,
} from '../domain/company-stat-repository.interface';
import { CompanyStatResponseDto } from './dto/company-stat-response.dto';
import { CreateCompanyStatDto } from './dto/create-company-stat.dto';
import { UpdateCompanyStatDto } from './dto/update-company-stat.dto';

const CACHE_PREFIX = 'company-stats:list';
const CACHE_TTL_SECONDS = 120;

@Injectable()
export class CompanyStatService {
  constructor(
    @Inject(COMPANY_STAT_REPOSITORY)
    private readonly repository: ICompanyStatRepository,
    private readonly redisService: RedisService,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: IEventPublisher,
  ) {}

  @Cacheable({ keyPrefix: CACHE_PREFIX, ttlSeconds: CACHE_TTL_SECONDS })
  async list(): Promise<CompanyStatResponseDto[]> {
    const stats = await this.repository.findAllOrdered();
    return stats.map((stat) => CompanyStatResponseDto.fromEntity(stat));
  }

  async create(dto: CreateCompanyStatDto): Promise<CompanyStatResponseDto> {
    const stat = await this.repository.create(dto);
    await this.onContentChanged();
    return CompanyStatResponseDto.fromEntity(stat);
  }

  async update(
    id: string,
    dto: UpdateCompanyStatDto,
  ): Promise<CompanyStatResponseDto> {
    await this.assertExists(id);
    const stat = await this.repository.update(id, dto);
    await this.onContentChanged();
    return CompanyStatResponseDto.fromEntity(stat);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.onContentChanged();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await this.repository.reorder(orderedIds);
    await this.onContentChanged();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`Company stat ${id} not found`);
  }

  /**
   * Single seam for every mutation: drop the read cache, then announce the
   * change so leaf consumers (frontend ISR revalidation) can react. The publish
   * is fire-and-forget — a consumer being down must never fail an edit.
   */
  private async onContentChanged(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
    void this.eventPublisher.publish(new CompanyStatChangedEvent());
  }
}
