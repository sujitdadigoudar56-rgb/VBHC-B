import { Body, Controller, Get, Put, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { UserRole } from '../../../../generated/prisma/enums';
import { Audited } from '../../../shared/interfaces/decorators/audited.decorator';
import { Public } from '../../../shared/interfaces/decorators/public.decorator';
import { Roles } from '../../../shared/interfaces/decorators/roles.decorator';
import { ShareInfoService } from '../application/share-info.service';
import {
  ShareInfoResponseDto,
  UpsertShareInfoDto,
} from '../application/dto/share-info.dto';

@ApiTags('share-info')
@Controller('share-info')
export class ShareInfoController {
  constructor(private readonly shareInfoService: ShareInfoService) {}

  @Public()
  @Get()
  get(): Promise<ShareInfoResponseDto> {
    return this.shareInfoService.get();
  }
}

@ApiTags('admin-share-info')
@ApiBearerAuth()
@Roles(UserRole.INVESTOR_RELATIONS_ADMIN)
@Controller('admin/share-info')
export class AdminShareInfoController {
  constructor(private readonly shareInfoService: ShareInfoService) {}

  @Get()
  get(): Promise<ShareInfoResponseDto> {
    return this.shareInfoService.get();
  }

  // PUT, not PATCH: share_info is a single record replaced wholesale, so a
  // partial update has no meaning here.
  @Put()
  @Audited({ action: 'share_info.update', entityType: 'ShareInfo' })
  upsert(
    @Body() dto: UpsertShareInfoDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ShareInfoResponseDto> {
    return this.shareInfoService.upsert(dto, req.correlationId);
  }
}
