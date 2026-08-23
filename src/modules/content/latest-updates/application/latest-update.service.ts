import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { Cacheable } from '../../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import {
  LATEST_UPDATE_REPOSITORY,
  type ILatestUpdateRepository,
} from '../domain/latest-update-repository.interface';
import { LatestUpdatePublishedEvent } from '../domain/events/latest-update.events';
import { CreateLatestUpdateDto } from './dto/create-latest-update.dto';
import { LatestUpdateResponseDto } from './dto/latest-update-response.dto';
import { ListLatestUpdatesQueryDto } from './dto/list-latest-updates-query.dto';
import { UpdateLatestUpdateDto } from './dto/update-latest-update.dto';

const CACHE_PREFIX = 'latest-updates';
const CACHE_TTL_SECONDS = 120;

@Injectable()
export class LatestUpdateService {
  constructor(
    @Inject(LATEST_UPDATE_REPOSITORY)
    private readonly repository: ILatestUpdateRepository,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
    private readonly redisService: RedisService,
  ) {}

  @Cacheable({
    keyPrefix: `${CACHE_PREFIX}:list`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async list(
    query: ListLatestUpdatesQueryDto,
  ): Promise<PaginatedResult<LatestUpdateResponseDto>> {
    const result = await this.repository.findManyPublished(
      { category: query.category },
      query,
    );
    return PaginatedResult.create(
      result.items.map((item) => LatestUpdateResponseDto.fromEntity(item)),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }

  async getBySlug(slug: string): Promise<LatestUpdateResponseDto> {
    const entity = await this.repository.findBySlug(slug);
    if (!entity)
      throw new NotFoundException(`Latest update "${slug}" not found`);
    return LatestUpdateResponseDto.fromEntity(entity);
  }

  async create(
    dto: CreateLatestUpdateDto,
    correlationId?: string,
  ): Promise<LatestUpdateResponseDto> {
    const entity = await this.repository.create(dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new LatestUpdatePublishedEvent(
        { latestUpdateId: entity.id, slug: entity.slug },
        correlationId,
      ),
    );
    return LatestUpdateResponseDto.fromEntity(entity);
  }

  async update(
    id: string,
    dto: UpdateLatestUpdateDto,
    correlationId?: string,
  ): Promise<LatestUpdateResponseDto> {
    await this.assertExists(id);
    const entity = await this.repository.update(id, dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new LatestUpdatePublishedEvent(
        { latestUpdateId: entity.id, slug: entity.slug },
        correlationId,
      ),
    );
    return LatestUpdateResponseDto.fromEntity(entity);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.invalidateCache();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`Latest update ${id} not found`);
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
  }
}
