import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { CompanyStatModel } from '../../../../../../generated/prisma/models';

export class CompanyStatResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  label: string;

  @ApiProperty()
  value: string;

  @ApiPropertyOptional()
  icon: string | null;

  @ApiProperty()
  displayOrder: number;

  static fromEntity(entity: CompanyStatModel): CompanyStatResponseDto {
    const dto = new CompanyStatResponseDto();
    dto.id = entity.id;
    dto.label = entity.label;
    dto.value = entity.value;
    dto.icon = entity.icon;
    dto.displayOrder = entity.displayOrder;
    return dto;
  }
}
