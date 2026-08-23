import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsOptional,
  IsString,
  IsUrl,
  Length,
} from 'class-validator';
import type { FinancialReportModel } from '../../../../../generated/prisma/models';

export class FinancialReportResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiProperty({ example: 'ANNUAL_REPORT' }) reportType: string;
  @ApiPropertyOptional() fileUrl: string | null;
  @ApiPropertyOptional() fiscalYear: string | null;
  @ApiPropertyOptional() quarter: string | null;
  @ApiPropertyOptional() publishedDate: Date | null;

  static fromEntity(entity: FinancialReportModel): FinancialReportResponseDto {
    const dto = new FinancialReportResponseDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.reportType = entity.reportType;
    dto.fileUrl = entity.fileUrl;
    dto.fiscalYear = entity.fiscalYear;
    dto.quarter = entity.quarter;
    dto.publishedDate = entity.publishedDate;
    return dto;
  }
}

export class ListFinancialReportsQueryDto {
  @ApiPropertyOptional({ example: 'ANNUAL_REPORT' })
  @IsOptional()
  @IsString()
  reportType?: string;

  @ApiPropertyOptional({ example: '2024-25' })
  @IsOptional()
  @IsString()
  fiscalYear?: string;

  @ApiPropertyOptional({ example: 'Q2' })
  @IsOptional()
  @IsString()
  quarter?: string;
}

export class CreateFinancialReportDto {
  @ApiProperty({ example: 'Annual Report 2024-25' })
  @IsString()
  @Length(2, 200)
  title: string;

  @ApiProperty({ example: 'ANNUAL_REPORT' })
  @IsString()
  @Length(2, 60)
  reportType: string;

  @ApiPropertyOptional({
    example: 'https://cdn.vbhc.com/reports/ar-2024-25.pdf',
  })
  @IsOptional()
  @IsUrl({ require_tld: false })
  fileUrl?: string;

  @ApiPropertyOptional({ example: '2024-25' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  fiscalYear?: string;

  @ApiPropertyOptional({ example: 'Q2' })
  @IsOptional()
  @IsString()
  @Length(1, 10)
  quarter?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  publishedDate?: Date;
}

export class UpdateFinancialReportDto extends PartialType(
  CreateFinancialReportDto,
) {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
