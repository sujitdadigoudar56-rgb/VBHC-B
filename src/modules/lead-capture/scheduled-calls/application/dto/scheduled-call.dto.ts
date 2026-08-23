import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { LeadStatus } from '../../../../../../generated/prisma/enums';
import type { ScheduledCallModel } from '../../../../../../generated/prisma/models';
import { PaginationQueryDto } from '../../../../../shared/application/pagination/pagination-query.dto';

const PHONE_PATTERN = /^[0-9+()\-\s]{6,20}$/;

export class SubmitScheduledCallDto {
  @ApiProperty({ example: 'Sarah Jenkins' })
  @IsString()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({ example: 'sarah@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '+1 (555) 000-0000' })
  @IsString()
  @Matches(PHONE_PATTERN, {
    message: 'phoneNumber must be a valid phone number',
  })
  phoneNumber: string;

  @ApiPropertyOptional({ example: '2026-09-15' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  preferredDate?: Date;

  @ApiPropertyOptional({ example: 'Morning' })
  @IsOptional()
  @IsString()
  @Length(1, 120)
  preferredTime?: string;

  @ApiPropertyOptional({ example: 'Property Inquiry' })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  purposeOfCall?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @Length(1, 2000)
  briefMessage?: string;
}

export class ScheduledCallResponseDto {
  @ApiProperty() id: string;
  @ApiPropertyOptional() userId: string | null;
  @ApiProperty() fullName: string;
  @ApiProperty() email: string;
  @ApiProperty() phoneNumber: string;
  @ApiPropertyOptional() preferredDate: Date | null;
  @ApiPropertyOptional() preferredTime: string | null;
  @ApiPropertyOptional() purposeOfCall: string | null;
  @ApiPropertyOptional() briefMessage: string | null;
  @ApiProperty({ enum: LeadStatus }) status: LeadStatus;
  @ApiProperty() createdAt: Date;

  static fromEntity(entity: ScheduledCallModel): ScheduledCallResponseDto {
    const dto = new ScheduledCallResponseDto();
    dto.id = entity.id;
    dto.userId = entity.userId;
    dto.fullName = entity.fullName;
    dto.email = entity.email;
    dto.phoneNumber = entity.phoneNumber;
    dto.preferredDate = entity.preferredDate;
    dto.preferredTime = entity.preferredTime;
    dto.purposeOfCall = entity.purposeOfCall;
    dto.briefMessage = entity.briefMessage;
    dto.status = entity.status;
    dto.createdAt = entity.createdAt;
    return dto;
  }
}

export class ListScheduledCallsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: LeadStatus })
  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;
}
