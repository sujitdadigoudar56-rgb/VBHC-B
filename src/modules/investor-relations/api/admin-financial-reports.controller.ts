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
import { UserRole } from '../../../../generated/prisma/enums';
import { Audited } from '../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../shared/interfaces/decorators/roles.decorator';
import { FinancialReportService } from '../application/financial-report.service';
import {
  CreateFinancialReportDto,
  FinancialReportResponseDto,
  ListFinancialReportsQueryDto,
  UpdateFinancialReportDto,
} from '../application/dto/financial-report.dto';

@ApiTags('admin-financial-reports')
@ApiBearerAuth()
@Roles(UserRole.INVESTOR_RELATIONS_ADMIN)
@Controller('admin/financial-reports')
export class AdminFinancialReportsController {
  constructor(
    private readonly financialReportService: FinancialReportService,
  ) {}

  @Get()
  list(
    @Query() query: ListFinancialReportsQueryDto,
  ): Promise<FinancialReportResponseDto[]> {
    return this.financialReportService.list(query);
  }

  @Post()
  @Audited({
    action: 'financial_report.create',
    entityType: 'FinancialReport',
  })
  create(
    @Body() dto: CreateFinancialReportDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<FinancialReportResponseDto> {
    return this.financialReportService.create(dto, req.correlationId);
  }

  @Patch(':id')
  @Audited({
    action: 'financial_report.update',
    entityType: 'FinancialReport',
  })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFinancialReportDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<FinancialReportResponseDto> {
    return this.financialReportService.update(id, dto, req.correlationId);
  }

  @Delete(':id')
  @Audited({
    action: 'financial_report.delete',
    entityType: 'FinancialReport',
  })
  delete(@Param('id') id: string): Promise<void> {
    return this.financialReportService.delete(id);
  }
}
