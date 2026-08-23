import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../shared/interfaces/decorators/public.decorator';
import { VirtualExperienceService } from '../application/virtual-experience.service';
import {
  ListVirtualExperiencesQueryDto,
  VirtualExperienceResponseDto,
} from '../application/dto/virtual-experience.dto';

@ApiTags('virtual-experiences')
@Controller('virtual-experiences')
export class VirtualExperiencesController {
  constructor(private readonly service: VirtualExperienceService) {}

  @Public()
  @Get()
  list(
    @Query() query: ListVirtualExperiencesQueryDto,
  ): Promise<VirtualExperienceResponseDto[]> {
    return this.service.list(query);
  }

  @Public()
  @Get(':id')
  getById(@Param('id') id: string): Promise<VirtualExperienceResponseDto> {
    return this.service.getById(id);
  }
}
