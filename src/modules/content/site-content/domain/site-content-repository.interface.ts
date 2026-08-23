import type { SiteContentBlockModel } from '../../../../../generated/prisma/models';

export const SITE_CONTENT_REPOSITORY = Symbol('SITE_CONTENT_REPOSITORY');

export interface CreateSiteContentBlockData {
  sectionKey: string;
  displayOrder?: number;
  title?: string;
  description?: string;
  iconUrl?: string;
  imageUrl?: string;
  linkLabel?: string;
  linkUrl?: string;
  isPublished?: boolean;
}

export type UpdateSiteContentBlockData = Partial<CreateSiteContentBlockData>;

export interface ISiteContentRepository {
  /** Published blocks for the given sections, ordered for rendering. */
  findPublishedBySections(
    sectionKeys: string[],
  ): Promise<SiteContentBlockModel[]>;
  findAllBySection(sectionKey?: string): Promise<SiteContentBlockModel[]>;
  findById(id: string): Promise<SiteContentBlockModel | null>;
  create(data: CreateSiteContentBlockData): Promise<SiteContentBlockModel>;
  update(
    id: string,
    data: UpdateSiteContentBlockData,
  ): Promise<SiteContentBlockModel>;
  delete(id: string): Promise<void>;
  reorder(orderedIds: string[]): Promise<void>;
}
