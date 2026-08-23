import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { Cacheable } from '../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../shared/infrastructure/redis/redis.service';
import {
  PROJECT_REPOSITORY,
  type IProjectRepository,
} from '../domain/project-repository.interface';
import { ListProjectsQueryDto } from './dto/list-projects-query.dto';
import { ProjectResponseDto } from './dto/project-response.dto';

export const PROJECT_CACHE_PREFIX = 'projects';
const CACHE_TTL_SECONDS = 120;

/**
 * The single READ path for project data (Section 9 of the architecture plan).
 * Every controller and every other bounded context reads projects through this
 * service — nothing queries the project schema directly. That is precisely what
 * lets a future OpenSearch-backed implementation be swapped in behind this same
 * class without touching callers.
 */
@Injectable()
export class ProjectQueryService {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: IProjectRepository,
    private readonly redisService: RedisService,
  ) {}

  @Cacheable({
    keyPrefix: `${PROJECT_CACHE_PREFIX}:list`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async list(
    query: ListProjectsQueryDto,
  ): Promise<PaginatedResult<ProjectResponseDto>> {
    const result = await this.repository.findManyPublished(
      {
        status: query.status,
        city: query.city,
        isFeatured: query.isFeatured,
        isNriPopular: query.isNriPopular,
        propertyTypeSlug: query.propertyTypeSlug,
      },
      query,
    );
    return PaginatedResult.create(
      result.items.map((item) => ProjectResponseDto.fromEntity(item)),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }

  @Cacheable({
    keyPrefix: `${PROJECT_CACHE_PREFIX}:slug`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async getBySlug(slug: string): Promise<ProjectResponseDto> {
    const entity = await this.repository.findBySlug(slug);
    if (!entity) throw new NotFoundException(`Project "${slug}" not found`);
    return ProjectResponseDto.fromEntity(entity);
  }

  /** Used by other bounded contexts (e.g. Content validating a testimonial's projectId). */
  existsById(id: string): Promise<boolean> {
    return this.repository.existsById(id);
  }

  /** Feeds the frontend's dynamic sitemap. */
  listPublishedSlugs(): Promise<Array<{ slug: string; updatedAt: Date }>> {
    return this.repository.listPublishedSlugs();
  }
}
