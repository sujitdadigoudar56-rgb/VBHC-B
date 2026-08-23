import type { FinancialReportModel } from '../../../../generated/prisma/models';

export const FINANCIAL_REPORT_REPOSITORY = Symbol(
  'FINANCIAL_REPORT_REPOSITORY',
);

export interface FinancialReportFilter {
  reportType?: string;
  fiscalYear?: string;
  quarter?: string;
}

export interface CreateFinancialReportData {
  title: string;
  reportType: string;
  fileUrl?: string;
  fiscalYear?: string;
  quarter?: string;
  publishedDate?: Date;
}

export interface UpdateFinancialReportData extends Partial<CreateFinancialReportData> {
  isActive?: boolean;
}

export interface IFinancialReportRepository {
  findManyActive(
    filter: FinancialReportFilter,
  ): Promise<FinancialReportModel[]>;
  findById(id: string): Promise<FinancialReportModel | null>;
  create(data: CreateFinancialReportData): Promise<FinancialReportModel>;
  update(
    id: string,
    data: UpdateFinancialReportData,
  ): Promise<FinancialReportModel>;
  delete(id: string): Promise<void>;
}
