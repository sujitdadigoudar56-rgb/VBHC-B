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
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PressReleaseService } from '../application/press-release.service';
import { CreatePressReleaseDto } from '../application/dto/create-press-release.dto';
import { ListPressReleasesQueryDto } from '../application/dto/list-press-releases-query.dto';
import { PressReleaseResponseDto } from '../application/dto/press-release-response.dto';
import { UpdatePressReleaseDto } from '../application/dto/update-press-release.dto';

@ApiTags('admin-press-releases')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin/press-releases')
export class AdminPressReleasesController {
  constructor(private readonly pressReleaseService: PressReleaseService) {}

  @Get()
  list(
    @Query() query: ListPressReleasesQueryDto,
  ): Promise<PaginatedResult<PressReleaseResponseDto>> {
    return this.pressReleaseService.list(query);
  }

  @Post()
  @Audited({ action: 'press_release.create', entityType: 'PressRelease' })
  create(
    @Body() dto: CreatePressReleaseDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<PressReleaseResponseDto> {
    return this.pressReleaseService.create(dto, req.correlationId);
  }

  @Patch(':id')
  @Audited({ action: 'press_release.update', entityType: 'PressRelease' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePressReleaseDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<PressReleaseResponseDto> {
    return this.pressReleaseService.update(id, dto, req.correlationId);
  }

  @Delete(':id')
  @Audited({ action: 'press_release.delete', entityType: 'PressRelease' })
  delete(@Param('id') id: string): Promise<void> {
    return this.pressReleaseService.delete(id);
  }
}
