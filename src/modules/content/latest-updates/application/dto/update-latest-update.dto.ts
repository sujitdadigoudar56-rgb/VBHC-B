import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateLatestUpdateDto } from './create-latest-update.dto';

export class UpdateLatestUpdateDto extends PartialType(CreateLatestUpdateDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
