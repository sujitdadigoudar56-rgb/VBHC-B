import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { TeamMemberService } from '../application/team-member.service';
import { ListTeamMembersQueryDto } from '../application/dto/list-team-members-query.dto';
import { TeamMemberResponseDto } from '../application/dto/team-member-response.dto';

@ApiTags('team-members')
@Controller('team-members')
export class TeamMembersController {
  constructor(private readonly teamMemberService: TeamMemberService) {}

  @Public()
  @Get()
  list(
    @Query() query: ListTeamMembersQueryDto,
  ): Promise<TeamMemberResponseDto[]> {
    return this.teamMemberService.list(query);
  }
}
