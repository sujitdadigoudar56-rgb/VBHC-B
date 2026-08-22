import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UserRole } from '../../../../../generated/prisma/enums';

const ADMIN_ROLES = [
  UserRole.SUPER_ADMIN,
  UserRole.CONTENT_ADMIN,
  UserRole.LEAD_MANAGER,
  UserRole.INVESTOR_RELATIONS_ADMIN,
  UserRole.VIEWER,
] as const;

export class AssignRoleDto {
  @ApiProperty({ enum: ADMIN_ROLES })
  @IsEnum(ADMIN_ROLES)
  role: (typeof ADMIN_ROLES)[number];
}
