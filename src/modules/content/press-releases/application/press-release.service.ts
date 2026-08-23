import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { Cacheable } from '../../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import {
  PRESS_RELEASE_REPOSITORY,
  type IPressReleaseRepository,
} from '../domain/press-release-repository.interface';
import { PressReleasePublishedEvent } from '../domain/events/press-release.events';
import { CreatePressReleaseDto } from './dto/create-press-release.dto';
import { ListPressReleasesQueryDto } from './dto/list-press-releases-query.dto';
import { PressReleaseResponseDto } from './dto/press-release-response.dto';
import { UpdatePressReleaseDto } from './dto/update-press-release.dto';

const CACHE_PREFIX = 'press-releases';
const CACHE_TTL_SECONDS = 120;

@Injectable()
export class PressReleaseService {
  constructor(
    @Inject(PRESS_RELEASE_REPOSITORY)
    private readonly repository: IPressReleaseRepository,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
    private readonly redisService: RedisService,
  ) {}

  @Cacheable({
    keyPrefix: `${CACHE_PREFIX}:list`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async list(
    query: ListPressReleasesQueryDto,
  ): Promise<PaginatedResult<PressReleaseResponseDto>> {
    const result = await this.repository.findManyPublished(
      { category: query.category, isFeatured: query.isFeatured },
      query,
    );
    return PaginatedResult.create(
      result.items.map((item) => PressReleaseResponseDto.fromEntity(item)),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }

  async getBySlug(slug: string): Promise<PressReleaseResponseDto> {
    const entity = await this.repository.findBySlug(slug);
    if (!entity)
      throw new NotFoundException(`Press release "${slug}" not found`);
    return PressReleaseResponseDto.fromEntity(entity);
  }

  async create(
    dto: CreatePressReleaseDto,
    correlationId?: string,
  ): Promise<PressReleaseResponseDto> {
    const entity = await this.repository.create(dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new PressReleasePublishedEvent(
        { pressReleaseId: entity.id, slug: entity.slug },
        correlationId,
      ),
    );
    return PressReleaseResponseDto.fromEntity(entity);
  }

  async update(
    id: string,
    dto: UpdatePressReleaseDto,
    correlationId?: string,
  ): Promise<PressReleaseResponseDto> {
    await this.assertExists(id);
    const entity = await this.repository.update(id, dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new PressReleasePublishedEvent(
        { pressReleaseId: entity.id, slug: entity.slug },
        correlationId,
      ),
    );
    return PressReleaseResponseDto.fromEntity(entity);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.invalidateCache();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`Press release ${id} not found`);
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
  }
}
