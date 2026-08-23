import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
} from 'class-validator';
import { LeadStatus } from '../../../../../../generated/prisma/enums';
import type { ConsultationRequestModel } from '../../../../../../generated/prisma/models';
import { PaginationQueryDto } from '../../../../../shared/application/pagination/pagination-query.dto';

// The Figma form offers these as segmented controls, so they're constrained
// rather than free text (Section 24: validate every external input).
export const CONSULTATION_PURPOSES = [
  'SELF_USE',
  'INVESTMENT',
  'NRI_PURCHASE',
] as const;
export const CONSULTATION_MODES = [
  'IN_PERSON',
  'VIDEO_CALL',
  'PHONE_CALL',
] as const;

const PHONE_PATTERN = /^[0-9+()\-\s]{6,20}$/;

export class SubmitConsultationRequestDto {
  @ApiProperty({ example: 'Rajesh Kumar' })
  @IsString()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({ example: 'rajesh@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '+91 98765 43210' })
  @IsString()
  @Matches(PHONE_PATTERN, {
    message: 'phoneNumber must be a valid phone number',
  })
  phoneNumber: string;

  @ApiPropertyOptional({ example: 'Apartments' })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  propertyInterest?: string;

  @ApiPropertyOptional({ example: '₹50 Lakhs - ₹1 Crore' })
  @IsOptional()
  @IsString()
  @Length(1, 120)
  budgetRange?: string;

  @ApiPropertyOptional({ enum: CONSULTATION_PURPOSES })
  @IsOptional()
  @IsIn(CONSULTATION_PURPOSES)
  purpose?: (typeof CONSULTATION_PURPOSES)[number];

  @ApiPropertyOptional({ enum: CONSULTATION_MODES })
  @IsOptional()
  @IsIn(CONSULTATION_MODES)
  preferredMode?: (typeof CONSULTATION_MODES)[number];

  @ApiPropertyOptional({ example: '2026-09-15' })
  @IsOptional()
  @IsDateString()
  preferredDate?: string;

  @ApiPropertyOptional({ example: 'Afternoon (2:00 PM - 5:00 PM)' })
  @IsOptional()
  @IsString()
  @Length(1, 120)
  preferredTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 2000)
  additionalRequirements?: string;

  @ApiPropertyOptional({
    description: 'Set when the enquiry originates from a project page',
  })
  @IsOptional()
  @IsUUID()
  projectId?: string;
}

/**
 * Deliberately minimal: a public submission confirms receipt and nothing else.
 * Echoing the stored lead back would leak whatever an anonymous caller typed,
 * and there is no authenticated context to scope it to.
 */
export class ConsultationRequestAcknowledgementDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ example: 'RECEIVED' })
  status: string;
}

export class ConsultationRequestResponseDto {
  @ApiProperty() id: string;
  @ApiPropertyOptional() userId: string | null;
  @ApiPropertyOptional() projectId: string | null;
  @ApiProperty() fullName: string;
  @ApiProperty() email: string;
  @ApiProperty() phoneNumber: string;
  @ApiPropertyOptional() propertyInterest: string | null;
  @ApiPropertyOptional() budgetRange: string | null;
  @ApiPropertyOptional() purpose: string | null;
  @ApiPropertyOptional() preferredMode: string | null;
  @ApiPropertyOptional() preferredDate: Date | null;
  @ApiPropertyOptional() preferredTime: string | null;
  @ApiPropertyOptional() additionalRequirements: string | null;
  @ApiProperty({ enum: LeadStatus }) status: LeadStatus;
  @ApiProperty() createdAt: Date;

  static fromEntity(
    entity: ConsultationRequestModel,
  ): ConsultationRequestResponseDto {
    const dto = new ConsultationRequestResponseDto();
    dto.id = entity.id;
    dto.userId = entity.userId;
    dto.projectId = entity.projectId;
    dto.fullName = entity.fullName;
    dto.email = entity.email;
    dto.phoneNumber = entity.phoneNumber;
    dto.propertyInterest = entity.propertyInterest;
    dto.budgetRange = entity.budgetRange;
    dto.purpose = entity.purpose;
    dto.preferredMode = entity.preferredMode;
    dto.preferredDate = entity.preferredDate;
    dto.preferredTime = entity.preferredTime;
    dto.additionalRequirements = entity.additionalRequirements;
    dto.status = entity.status;
    dto.createdAt = entity.createdAt;
    return dto;
  }
}

export class ListConsultationRequestsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: LeadStatus })
  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;
}

export class UpdateLeadStatusDto {
  @ApiProperty({ enum: LeadStatus })
  @Type(() => String)
  @IsEnum(LeadStatus)
  status: LeadStatus;
}
