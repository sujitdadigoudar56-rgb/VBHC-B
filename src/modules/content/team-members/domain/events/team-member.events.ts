import { DomainEvent } from '../../../../../shared/domain/domain-event';

export const TEAM_MEMBER_EVENTS = {
  CHANGED: 'content.team-member.changed',
} as const;

/**
 * One "changed" event rather than created/updated/deleted variants: consumers
 * of this content (today, frontend cache invalidation) care that the published
 * set moved, never which row moved or how.
 */
export interface TeamMemberChangedPayload {
  teamMemberId?: string;
}

export class TeamMemberChangedEvent extends DomainEvent<TeamMemberChangedPayload> {
  constructor(payload: TeamMemberChangedPayload = {}, correlationId?: string) {
    super(TEAM_MEMBER_EVENTS.CHANGED, payload, correlationId);
  }
}
