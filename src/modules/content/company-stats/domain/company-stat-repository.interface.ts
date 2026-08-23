import type { CompanyStatModel } from '../../../../../generated/prisma/models';

export const COMPANY_STAT_REPOSITORY = Symbol('COMPANY_STAT_REPOSITORY');

export interface CreateCompanyStatData {
  label: string;
  value: string;
  icon?: string;
  displayOrder: number;
}

export interface UpdateCompanyStatData {
  label?: string;
  value?: string;
  icon?: string;
  displayOrder?: number;
}

export interface ICompanyStatRepository {
  findAllOrdered(): Promise<CompanyStatModel[]>;
  findById(id: string): Promise<CompanyStatModel | null>;
  create(data: CreateCompanyStatData): Promise<CompanyStatModel>;
  update(id: string, data: UpdateCompanyStatData): Promise<CompanyStatModel>;
  delete(id: string): Promise<void>;
  reorder(orderedIds: string[]): Promise<void>;
}
