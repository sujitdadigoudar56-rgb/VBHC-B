import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { TeamMemberModel } from '../../../../../../generated/prisma/models';

export class TeamMemberResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty()
  designation: string;

  @ApiPropertyOptional()
  roleType: string | null;

  @ApiPropertyOptional()
  bio: string | null;

  @ApiPropertyOptional()
  photoUrl: string | null;

  @ApiPropertyOptional()
  quote: string | null;

  @ApiProperty()
  isFounder: boolean;

  @ApiProperty()
  isBoardMember: boolean;

  @ApiProperty()
  displayOrder: number;

  static fromEntity(entity: TeamMemberModel): TeamMemberResponseDto {
    const dto = new TeamMemberResponseDto();
    dto.id = entity.id;
    dto.fullName = entity.fullName;
    dto.designation = entity.designation;
    dto.roleType = entity.roleType;
    dto.bio = entity.bio;
    dto.photoUrl = entity.photoUrl;
    dto.quote = entity.quote;
    dto.isFounder = entity.isFounder;
    dto.isBoardMember = entity.isBoardMember;
    dto.displayOrder = entity.displayOrder;
    return dto;
  }
}
