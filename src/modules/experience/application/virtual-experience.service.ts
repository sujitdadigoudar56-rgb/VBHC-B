import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Cacheable } from '../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../shared/infrastructure/redis/redis.service';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../shared/application/event-bus/event-publisher.interface';
import { VirtualExperienceChangedEvent } from '../domain/events/virtual-experience.events';
import { ProjectQueryService } from '../../project/application/project-query.service';
import {
  VIRTUAL_EXPERIENCE_REPOSITORY,
  type IVirtualExperienceRepository,
  type VirtualExperienceFilter,
} from '../domain/virtual-experience-repository.interface';
import {
  CreateVirtualExperienceDto,
  UpdateVirtualExperienceDto,
  VirtualExperienceResponseDto,
} from './dto/virtual-experience.dto';

const CACHE_PREFIX = 'virtual-experiences';
const CACHE_TTL_SECONDS = 300;

@Injectable()
export class VirtualExperienceService {
  constructor(
    @Inject(VIRTUAL_EXPERIENCE_REPOSITORY)
    private readonly repository: IVirtualExperienceRepository,
    // Cross-context dependency goes through Project's public application service,
    // never its repository or the project schema (Section 30 domain dependency rules).
    private readonly projectQueryService: ProjectQueryService,
    private readonly redisService: RedisService,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: IEventPublisher,
  ) {}

  @Cacheable({
    keyPrefix: `${CACHE_PREFIX}:list`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async list(
    filter: VirtualExperienceFilter,
  ): Promise<VirtualExperienceResponseDto[]> {
    const experiences = await this.repository.findManyActive(filter);
    return experiences.map((item) =>
      VirtualExperienceResponseDto.fromEntity(item),
    );
  }

  async getById(id: string): Promise<VirtualExperienceResponseDto> {
    const entity = await this.repository.findById(id);
    if (!entity)
      throw new NotFoundException(`Virtual experience ${id} not found`);
    return VirtualExperienceResponseDto.fromEntity(entity);
  }

  async create(
    dto: CreateVirtualExperienceDto,
  ): Promise<VirtualExperienceResponseDto> {
    await this.assertProjectExists(dto.projectId);
    const entity = await this.repository.create(dto);
    await this.onContentChanged();
    return VirtualExperienceResponseDto.fromEntity(entity);
  }

  async update(
    id: string,
    dto: UpdateVirtualExperienceDto,
  ): Promise<VirtualExperienceResponseDto> {
    await this.assertExists(id);
    await this.assertProjectExists(dto.projectId);
    const entity = await this.repository.update(id, dto);
    await this.onContentChanged();
    return VirtualExperienceResponseDto.fromEntity(entity);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.onContentChanged();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing)
      throw new NotFoundException(`Virtual experience ${id} not found`);
  }

  /**
   * projectId is an unenforced cross-schema column (no FK by design), so the
   * reference is validated here at write time through the Project context's
   * public interface instead.
   */
  private async assertProjectExists(projectId?: string): Promise<void> {
    if (!projectId) return;
    const exists = await this.projectQueryService.existsById(projectId);
    if (!exists)
      throw new ConflictException(`Project ${projectId} does not exist`);
  }

  /**
   * Single seam for every mutation: drop the read cache, then announce the
   * change so leaf consumers (frontend ISR revalidation) can react. The publish
   * is fire-and-forget — a consumer being down must never fail an edit.
   */
  private async onContentChanged(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
    void this.eventPublisher.publish(new VirtualExperienceChangedEvent());
  }
}
