import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../shared/interfaces/decorators/public.decorator';
import { FinancialReportService } from '../application/financial-report.service';
import {
  FinancialReportResponseDto,
  ListFinancialReportsQueryDto,
} from '../application/dto/financial-report.dto';

@ApiTags('financial-reports')
@Controller('financial-reports')
export class FinancialReportsController {
  constructor(
    private readonly financialReportService: FinancialReportService,
  ) {}

  @Public()
  @Get()
  list(
    @Query() query: ListFinancialReportsQueryDto,
  ): Promise<FinancialReportResponseDto[]> {
    return this.financialReportService.list(query);
  }
}
