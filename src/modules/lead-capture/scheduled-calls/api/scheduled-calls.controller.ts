import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { ScheduledCallService } from '../application/scheduled-call.service';
import { UpdateLeadStatusDto } from '../../consultation-requests/application/dto/consultation-request.dto';
import {
  ListScheduledCallsQueryDto,
  ScheduledCallResponseDto,
  SubmitScheduledCallDto,
} from '../application/dto/scheduled-call.dto';

@ApiTags('scheduled-calls')
@Controller('scheduled-calls')
export class ScheduledCallsController {
  constructor(private readonly service: ScheduledCallService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  submit(
    @Body() dto: SubmitScheduledCallDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<{ id: string; status: string }> {
    return this.service.submit(dto, req.correlationId);
  }
}

@ApiTags('admin-scheduled-calls')
@ApiBearerAuth()
@Roles(UserRole.LEAD_MANAGER)
@Controller('admin/scheduled-calls')
export class AdminScheduledCallsController {
  constructor(private readonly service: ScheduledCallService) {}

  @Get()
  list(
    @Query() query: ListScheduledCallsQueryDto,
  ): Promise<PaginatedResult<ScheduledCallResponseDto>> {
    return this.service.listForAdmin(query);
  }

  @Patch(':id/status')
  @Audited({
    action: 'scheduled_call.status_change',
    entityType: 'ScheduledCall',
  })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLeadStatusDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ScheduledCallResponseDto> {
    return this.service.updateStatus(id, dto.status, req.correlationId);
  }
}
