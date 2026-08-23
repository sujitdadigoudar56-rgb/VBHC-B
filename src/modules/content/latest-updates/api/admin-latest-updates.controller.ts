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
import { LatestUpdateService } from '../application/latest-update.service';
import { CreateLatestUpdateDto } from '../application/dto/create-latest-update.dto';
import { LatestUpdateResponseDto } from '../application/dto/latest-update-response.dto';
import { ListLatestUpdatesQueryDto } from '../application/dto/list-latest-updates-query.dto';
import { UpdateLatestUpdateDto } from '../application/dto/update-latest-update.dto';

@ApiTags('admin-latest-updates')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin/latest-updates')
export class AdminLatestUpdatesController {
  constructor(private readonly latestUpdateService: LatestUpdateService) {}

  @Get()
  list(
    @Query() query: ListLatestUpdatesQueryDto,
  ): Promise<PaginatedResult<LatestUpdateResponseDto>> {
    return this.latestUpdateService.list(query);
  }

  @Post()
  @Audited({ action: 'latest_update.create', entityType: 'LatestUpdate' })
  create(
    @Body() dto: CreateLatestUpdateDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<LatestUpdateResponseDto> {
    return this.latestUpdateService.create(dto, req.correlationId);
  }

  @Patch(':id')
  @Audited({ action: 'latest_update.update', entityType: 'LatestUpdate' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateLatestUpdateDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<LatestUpdateResponseDto> {
    return this.latestUpdateService.update(id, dto, req.correlationId);
  }

  @Delete(':id')
  @Audited({ action: 'latest_update.delete', entityType: 'LatestUpdate' })
  delete(@Param('id') id: string): Promise<void> {
    return this.latestUpdateService.delete(id);
  }
}
