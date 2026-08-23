import type { ShareInfoModel } from '../../../../generated/prisma/models';

export const SHARE_INFO_REPOSITORY = Symbol('SHARE_INFO_REPOSITORY');

export interface UpsertShareInfoData {
  title: string;
  bseCode?: string | null;
  nseCode?: string | null;
  isin?: string | null;
  registrarName?: string | null;
  registrarContact?: string | null;
}

/**
 * share_info holds a single row for the company (the Figma "Share Information"
 * panel is a singleton, not a list), so the repository exposes findCurrent /
 * upsertCurrent rather than the usual CRUD-by-id surface.
 */
export interface IShareInfoRepository {
  findCurrent(): Promise<ShareInfoModel | null>;
  upsertCurrent(data: UpsertShareInfoData): Promise<ShareInfoModel>;
}
