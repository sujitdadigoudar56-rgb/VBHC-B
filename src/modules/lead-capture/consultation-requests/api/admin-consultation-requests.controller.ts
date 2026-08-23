import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { ConsultationRequestService } from '../application/consultation-request.service';
import {
  ConsultationRequestResponseDto,
  ListConsultationRequestsQueryDto,
  UpdateLeadStatusDto,
} from '../application/dto/consultation-request.dto';

@ApiTags('admin-consultation-requests')
@ApiBearerAuth()
@Roles(UserRole.LEAD_MANAGER)
@Controller('admin/consultation-requests')
export class AdminConsultationRequestsController {
  constructor(private readonly service: ConsultationRequestService) {}

  @Get()
  list(
    @Query() query: ListConsultationRequestsQueryDto,
  ): Promise<PaginatedResult<ConsultationRequestResponseDto>> {
    return this.service.listForAdmin(query);
  }

  @Patch(':id/status')
  @Audited({
    action: 'consultation_request.status_change',
    entityType: 'ConsultationRequest',
  })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLeadStatusDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ConsultationRequestResponseDto> {
    return this.service.updateStatus(id, dto.status, req.correlationId);
  }
}
