import type { LatestUpdateModel } from '../../../../../generated/prisma/models';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';

export const LATEST_UPDATE_REPOSITORY = Symbol('LATEST_UPDATE_REPOSITORY');

export interface LatestUpdateFilter {
  category?: string;
}

export interface CreateLatestUpdateData {
  title: string;
  slug: string;
  content: string;
  imageUrl?: string;
  category?: string;
  publishedDate?: Date;
}

export interface UpdateLatestUpdateData extends Partial<CreateLatestUpdateData> {
  isActive?: boolean;
}

export interface ILatestUpdateRepository {
  findManyPublished(
    filter: LatestUpdateFilter,
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<LatestUpdateModel>>;
  findBySlug(slug: string): Promise<LatestUpdateModel | null>;
  findById(id: string): Promise<LatestUpdateModel | null>;
  create(data: CreateLatestUpdateData): Promise<LatestUpdateModel>;
  update(id: string, data: UpdateLatestUpdateData): Promise<LatestUpdateModel>;
  delete(id: string): Promise<void>;
}
