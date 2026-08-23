import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import type { TestimonialModel } from '../../../../../../generated/prisma/models';

export class TestimonialResponseDto {
  @ApiProperty() id: string;
  @ApiPropertyOptional() projectId: string | null;
  @ApiProperty() clientName: string;
  @ApiPropertyOptional() clientLocation: string | null;
  @ApiProperty() quote: string;
  @ApiPropertyOptional() rating: number | null;
  @ApiProperty() isNriTestimonial: boolean;
  @ApiProperty() isFeatured: boolean;

  static fromEntity(entity: TestimonialModel): TestimonialResponseDto {
    const dto = new TestimonialResponseDto();
    dto.id = entity.id;
    dto.projectId = entity.projectId;
    dto.clientName = entity.clientName;
    dto.clientLocation = entity.clientLocation;
    dto.quote = entity.quote;
    dto.rating = entity.rating;
    dto.isNriTestimonial = entity.isNriTestimonial;
    dto.isFeatured = entity.isFeatured;
    return dto;
  }
}

export class ListTestimonialsQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isNriTestimonial?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isFeatured?: boolean;
}

export class CreateTestimonialDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  projectId?: string;

  @ApiProperty()
  @IsString()
  clientName: string;

  @ApiPropertyOptional({ example: 'Based in Dubai, UAE' })
  @IsOptional()
  @IsString()
  clientLocation?: string;

  @ApiProperty()
  @IsString()
  quote: string;

  @ApiPropertyOptional({ minimum: 1, maximum: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isNriTestimonial?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;
}

export class UpdateTestimonialDto extends CreateTestimonialDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  declare clientName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  declare quote: string;
}
