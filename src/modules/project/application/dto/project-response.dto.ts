import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProjectStatus } from '../../../../../generated/prisma/enums';
import type { ProjectWithPropertyTypes } from '../../domain/project-repository.interface';

export class ProjectPropertyTypeDto {
  @ApiProperty()
  propertyTypeId: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;

  @ApiPropertyOptional()
  priceRange: string | null;

  @ApiPropertyOptional()
  areaRange: string | null;

  @ApiPropertyOptional()
  bhkConfig: string | null;
}

export class ProjectResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  location: string;

  @ApiProperty()
  city: string;

  @ApiPropertyOptional()
  description: string | null;

  @ApiProperty({ enum: ProjectStatus })
  status: ProjectStatus;

  @ApiPropertyOptional()
  reraRegistrationNumber: string | null;

  @ApiPropertyOptional()
  totalUnits: number | null;

  @ApiPropertyOptional()
  unitsCompleted: number | null;

  @ApiPropertyOptional()
  expectedCompletion: Date | null;

  @ApiPropertyOptional()
  deliveryDate: Date | null;

  @ApiPropertyOptional()
  heroImageUrl: string | null;

  @ApiProperty()
  isFeatured: boolean;

  @ApiProperty()
  isNriPopular: boolean;

  @ApiProperty({ type: [ProjectPropertyTypeDto] })
  propertyTypes: ProjectPropertyTypeDto[];

  static fromEntity(entity: ProjectWithPropertyTypes): ProjectResponseDto {
    const dto = new ProjectResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.slug = entity.slug;
    dto.location = entity.location;
    dto.city = entity.city;
    dto.description = entity.description;
    dto.status = entity.status;
    dto.reraRegistrationNumber = entity.reraRegistrationNumber;
    dto.totalUnits = entity.totalUnits;
    dto.unitsCompleted = entity.unitsCompleted;
    dto.expectedCompletion = entity.expectedCompletion;
    dto.deliveryDate = entity.deliveryDate;
    dto.heroImageUrl = entity.heroImageUrl;
    dto.isFeatured = entity.isFeatured;
    dto.isNriPopular = entity.isNriPopular;
    dto.propertyTypes = (entity.propertyTypes ?? []).map((link) => ({
      propertyTypeId: link.propertyTypeId,
      name: link.propertyType.name,
      slug: link.propertyType.slug,
      priceRange: link.priceRange,
      areaRange: link.areaRange,
      bhkConfig: link.bhkConfig,
    }));
    return dto;
  }
}
