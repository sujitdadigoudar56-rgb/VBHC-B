import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { LatestUpdateModel } from '../../../../../../generated/prisma/models';

export class LatestUpdateResponseDto {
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

  static fromEntity(entity: LatestUpdateModel): LatestUpdateResponseDto {
    const dto = new LatestUpdateResponseDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.slug = entity.slug;
    dto.content = entity.content;
    dto.imageUrl = entity.imageUrl;
    dto.category = entity.category;
    dto.publishedDate = entity.publishedDate;
    return dto;
  }
}
