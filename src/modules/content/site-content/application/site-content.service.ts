import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Cacheable } from '../../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import {
  SITE_CONTENT_REPOSITORY,
  type ISiteContentRepository,
} from '../domain/site-content-repository.interface';
import { SiteContentChangedEvent } from '../domain/events/site-content.events';
import {
  CreateSiteContentBlockDto,
  SiteContentBlockResponseDto,
  UpdateSiteContentBlockDto,
} from './dto/site-content.dto';

const CACHE_PREFIX = 'site-content';
const CACHE_TTL_SECONDS = 300;

/** Section key -> ordered blocks, the shape a page renders from directly. */
export type SiteContentSections = Record<string, SiteContentBlockResponseDto[]>;

@Injectable()
export class SiteContentService {
  constructor(
    @Inject(SITE_CONTENT_REPOSITORY)
    private readonly repository: ISiteContentRepository,
    private readonly redisService: RedisService,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: IEventPublisher,
  ) {}

  /**
   * Returns a key for every section asked for, empty array included: a page
   * rendering a section that has no rows yet should show nothing, not crash on
   * an undefined lookup.
   */
  @Cacheable({ keyPrefix: CACHE_PREFIX, ttlSeconds: CACHE_TTL_SECONDS })
  async getSections(sectionKeys: string[]): Promise<SiteContentSections> {
    const blocks = await this.repository.findPublishedBySections(sectionKeys);
    const grouped: SiteContentSections = Object.fromEntries(
      sectionKeys.map((key) => [key, []]),
    );
    for (const block of blocks) {
      grouped[block.sectionKey]?.push(
        SiteContentBlockResponseDto.fromEntity(block),
      );
    }
    return grouped;
  }

  async listForAdmin(
    sectionKey?: string,
  ): Promise<SiteContentBlockResponseDto[]> {
    const blocks = await this.repository.findAllBySection(sectionKey);
    return blocks.map((block) => SiteContentBlockResponseDto.fromEntity(block));
  }

  async create(
    dto: CreateSiteContentBlockDto,
  ): Promise<SiteContentBlockResponseDto> {
    const block = await this.repository.create(dto);
    await this.onContentChanged(block.sectionKey);
    return SiteContentBlockResponseDto.fromEntity(block);
  }

  async update(
    id: string,
    dto: UpdateSiteContentBlockDto,
  ): Promise<SiteContentBlockResponseDto> {
    await this.assertExists(id);
    const block = await this.repository.update(id, dto);
    await this.onContentChanged(block.sectionKey);
    return SiteContentBlockResponseDto.fromEntity(block);
  }

  async delete(id: string): Promise<void> {
    const existing = await this.assertExists(id);
    await this.repository.delete(id);
    await this.onContentChanged(existing.sectionKey);
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await this.repository.reorder(orderedIds);
    await this.onContentChanged();
  }

  private async assertExists(id: string) {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundException(`Site content block ${id} not found`);
    }
    return existing;
  }

  /**
   * Single seam for every mutation: drop the read cache, then announce the
   * change so leaf consumers (frontend ISR revalidation) can react. The publish
   * is fire-and-forget — a consumer being down must never fail an edit.
   */
  private async onContentChanged(sectionKey?: string): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
    void this.eventPublisher.publish(
      new SiteContentChangedEvent({ sectionKey }),
    );
  }
}
