import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { ConsultationRequestService } from '../application/consultation-request.service';
import {
  ConsultationRequestAcknowledgementDto,
  SubmitConsultationRequestDto,
} from '../application/dto/consultation-request.dto';

@ApiTags('consultation-requests')
@Controller('consultation-requests')
export class ConsultationRequestsController {
  constructor(private readonly service: ConsultationRequestService) {}

  /**
   * Public, unauthenticated lead capture — the primary spam target on the site,
   * so it carries a tighter per-IP limit than the global default (Section 14).
   */
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  submit(
    @Body() dto: SubmitConsultationRequestDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<ConsultationRequestAcknowledgementDto> {
    return this.service.submit(dto, req.correlationId);
  }
}
