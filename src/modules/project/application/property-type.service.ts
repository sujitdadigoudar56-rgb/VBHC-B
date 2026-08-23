import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Cacheable } from '../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../shared/infrastructure/redis/redis.service';
import {
  PROPERTY_TYPE_REPOSITORY,
  type IPropertyTypeRepository,
} from '../domain/property-type-repository.interface';
import {
  CreatePropertyTypeDto,
  PropertyTypeResponseDto,
} from './dto/property-type.dto';

const CACHE_PREFIX = 'property-types';
const CACHE_TTL_SECONDS = 600;

@Injectable()
export class PropertyTypeService {
  constructor(
    @Inject(PROPERTY_TYPE_REPOSITORY)
    private readonly repository: IPropertyTypeRepository,
    private readonly redisService: RedisService,
  ) {}

  @Cacheable({
    keyPrefix: `${CACHE_PREFIX}:list`,
    ttlSeconds: CACHE_TTL_SECONDS,
  })
  async list(): Promise<PropertyTypeResponseDto[]> {
    const types = await this.repository.findAll();
    return types.map((type) => PropertyTypeResponseDto.fromEntity(type));
  }

  async create(dto: CreatePropertyTypeDto): Promise<PropertyTypeResponseDto> {
    const type = await this.repository.create(dto);
    await this.invalidateCache();
    return PropertyTypeResponseDto.fromEntity(type);
  }

  async update(
    id: string,
    dto: Partial<CreatePropertyTypeDto>,
  ): Promise<PropertyTypeResponseDto> {
    await this.assertExists(id);
    const type = await this.repository.update(id, dto);
    await this.invalidateCache();
    return PropertyTypeResponseDto.fromEntity(type);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.invalidateCache();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`Property type ${id} not found`);
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
  }
}
