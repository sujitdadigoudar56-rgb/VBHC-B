import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import {
  SiteContentService,
  type SiteContentSections,
} from '../application/site-content.service';
import {
  CreateSiteContentBlockDto,
  ReorderSiteContentDto,
  SiteContentBlockResponseDto,
  SiteContentQueryDto,
  UpdateSiteContentBlockDto,
} from '../application/dto/site-content.dto';

@ApiTags('site-content')
@Controller('site-content')
export class SiteContentController {
  constructor(private readonly service: SiteContentService) {}

  /** One request per page: ?sections=nri.benefits,nri.process-steps */
  @Public()
  @Get()
  getSections(
    @Query() query: SiteContentQueryDto,
  ): Promise<SiteContentSections> {
    return this.service.getSections(query.sections);
  }
}

@ApiTags('admin-site-content')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin/site-content')
export class AdminSiteContentController {
  constructor(private readonly service: SiteContentService) {}

  @Get()
  list(
    @Query('sectionKey') sectionKey?: string,
  ): Promise<SiteContentBlockResponseDto[]> {
    return this.service.listForAdmin(sectionKey);
  }

  @Post()
  @Audited({ action: 'site_content.create', entityType: 'SiteContentBlock' })
  create(
    @Body() dto: CreateSiteContentBlockDto,
  ): Promise<SiteContentBlockResponseDto> {
    return this.service.create(dto);
  }

  @Patch('reorder')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Audited({ action: 'site_content.reorder', entityType: 'SiteContentBlock' })
  reorder(@Body() dto: ReorderSiteContentDto): Promise<void> {
    return this.service.reorder(dto.orderedIds);
  }

  @Patch(':id')
  @Audited({ action: 'site_content.update', entityType: 'SiteContentBlock' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSiteContentBlockDto,
  ): Promise<SiteContentBlockResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Audited({ action: 'site_content.delete', entityType: 'SiteContentBlock' })
  remove(@Param('id') id: string): Promise<void> {
    return this.service.delete(id);
  }
}
