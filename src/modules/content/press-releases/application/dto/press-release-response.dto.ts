import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { PressReleaseModel } from '../../../../../../generated/prisma/models';

export class PressReleaseResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  content: string;

  @ApiPropertyOptional()
  imageUrl: string | null;

  @ApiPropertyOptional()
  category: string | null;

  @ApiPropertyOptional()
  publishedDate: Date | null;

  @ApiProperty()
  isFeatured: boolean;

  static fromEntity(entity: PressReleaseModel): PressReleaseResponseDto {
    const dto = new PressReleaseResponseDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.slug = entity.slug;
    dto.content = entity.content;
    dto.imageUrl = entity.imageUrl;
    dto.category = entity.category;
    dto.publishedDate = entity.publishedDate;
    dto.isFeatured = entity.isFeatured;
    return dto;
  }
}
