import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../../generated/prisma/client';
import type { TeamMemberModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  CreateTeamMemberData,
  ITeamMemberRepository,
  TeamMemberFilter,
  UpdateTeamMemberData,
} from '../domain/team-member-repository.interface';

@Injectable()
export class PrismaTeamMemberRepository implements ITeamMemberRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAllOrdered(filter: TeamMemberFilter): Promise<TeamMemberModel[]> {
    const where: Prisma.TeamMemberWhereInput = { isActive: true };
    if (filter.isFounder !== undefined) where.isFounder = filter.isFounder;
    if (filter.isBoardMember !== undefined)
      where.isBoardMember = filter.isBoardMember;
    if (filter.hasQuote) where.quote = { not: null };

    return this.prisma.teamMember.findMany({
      where,
      orderBy: { displayOrder: 'asc' },
    });
  }

  findById(id: string): Promise<TeamMemberModel | null> {
    return this.prisma.teamMember.findUnique({ where: { id } });
  }

  create(data: CreateTeamMemberData): Promise<TeamMemberModel> {
    return this.prisma.teamMember.create({ data });
  }

  update(id: string, data: UpdateTeamMemberData): Promise<TeamMemberModel> {
    return this.prisma.teamMember.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.teamMember.delete({ where: { id } });
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await this.prisma.$transaction(
      orderedIds.map((id, index) =>
        this.prisma.teamMember.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );
  }
}
