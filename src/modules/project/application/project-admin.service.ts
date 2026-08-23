import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../shared/application/event-bus/event-publisher.interface';
import { RedisService } from '../../../shared/infrastructure/redis/redis.service';
import {
  PROJECT_REPOSITORY,
  type IProjectRepository,
} from '../domain/project-repository.interface';
import {
  PROPERTY_TYPE_REPOSITORY,
  type IPropertyTypeRepository,
} from '../domain/property-type-repository.interface';
import {
  ProjectCreatedEvent,
  ProjectPropertyTypeLinkedEvent,
  ProjectPublishedEvent,
  ProjectUpdatedEvent,
} from '../domain/events/project.events';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectResponseDto } from './dto/project-response.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { LinkPropertyTypeDto } from './dto/property-type.dto';
import { PROJECT_CACHE_PREFIX } from './project-query.service';

@Injectable()
export class ProjectAdminService {
  constructor(
    @Inject(PROJECT_REPOSITORY) private readonly repository: IProjectRepository,
    @Inject(PROPERTY_TYPE_REPOSITORY)
    private readonly propertyTypes: IPropertyTypeRepository,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
    private readonly redisService: RedisService,
  ) {}

  async create(
    dto: CreateProjectDto,
    correlationId?: string,
  ): Promise<ProjectResponseDto> {
    const entity = await this.repository.create(dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new ProjectCreatedEvent(
        { projectId: entity.id, slug: entity.slug, status: entity.status },
        correlationId,
      ),
    );
    return ProjectResponseDto.fromEntity(entity);
  }

  async update(
    id: string,
    dto: UpdateProjectDto,
    correlationId?: string,
  ): Promise<ProjectResponseDto> {
    await this.assertExists(id);
    const entity = await this.repository.update(id, dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new ProjectUpdatedEvent(
        { projectId: entity.id, slug: entity.slug, status: entity.status },
        correlationId,
      ),
    );
    return ProjectResponseDto.fromEntity(entity);
  }

  async publish(
    id: string,
    correlationId?: string,
  ): Promise<ProjectResponseDto> {
    await this.assertExists(id);
    const entity = await this.repository.update(id, { isPublished: true });
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new ProjectPublishedEvent(
        { projectId: entity.id, slug: entity.slug, status: entity.status },
        correlationId,
      ),
    );
    return ProjectResponseDto.fromEntity(entity);
  }

  async archive(
    id: string,
    correlationId?: string,
  ): Promise<ProjectResponseDto> {
    await this.assertExists(id);
    const entity = await this.repository.update(id, { isPublished: false });
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new ProjectUpdatedEvent(
        { projectId: entity.id, slug: entity.slug, status: entity.status },
        correlationId,
      ),
    );
    return ProjectResponseDto.fromEntity(entity);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.invalidateCache();
  }

  async linkPropertyType(
    projectId: string,
    dto: LinkPropertyTypeDto,
    correlationId?: string,
  ): Promise<ProjectResponseDto> {
    await this.assertExists(projectId);

    const propertyType = await this.propertyTypes.findById(dto.propertyTypeId);
    if (!propertyType) {
      throw new ConflictException(
        `Property type ${dto.propertyTypeId} does not exist`,
      );
    }

    await this.repository.linkPropertyType(projectId, dto);
    await this.invalidateCache();
    void this.eventPublisher.publish(
      new ProjectPropertyTypeLinkedEvent(
        { projectId, propertyTypeId: dto.propertyTypeId },
        correlationId,
      ),
    );

    const entity = await this.repository.findById(projectId);
    return ProjectResponseDto.fromEntity(entity!);
  }

  async unlinkPropertyType(
    projectId: string,
    propertyTypeId: string,
  ): Promise<void> {
    await this.assertExists(projectId);
    await this.repository.unlinkPropertyType(projectId, propertyTypeId);
    await this.invalidateCache();
  }

  private async assertExists(id: string): Promise<void> {
    const exists = await this.repository.existsById(id);
    if (!exists) throw new NotFoundException(`Project ${id} not found`);
  }

  private async invalidateCache(): Promise<void> {
    await this.redisService.delByPrefix(PROJECT_CACHE_PREFIX);
  }
}
