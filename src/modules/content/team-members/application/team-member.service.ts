import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Cacheable } from '../../../../shared/infrastructure/redis/cache-aside.decorator';
import { RedisService } from '../../../../shared/infrastructure/redis/redis.service';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../../shared/application/event-bus/event-publisher.interface';
import { TeamMemberChangedEvent } from '../domain/events/team-member.events';
import {
  TEAM_MEMBER_REPOSITORY,
  type ITeamMemberRepository,
  type TeamMemberFilter,
} from '../domain/team-member-repository.interface';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { TeamMemberResponseDto } from './dto/team-member-response.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';

const CACHE_PREFIX = 'team-members:list';
const CACHE_TTL_SECONDS = 120;

@Injectable()
export class TeamMemberService {
  constructor(
    @Inject(TEAM_MEMBER_REPOSITORY)
    private readonly repository: ITeamMemberRepository,
    private readonly redisService: RedisService,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: IEventPublisher,
  ) {}

  @Cacheable({ keyPrefix: CACHE_PREFIX, ttlSeconds: CACHE_TTL_SECONDS })
  async list(filter: TeamMemberFilter): Promise<TeamMemberResponseDto[]> {
    const members = await this.repository.findAllOrdered(filter);
    return members.map((member) => TeamMemberResponseDto.fromEntity(member));
  }

  async create(dto: CreateTeamMemberDto): Promise<TeamMemberResponseDto> {
    const member = await this.repository.create(dto);
    await this.onContentChanged();
    return TeamMemberResponseDto.fromEntity(member);
  }

  async update(
    id: string,
    dto: UpdateTeamMemberDto,
  ): Promise<TeamMemberResponseDto> {
    await this.assertExists(id);
    const member = await this.repository.update(id, dto);
    await this.onContentChanged();
    return TeamMemberResponseDto.fromEntity(member);
  }

  async delete(id: string): Promise<void> {
    await this.assertExists(id);
    await this.repository.delete(id);
    await this.onContentChanged();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await this.repository.reorder(orderedIds);
    await this.onContentChanged();
  }

  private async assertExists(id: string): Promise<void> {
    const existing = await this.repository.findById(id);
    if (!existing) throw new NotFoundException(`Team member ${id} not found`);
  }

  /**
   * Single seam for every mutation: drop the read cache, then announce the
   * change so leaf consumers (frontend ISR revalidation) can react. The publish
   * is fire-and-forget — a consumer being down must never fail an edit.
   */
  private async onContentChanged(): Promise<void> {
    await this.redisService.delByPrefix(CACHE_PREFIX);
    void this.eventPublisher.publish(new TeamMemberChangedEvent());
  }
}
