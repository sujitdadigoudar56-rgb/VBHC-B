import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../shared/application/event-bus/event-publisher.interface';
import { Cacheable } from '../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../shared/infrastructure/redis/redis.service';
import {
  SHARE_INFO_REPOSITORY,
  type IShareInfoRepository,
} from '../domain/share-info-repository.interface';
import { ShareInfoUpdatedEvent } from '../domain/events/investor-relations.events';
import { ShareInfoResponseDto, UpsertShareInfoDto } from './dto/share-info.dto';

const CACHE_PREFIX = 'share-info';
const CACHE_TTL_SECONDS = 300;

@Injectable()
export class ShareInfoService {
  constructor(
    @Inject(SHARE_INFO_REPOSITORY)
    private readonly repository: IShareInfoRepository,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
    private readonly redisService: RedisService,
  ) {}

  @Cacheable({
    keyPrefix: `${CACHE_PREFIX}:current`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async get(): Promise<ShareInfoResponseDto> {
    const entity = await this.repository.findCurrent();
    if (!entity)
      throw new NotFoundException('Share information is not published');
    return ShareInfoResponseDto.fromEntity(entity);
  }

  async upsert(
    dto: UpsertShareInfoDto,
    correlationId?: string,
  ): Promise<ShareInfoResponseDto> {
    const entity = await this.repository.upsertCurrent(dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new ShareInfoUpdatedEvent({ shareInfoId: entity.id }, correlationId),
    );
    return ShareInfoResponseDto.fromEntity(entity);
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
  }
}
