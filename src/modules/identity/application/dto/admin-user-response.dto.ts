import { ApiProperty } from '@nestjs/swagger';
import type { UserModel } from '../../../../../generated/prisma/models';
import { UserRole } from '../../../../../generated/prisma/enums';

/**
 * passwordHash never leaves this module — every controller response is mapped
 * through this DTO instead of returning the raw Prisma UserModel.
 */
export class AdminUserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: UserRole })
  role: UserRole;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  static fromEntity(user: UserModel): AdminUserResponseDto {
    const dto = new AdminUserResponseDto();
    dto.id = user.id;
    dto.fullName = user.fullName;
    dto.email = user.email;
    dto.role = user.role;
    dto.isActive = user.isActive;
    dto.createdAt = user.createdAt;
    return dto;
  }
}
