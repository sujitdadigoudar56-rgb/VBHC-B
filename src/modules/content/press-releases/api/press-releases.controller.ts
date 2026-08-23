import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PressReleaseService } from '../application/press-release.service';
import { ListPressReleasesQueryDto } from '../application/dto/list-press-releases-query.dto';
import { PressReleaseResponseDto } from '../application/dto/press-release-response.dto';

@ApiTags('press-releases')
@Controller('press-releases')
export class PressReleasesController {
  constructor(private readonly pressReleaseService: PressReleaseService) {}

  @Public()
  @Get()
  list(
    @Query() query: ListPressReleasesQueryDto,
  ): Promise<PaginatedResult<PressReleaseResponseDto>> {
    return this.pressReleaseService.list(query);
  }

  @Public()
  @Get(':slug')
  getBySlug(@Param('slug') slug: string): Promise<PressReleaseResponseDto> {
    return this.pressReleaseService.getBySlug(slug);
  }
}
