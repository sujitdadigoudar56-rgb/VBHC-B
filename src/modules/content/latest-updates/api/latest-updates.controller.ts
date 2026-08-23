import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { LatestUpdateService } from '../application/latest-update.service';
import { LatestUpdateResponseDto } from '../application/dto/latest-update-response.dto';
import { ListLatestUpdatesQueryDto } from '../application/dto/list-latest-updates-query.dto';

@ApiTags('latest-updates')
@Controller('latest-updates')
export class LatestUpdatesController {
  constructor(private readonly latestUpdateService: LatestUpdateService) {}

  @Public()
  @Get()
  list(
    @Query() query: ListLatestUpdatesQueryDto,
  ): Promise<PaginatedResult<LatestUpdateResponseDto>> {
    return this.latestUpdateService.list(query);
  }

  @Public()
  @Get(':slug')
  getBySlug(@Param('slug') slug: string): Promise<LatestUpdateResponseDto> {
    return this.latestUpdateService.getBySlug(slug);
  }
}
