import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { UserRole } from '../../../../generated/prisma/enums';
import { Audited } from '../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../shared/interfaces/decorators/roles.decorator';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { ProjectAdminService } from '../application/project-admin.service';
import { ProjectQueryService } from '../application/project-query.service';
import { PropertyTypeService } from '../application/property-type.service';
import { CreateProjectDto } from '../application/dto/create-project.dto';
import { ListProjectsQueryDto } from '../application/dto/list-projects-query.dto';
import { ProjectResponseDto } from '../application/dto/project-response.dto';
import { UpdateProjectDto } from '../application/dto/update-project.dto';
import {
  CreatePropertyTypeDto,
  LinkPropertyTypeDto,
  PropertyTypeResponseDto,
} from '../application/dto/property-type.dto';

@ApiTags('admin-projects')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin')
export class AdminProjectsController {
  constructor(
    private readonly projectAdminService: ProjectAdminService,
    private readonly projectQueryService: ProjectQueryService,
    private readonly propertyTypeService: PropertyTypeService,
  ) {}

  @Get('projects')
  list(
    @Query() query: ListProjectsQueryDto,
  ): Promise<PaginatedResult<ProjectResponseDto>> {
    return this.projectQueryService.list(query);
  }

  @Post('projects')
  @Audited({ action: 'project.create', entityType: 'Project' })
  create(
    @Body() dto: CreateProjectDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ProjectResponseDto> {
    return this.projectAdminService.create(dto, req.correlationId);
  }

  @Patch('projects/:id')
  @Audited({ action: 'project.update', entityType: 'Project' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ProjectResponseDto> {
    return this.projectAdminService.update(id, dto, req.correlationId);
  }

  @Post('projects/:id/publish')
  @Audited({ action: 'project.publish', entityType: 'Project' })
  publish(
    @Param('id') id: string,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ProjectResponseDto> {
    return this.projectAdminService.publish(id, req.correlationId);
  }

  @Post('projects/:id/archive')
  @Audited({ action: 'project.archive', entityType: 'Project' })
  archive(
    @Param('id') id: string,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ProjectResponseDto> {
    return this.projectAdminService.archive(id, req.correlationId);
  }

  @Delete('projects/:id')
  @Audited({ action: 'project.delete', entityType: 'Project' })
  delete(@Param('id') id: string): Promise<void> {
    return this.projectAdminService.delete(id);
  }

  @Post('projects/:id/property-types')
  @Audited({ action: 'project.link_property_type', entityType: 'Project' })
  linkPropertyType(
    @Param('id') id: string,
    @Body() dto: LinkPropertyTypeDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ProjectResponseDto> {
    return this.projectAdminService.linkPropertyType(
      id,
      dto,
      req.correlationId,
    );
  }

  @Delete('projects/:id/property-types/:propertyTypeId')
  @Audited({ action: 'project.unlink_property_type', entityType: 'Project' })
  unlinkPropertyType(
    @Param('id') id: string,
    @Param('propertyTypeId') propertyTypeId: string,
  ): Promise<void> {
    return this.projectAdminService.unlinkPropertyType(id, propertyTypeId);
  }

  @Get('property-types')
  listPropertyTypes(): Promise<PropertyTypeResponseDto[]> {
    return this.propertyTypeService.list();
  }

  @Post('property-types')
  @Audited({ action: 'property_type.create', entityType: 'PropertyType' })
  createPropertyType(
    @Body() dto: CreatePropertyTypeDto,
  ): Promise<PropertyTypeResponseDto> {
    return this.propertyTypeService.create(dto);
  }

  @Patch('property-types/:id')
  @Audited({ action: 'property_type.update', entityType: 'PropertyType' })
  updatePropertyType(
    @Param('id') id: string,
    @Body() dto: CreatePropertyTypeDto,
  ): Promise<PropertyTypeResponseDto> {
    return this.propertyTypeService.update(id, dto);
  }

  @Delete('property-types/:id')
  @Audited({ action: 'property_type.delete', entityType: 'PropertyType' })
  deletePropertyType(@Param('id') id: string): Promise<void> {
    return this.propertyTypeService.delete(id);
  }
}
