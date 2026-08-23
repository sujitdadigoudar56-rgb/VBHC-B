import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches } from 'class-validator';
import type { PropertyTypeModel } from '../../../../../generated/prisma/models';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class PropertyTypeResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;

  @ApiPropertyOptional()
  description: string | null;

  static fromEntity(entity: PropertyTypeModel): PropertyTypeResponseDto {
    const dto = new PropertyTypeResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.slug = entity.slug;
    dto.description = entity.description;
    return dto;
  }
}

export class CreatePropertyTypeDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  @Matches(SLUG_PATTERN, {
    message: 'slug must be lowercase alphanumeric words separated by hyphens',
  })
  slug: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}

export class LinkPropertyTypeDto {
  @ApiProperty()
  @IsString()
  propertyTypeId: string;

  @ApiPropertyOptional({ description: 'e.g. "₹45L - ₹80L"' })
  @IsOptional()
  @IsString()
  priceRange?: string;

  @ApiPropertyOptional({ description: 'e.g. "950 - 1,450 sq.ft."' })
  @IsOptional()
  @IsString()
  areaRange?: string;

  @ApiPropertyOptional({ description: 'e.g. "2 & 3 BHK Apartments"' })
  @IsOptional()
  @IsString()
  bhkConfig?: string;
}
