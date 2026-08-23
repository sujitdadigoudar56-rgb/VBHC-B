import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class ListTeamMembersQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isFounder?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isBoardMember?: boolean;

  @ApiPropertyOptional({
    description:
      'Only members with a quote set (Leadership Perspectives carousel)',
  })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  hasQuote?: boolean;
}
