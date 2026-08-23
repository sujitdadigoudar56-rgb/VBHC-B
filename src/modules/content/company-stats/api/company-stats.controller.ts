import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { CompanyStatService } from '../application/company-stat.service';
import { CompanyStatResponseDto } from '../application/dto/company-stat-response.dto';

@ApiTags('company-stats')
@Controller('company-stats')
export class CompanyStatsController {
  constructor(private readonly companyStatService: CompanyStatService) {}

  @Public()
  @Get()
  list(): Promise<CompanyStatResponseDto[]> {
    return this.companyStatService.list();
  }
}
