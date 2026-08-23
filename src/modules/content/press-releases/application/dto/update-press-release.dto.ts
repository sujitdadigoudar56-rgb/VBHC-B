import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreatePressReleaseDto } from './create-press-release.dto';

export class UpdatePressReleaseDto extends PartialType(CreatePressReleaseDto) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
