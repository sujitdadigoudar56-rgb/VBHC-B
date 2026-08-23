import type { PressReleaseModel } from '../../../../../generated/prisma/models';
import { PaginatedResult } from '../../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../../shared/application/pagination/pagination-query.dto';

export const PRESS_RELEASE_REPOSITORY = Symbol('PRESS_RELEASE_REPOSITORY');

export interface PressReleaseFilter {
  category?: string;
  isFeatured?: boolean;
}

export interface CreatePressReleaseData {
  title: string;
  slug: string;
  content: string;
  imageUrl?: string;
  category?: string;
  publishedDate?: Date;
  isFeatured?: boolean;
}

export interface UpdatePressReleaseData extends Partial<CreatePressReleaseData> {
  isActive?: boolean;
}

export interface IPressReleaseRepository {
  findManyPublished(
    filter: PressReleaseFilter,
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<PressReleaseModel>>;
  findBySlug(slug: string): Promise<PressReleaseModel | null>;
  findById(id: string): Promise<PressReleaseModel | null>;
  create(data: CreatePressReleaseData): Promise<PressReleaseModel>;
  update(id: string, data: UpdatePressReleaseData): Promise<PressReleaseModel>;
  delete(id: string): Promise<void>;
}
