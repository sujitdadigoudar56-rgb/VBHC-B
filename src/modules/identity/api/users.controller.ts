import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { UserRole } from '../../../../generated/prisma/enums';
import { Audited } from '../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../shared/interfaces/decorators/roles.decorator';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../shared/application/pagination/pagination-query.dto';
import { UserService } from '../application/user.service';
import { AdminUserResponseDto } from '../application/dto/admin-user-response.dto';
import { AssignRoleDto } from '../application/dto/assign-role.dto';
import { CreateAdminUserDto } from '../application/dto/create-admin-user.dto';

/**
 * Section 5 API surface — admin/staff account management, SUPER_ADMIN only.
 */
@ApiTags('admin-users')
@ApiBearerAuth()
@Roles(UserRole.SUPER_ADMIN)
@Controller('admin/users')
export class UsersController {
  constructor(private readonly userService: UserService) {}

  @Get()
  list(
    @Query() pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<AdminUserResponseDto>> {
    return this.userService.listAdmins(pagination);
  }

  @Post()
  @Audited({ action: 'admin_user.create', entityType: 'User' })
  create(
    @Body() dto: CreateAdminUserDto,
    @Req() req: Request & { correlationId?: string },
  ): Promise<AdminUserResponseDto> {
    return this.userService.createAdminUser(dto, req.correlationId);
  }

  @Patch(':id/role')
  @Audited({ action: 'admin_user.assign_role', entityType: 'User' })
  assignRole(
    @Param('id') id: string,
    @Body() dto: AssignRoleDto,
  ): Promise<AdminUserResponseDto> {
    return this.userService.assignRole(id, dto.role);
  }
}
