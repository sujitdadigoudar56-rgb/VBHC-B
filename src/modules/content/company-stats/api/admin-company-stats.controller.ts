import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import { CompanyStatService } from '../application/company-stat.service';
import { CompanyStatResponseDto } from '../application/dto/company-stat-response.dto';
import { CreateCompanyStatDto } from '../application/dto/create-company-stat.dto';
import { ReorderCompanyStatsDto } from '../application/dto/reorder-company-stats.dto';
import { UpdateCompanyStatDto } from '../application/dto/update-company-stat.dto';

@ApiTags('admin-company-stats')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin/company-stats')
export class AdminCompanyStatsController {
  constructor(private readonly companyStatService: CompanyStatService) {}

  @Get()
  list(): Promise<CompanyStatResponseDto[]> {
    return this.companyStatService.list();
  }

  @Post()
  @Audited({ action: 'company_stat.create', entityType: 'CompanyStat' })
  create(@Body() dto: CreateCompanyStatDto): Promise<CompanyStatResponseDto> {
    return this.companyStatService.create(dto);
  }

  @Patch('reorder')
  @Audited({ action: 'company_stat.reorder', entityType: 'CompanyStat' })
  reorder(
    @Body() dto: ReorderCompanyStatsDto,
  ): Promise<{ reordered: boolean }> {
    return this.companyStatService
      .reorder(dto.orderedIds)
      .then(() => ({ reordered: true }));
  }

  @Patch(':id')
  @Audited({ action: 'company_stat.update', entityType: 'CompanyStat' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCompanyStatDto,
  ): Promise<CompanyStatResponseDto> {
    return this.companyStatService.update(id, dto);
  }

  @Delete(':id')
  @Audited({ action: 'company_stat.delete', entityType: 'CompanyStat' })
  delete(@Param('id') id: string): Promise<void> {
    return this.companyStatService.delete(id);
  }
}
