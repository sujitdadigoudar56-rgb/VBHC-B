import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Min,
} from 'class-validator';
import type { SiteContentBlockModel } from '../../../../../../generated/prisma/models';

/** "<page>.<section>" — lowercase, dot-separated, hyphens inside segments. */
const SECTION_KEY_PATTERN =
  /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)+$/;

export class SiteContentBlockResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() sectionKey: string;
  @ApiProperty() displayOrder: number;
  @ApiPropertyOptional() title: string | null;
  @ApiPropertyOptional() description: string | null;
  @ApiPropertyOptional() iconUrl: string | null;
  @ApiPropertyOptional() imageUrl: string | null;
  @ApiPropertyOptional() linkLabel: string | null;
  @ApiPropertyOptional() linkUrl: string | null;
  @ApiProperty() isPublished: boolean;

  static fromEntity(
    entity: SiteContentBlockModel,
  ): SiteContentBlockResponseDto {
    const dto = new SiteContentBlockResponseDto();
    dto.id = entity.id;
    dto.sectionKey = entity.sectionKey;
    dto.displayOrder = entity.displayOrder;
    dto.title = entity.title;
    dto.description = entity.description;
    dto.iconUrl = entity.iconUrl;
    dto.imageUrl = entity.imageUrl;
    dto.linkLabel = entity.linkLabel;
    dto.linkUrl = entity.linkUrl;
    dto.isPublished = entity.isPublished;
    return dto;
  }
}

export class CreateSiteContentBlockDto {
  @ApiProperty({ example: 'nri.benefits' })
  @IsString()
  @Matches(SECTION_KEY_PATTERN, {
    message:
      'sectionKey must look like "<page>.<section>", e.g. "nri.benefits"',
  })
  sectionKey: string;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  displayOrder?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 300)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 2000)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 500)
  iconUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 500)
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 120)
  linkLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 500)
  linkUrl?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;
}

export class UpdateSiteContentBlockDto extends PartialType(
  CreateSiteContentBlockDto,
) {}

export class ReorderSiteContentDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  orderedIds: string[];
}

export class SiteContentQueryDto {
  /**
   * Comma-separated section keys. A page asks for everything it needs in one
   * request, so rendering never fans out into a request waterfall.
   */
  @ApiProperty({ example: 'nri.benefits,nri.process-steps' })
  @Transform(({ value }): string[] =>
    typeof value === 'string'
      ? value
          .split(',')
          .map((key) => key.trim())
          .filter(Boolean)
      : Array.isArray(value)
        ? (value as string[])
        : [],
  )
  @IsArray()
  @ArrayNotEmpty()
  @Matches(SECTION_KEY_PATTERN, { each: true })
  sections: string[];
}
