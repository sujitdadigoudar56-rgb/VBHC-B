import type { TeamMemberModel } from '../../../../../generated/prisma/models';

export const TEAM_MEMBER_REPOSITORY = Symbol('TEAM_MEMBER_REPOSITORY');

export interface TeamMemberFilter {
  isFounder?: boolean;
  isBoardMember?: boolean;
  /** Only members with a non-null quote — the About Us "Leadership Perspectives" carousel. */
  hasQuote?: boolean;
}

export interface CreateTeamMemberData {
  fullName: string;
  designation: string;
  roleType?: string;
  bio?: string;
  photoUrl?: string;
  quote?: string;
  isFounder?: boolean;
  isBoardMember?: boolean;
  displayOrder: number;
}

export interface UpdateTeamMemberData {
  fullName?: string;
  designation?: string;
  roleType?: string;
  bio?: string;
  photoUrl?: string;
  quote?: string;
  isFounder?: boolean;
  isBoardMember?: boolean;
  displayOrder?: number;
  isActive?: boolean;
}

export interface ITeamMemberRepository {
  findAllOrdered(filter: TeamMemberFilter): Promise<TeamMemberModel[]>;
  findById(id: string): Promise<TeamMemberModel | null>;
  create(data: CreateTeamMemberData): Promise<TeamMemberModel>;
  update(id: string, data: UpdateTeamMemberData): Promise<TeamMemberModel>;
  delete(id: string): Promise<void>;
  reorder(orderedIds: string[]): Promise<void>;
}
