import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../../generated/prisma/enums';
import { Audited } from '../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../shared/interfaces/decorators/roles.decorator';
import { VirtualExperienceService } from '../application/virtual-experience.service';
import {
  CreateVirtualExperienceDto,
  ListVirtualExperiencesQueryDto,
  UpdateVirtualExperienceDto,
  VirtualExperienceResponseDto,
} from '../application/dto/virtual-experience.dto';

@ApiTags('admin-virtual-experiences')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin/virtual-experiences')
export class AdminVirtualExperiencesController {
  constructor(private readonly service: VirtualExperienceService) {}

  @Get()
  list(
    @Query() query: ListVirtualExperiencesQueryDto,
  ): Promise<VirtualExperienceResponseDto[]> {
    return this.service.list(query);
  }

  @Post()
  @Audited({
    action: 'virtual_experience.create',
    entityType: 'VirtualExperience',
  })
  create(
    @Body() dto: CreateVirtualExperienceDto,
  ): Promise<VirtualExperienceResponseDto> {
    return this.service.create(dto);
  }

  @Patch(':id')
  @Audited({
    action: 'virtual_experience.update',
    entityType: 'VirtualExperience',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateVirtualExperienceDto,
  ): Promise<VirtualExperienceResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Audited({
    action: 'virtual_experience.delete',
    entityType: 'VirtualExperience',
  })
  delete(@Param('id') id: string): Promise<void> {
    return this.service.delete(id);
  }
}
