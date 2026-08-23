import { Injectable } from '@nestjs/common';
import type { CompanyStatModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  CreateCompanyStatData,
  ICompanyStatRepository,
  UpdateCompanyStatData,
} from '../domain/company-stat-repository.interface';

@Injectable()
export class PrismaCompanyStatRepository implements ICompanyStatRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAllOrdered(): Promise<CompanyStatModel[]> {
    return this.prisma.companyStat.findMany({
      orderBy: { displayOrder: 'asc' },
    });
  }

  findById(id: string): Promise<CompanyStatModel | null> {
    return this.prisma.companyStat.findUnique({ where: { id } });
  }

  create(data: CreateCompanyStatData): Promise<CompanyStatModel> {
    return this.prisma.companyStat.create({ data });
  }

  update(id: string, data: UpdateCompanyStatData): Promise<CompanyStatModel> {
    return this.prisma.companyStat.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.companyStat.delete({ where: { id } });
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await this.prisma.$transaction(
      orderedIds.map((id, index) =>
        this.prisma.companyStat.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );
  }
}
