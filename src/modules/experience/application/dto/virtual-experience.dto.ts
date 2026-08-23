import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, IsUUID } from 'class-validator';
import type { VirtualExperienceModel } from '../../../../../generated/prisma/models';

export class VirtualExperienceResponseDto {
  @ApiProperty()
  id: string;

  @ApiPropertyOptional()
  projectId: string | null;

  @ApiProperty()
  title: string;

  @ApiPropertyOptional()
  description: string | null;

  @ApiPropertyOptional({
    description: 'e.g. SITE_TOUR, WALKTHROUGH, NEIGHBOURHOOD, CONSTRUCTION',
  })
  experienceType: string | null;

  @ApiPropertyOptional({
    description: 'The tour/video URL opened when the card is activated',
  })
  mediaUrl: string | null;

  @ApiPropertyOptional({ description: 'Card background image' })
  thumbnailUrl: string | null;

  static fromEntity(
    entity: VirtualExperienceModel,
  ): VirtualExperienceResponseDto {
    const dto = new VirtualExperienceResponseDto();
    dto.id = entity.id;
    dto.projectId = entity.projectId;
    dto.title = entity.title;
    dto.description = entity.description;
    dto.experienceType = entity.experienceType;
    dto.mediaUrl = entity.mediaUrl;
    dto.thumbnailUrl = entity.thumbnailUrl;
    return dto;
  }
}

export class ListVirtualExperiencesQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  experienceType?: string;
}

export class CreateVirtualExperienceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  experienceType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mediaUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  thumbnailUrl?: string;
}

export class UpdateVirtualExperienceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  experienceType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mediaUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
