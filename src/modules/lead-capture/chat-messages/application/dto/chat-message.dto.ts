import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
} from 'class-validator';
import { LeadStatus } from '../../../../../../generated/prisma/enums';
import type { ChatMessageModel } from '../../../../../../generated/prisma/models';
import { PaginationQueryDto } from '../../../../../shared/application/pagination/pagination-query.dto';

const PHONE_PATTERN = /^[0-9+()\-\s]{6,20}$/;

export class SubmitChatMessageDto {
  @ApiProperty({ example: 'Sarah Jenkins' })
  @IsString()
  @Length(2, 120)
  fullName: string;

  @ApiProperty({ example: 'sarah@example.com' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: '+91 98765 43210' })
  @IsOptional()
  @IsString()
  @Matches(PHONE_PATTERN, {
    message: 'phoneNumber must be a valid phone number',
  })
  phoneNumber?: string;

  @ApiProperty({ example: 'Is the 3BHK at Green Meadows still available?' })
  @IsString()
  @Length(1, 2000)
  message: string;

  /** Sent by the widget so the desk knows what the visitor was looking at. */
  @ApiPropertyOptional({
    example: 'https://vbhc.com/projects/vbhc-green-meadows',
  })
  @IsOptional()
  @IsUrl({ require_tld: false })
  @Length(1, 500)
  pageUrl?: string;
}

export class ChatMessageResponseDto {
  @ApiProperty() id: string;
  @ApiPropertyOptional() userId: string | null;
  @ApiProperty() fullName: string;
  @ApiProperty() email: string;
  @ApiPropertyOptional() phoneNumber: string | null;
  @ApiProperty() message: string;
  @ApiPropertyOptional() pageUrl: string | null;
  @ApiProperty({ enum: LeadStatus }) status: LeadStatus;
  @ApiProperty() createdAt: Date;

  static fromEntity(entity: ChatMessageModel): ChatMessageResponseDto {
    const dto = new ChatMessageResponseDto();
    dto.id = entity.id;
    dto.userId = entity.userId;
    dto.fullName = entity.fullName;
    dto.email = entity.email;
    dto.phoneNumber = entity.phoneNumber;
    dto.message = entity.message;
    dto.pageUrl = entity.pageUrl;
    dto.status = entity.status;
    dto.createdAt = entity.createdAt;
    return dto;
  }
}

export class ListChatMessagesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: LeadStatus })
  @IsOptional()
  @IsEnum(LeadStatus)
  status?: LeadStatus;
}

/** Drives the widget's "we're online" / "leave a message" states. */
export class ChatAvailabilityDto {
  @ApiProperty({
    description: 'True while the desk is inside its staffed hours.',
  })
  isOnline: boolean;

  @ApiProperty({ example: 'Asia/Kolkata' })
  timezone: string;

  @ApiProperty({ example: '09:00' }) opensAt: string;
  @ApiProperty({ example: '18:00' }) closesAt: string;

  @ApiProperty({
    example: 'Monday to Saturday',
    description: 'Human-readable staffed days, for the widget subtitle.',
  })
  days: string;

  @ApiProperty({
    example: 'within 2 hours',
    description: 'Reply promise shown to the visitor after they send.',
  })
  replyWindow: string;
}
