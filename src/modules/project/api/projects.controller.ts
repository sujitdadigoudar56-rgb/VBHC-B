import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProjectStatus } from '../../../../generated/prisma/enums';
import { Public } from '../../../shared/interfaces/decorators/public.decorator';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { ProjectQueryService } from '../application/project-query.service';
import { ListProjectsQueryDto } from '../application/dto/list-projects-query.dto';
import { ProjectResponseDto } from '../application/dto/project-response.dto';
import { PropertyTypeService } from '../application/property-type.service';
import { PropertyTypeResponseDto } from '../application/dto/property-type.dto';

@ApiTags('projects')
@Controller()
export class ProjectsController {
  constructor(
    private readonly projectQueryService: ProjectQueryService,
    private readonly propertyTypeService: PropertyTypeService,
  ) {}

  @Public()
  @Get('projects')
  list(
    @Query() query: ListProjectsQueryDto,
  ): Promise<PaginatedResult<ProjectResponseDto>> {
    return this.projectQueryService.list(query);
  }

  // Convenience aliases matching the three Figma carousels on /projects, so the
  // frontend doesn't have to know the status enum's spelling.
  //
  // These mutate the validated DTO instance rather than spreading it: spreading
  // would produce a plain object and drop PaginationQueryDto's `skip` getter.
  @Public()
  @Get('projects/completed')
  listCompleted(
    @Query() query: ListProjectsQueryDto,
  ): Promise<PaginatedResult<ProjectResponseDto>> {
    query.status = ProjectStatus.COMPLETED;
    return this.projectQueryService.list(query);
  }

  @Public()
  @Get('projects/ongoing')
  listOngoing(
    @Query() query: ListProjectsQueryDto,
  ): Promise<PaginatedResult<ProjectResponseDto>> {
    query.status = ProjectStatus.ONGOING;
    return this.projectQueryService.list(query);
  }

  @Public()
  @Get('projects/upcoming')
  listUpcoming(
    @Query() query: ListProjectsQueryDto,
  ): Promise<PaginatedResult<ProjectResponseDto>> {
    query.status = ProjectStatus.UPCOMING;
    return this.projectQueryService.list(query);
  }

  @Public()
  @Get('property-types')
  listPropertyTypes(): Promise<PropertyTypeResponseDto[]> {
    return this.propertyTypeService.list();
  }

  // Declared last so the literal segments above win over this wildcard.
  @Public()
  @Get('projects/:slug')
  getBySlug(@Param('slug') slug: string): Promise<ProjectResponseDto> {
    return this.projectQueryService.getBySlug(slug);
  }
}
