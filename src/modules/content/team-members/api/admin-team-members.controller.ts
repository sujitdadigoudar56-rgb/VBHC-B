import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import { TeamMemberService } from '../application/team-member.service';
import { CreateTeamMemberDto } from '../application/dto/create-team-member.dto';
import { ListTeamMembersQueryDto } from '../application/dto/list-team-members-query.dto';
import { ReorderTeamMembersDto } from '../application/dto/reorder-team-members.dto';
import { TeamMemberResponseDto } from '../application/dto/team-member-response.dto';
import { UpdateTeamMemberDto } from '../application/dto/update-team-member.dto';

@ApiTags('admin-team-members')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin/team-members')
export class AdminTeamMembersController {
  constructor(private readonly teamMemberService: TeamMemberService) {}

  @Get()
  list(
    @Query() query: ListTeamMembersQueryDto,
  ): Promise<TeamMemberResponseDto[]> {
    return this.teamMemberService.list(query);
  }

  @Post()
  @Audited({ action: 'team_member.create', entityType: 'TeamMember' })
  create(@Body() dto: CreateTeamMemberDto): Promise<TeamMemberResponseDto> {
    return this.teamMemberService.create(dto);
  }

  @Patch('reorder')
  @Audited({ action: 'team_member.reorder', entityType: 'TeamMember' })
  reorder(@Body() dto: ReorderTeamMembersDto): Promise<{ reordered: boolean }> {
    return this.teamMemberService
      .reorder(dto.orderedIds)
      .then(() => ({ reordered: true }));
  }

  @Patch(':id')
  @Audited({ action: 'team_member.update', entityType: 'TeamMember' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTeamMemberDto,
  ): Promise<TeamMemberResponseDto> {
    return this.teamMemberService.update(id, dto);
  }

  @Delete(':id')
  @Audited({ action: 'team_member.delete', entityType: 'TeamMember' })
  delete(@Param('id') id: string): Promise<void> {
    return this.teamMemberService.delete(id);
  }
}
