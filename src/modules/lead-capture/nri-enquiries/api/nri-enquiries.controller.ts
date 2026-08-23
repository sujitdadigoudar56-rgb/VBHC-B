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
import { NriEnquiryService } from '../application/nri-enquiry.service';
import { UpdateLeadStatusDto } from '../../consultation-requests/application/dto/consultation-request.dto';
import {
  ListNriEnquiriesQueryDto,
  NriEnquiryResponseDto,
  SubmitNriEnquiryDto,
} from '../application/dto/nri-enquiry.dto';

@ApiTags('nri-enquiries')
@Controller('nri-enquiries')
export class NriEnquiriesController {
  constructor(private readonly service: NriEnquiryService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  submit(
    @Body() dto: SubmitNriEnquiryDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<{ id: string; status: string }> {
    return this.service.submit(dto, req.correlationId);
  }
}

@ApiTags('admin-nri-enquiries')
@ApiBearerAuth()
@Roles(UserRole.LEAD_MANAGER)
@Controller('admin/nri-enquiries')
export class AdminNriEnquiriesController {
  constructor(private readonly service: NriEnquiryService) {}

  @Get()
  list(
    @Query() query: ListNriEnquiriesQueryDto,
  ): Promise<PaginatedResult<NriEnquiryResponseDto>> {
    return this.service.listForAdmin(query);
  }

  @Patch(':id/status')
  @Audited({ action: 'nri_enquiry.status_change', entityType: 'NriEnquiry' })
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLeadStatusDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<NriEnquiryResponseDto> {
    return this.service.updateStatus(id, dto.status, req.correlationId);
  }
}
