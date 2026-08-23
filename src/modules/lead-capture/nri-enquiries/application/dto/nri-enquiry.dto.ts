import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { LeadStatus } from '../../../../../../generated/prisma/enums';
import type { NriEnquiryModel } from '../../../../../../generated/prisma/models';
import { PaginationQueryDto } from '../../../../../shared/application/pagination/pagination-query.dto';

const PHONE_PATTERN = /^[0-9+()\-\s]{6,20}$/;
const COUNTRY_CODE_PATTERN = /^\+?[0-9]{1,5}$/;

export class SubmitNriEnquiryDto {
  @ApiProperty()
  @IsString()
  @Length(2, 120)
  fullName: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+971' })
  @IsOptional()
  @IsString()
  @Matches(COUNTRY_CODE_PATTERN, {
    message: 'phoneCountryCode must be a dialling code like +971',
  })
  phoneCountryCode?: string;

  @ApiProperty({ example: '50 000 0000' })
  @IsString()
  @Matches(PHONE_PATTERN, {
    message: 'phoneNumber must be a valid phone number',
  })
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'United Arab Emirates' })
  @IsOptional()
  @IsString()
  @Length(1, 120)
  countryOfResidence?: string;

  @ApiPropertyOptional({ example: 'Apartments' })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  propertyInterest?: string;

  @ApiPropertyOptional({ example: 'Morning (Local Time)' })
  @IsOptional()
  @IsString()
  @Length(1, 120)
  preferredContactTime?: string;

  @ApiPropertyOptional({ example: 'EXPLORING' })
  @IsOptional()
  @IsString()
  @Length(1, 120)
  investmentStage?: string;
}

export class NriEnquiryResponseDto {
  @ApiProperty() id: string;
  @ApiPropertyOptional() userId: string | null;
  @ApiProperty() fullName: string;
  @ApiProperty() email: string;
  @ApiPropertyOptional() phoneCountryCode: string | null;
  @ApiProperty() phoneNumber: string;
  @ApiPropertyOptional() countryOfResidence: string | null;
  @ApiPropertyOptional() propertyInterest: string | null;
  @ApiPropertyOptional() preferredContactTime: string | null;
  @ApiPropertyOptional() investmentStage: string | null;
  @ApiProperty({ enum: LeadStatus }) status: LeadStatus;
  @ApiProperty() createdAt: Date;

  static fromEntity(entity: NriEnquiryModel): NriEnquiryResponseDto {
    const dto = new NriEnquiryResponseDto();
    dto.id = entity.id;
    dto.userId = entity.userId;
    dto.fullName = entity.fullName;
    dto.email = entity.email;
    dto.phoneCountryCode = entity.phoneCountryCode;
    dto.phoneNumber = entity.phoneNumber;
    dto.countryOfResidence = entity.countryOfResidence;
    dto.propertyInterest = entity.propertyInterest;
    dto.preferredContactTime = entity.preferredContactTime;
    dto.investmentStage = entity.investmentStage;
    dto.status = entity.status;
    dto.createdAt = entity.createdAt;
    return dto;
  }
}

export class ListNriEnquiriesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: LeadStatus })
  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;
}
