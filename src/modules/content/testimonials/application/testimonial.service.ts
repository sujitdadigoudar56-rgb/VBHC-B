import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Cacheable } from '../../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import { ProjectQueryService } from '../../../project/application/project-query.service';
import {
  TESTIMONIAL_REPOSITORY,
  type ITestimonialRepository,
  type TestimonialFilter,
} from '../domain/testimonial-repository.interface';
import {
  CreateTestimonialDto,
  TestimonialResponseDto,
  UpdateTestimonialDto,
} from './dto/testimonial.dto';

const CACHE_PREFIX = 'testimonials';
const CACHE_TTL_SECONDS = 300;

@Injectable()
export class TestimonialService {
  constructor(
    @Inject(TESTIMONIAL_REPOSITORY)
    private readonly repository: ITestimonialRepository,
    // projectId has no cross-schema FK by design, so it's validated at write
    // time through the Project context's public interface (Section 30).
    private readonly projectQueryService: ProjectQueryService,
    private readonly redisService: RedisService,
  ) {}

  @Cacheable({
    keyPrefix: `${CACHE_PREFIX}:list`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async list(filter: TestimonialFilter): Promise<TestimonialResponseDto[]> {
    const testimonials = await this.repository.findManyActive(filter);
    return testimonials.map((item) => TestimonialResponseDto.fromEntity(item));
  }

  async create(dto: CreateTestimonialDto): Promise<TestimonialResponseDto> {
    await this.assertProjectExists(dto.projectId);
    const entity = await this.repository.create(dto);
    await this.invalidateCache();
    return TestimonialResponseDto.fromEntity(entity);
  }

  async update(
    id: string,
    dto: UpdateTestimonialDto,
  ): Promise<TestimonialResponseDto> {
    await this.assertExists(id);
    await this.assertProjectExists(dto.projectId);
    const entity = await this.repository.update(id, dto);
    await this.invalidateCache();
    return TestimonialResponseDto.fromEntity(entity);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.invalidateCache();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`Testimonial ${id} not found`);
  }

  private async assertProjectExists(projectId?: string): Promise<void> {
    if (!projectId) return;
    const exists = await this.projectQueryService.existsById(projectId);
    if (!exists)
      throw new ConflictException(`Project ${projectId} does not exist`);
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
  }
}
