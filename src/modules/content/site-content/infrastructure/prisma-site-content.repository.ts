import { Injectable } from '@nestjs/common';
import type { SiteContentBlockModel } from '../../../../../generated/prisma/models';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import {
  CreateSiteContentBlockData,
  ISiteContentRepository,
  UpdateSiteContentBlockData,
} from '../domain/site-content-repository.interface';

const RENDER_ORDER = [
  { sectionKey: 'asc' as const },
  { displayOrder: 'asc' as const },
  { createdAt: 'asc' as const },
];

@Injectable()
export class PrismaSiteContentRepository implements ISiteContentRepository {
  constructor(private readonly prisma: PrismaService) {}

  findPublishedBySections(
    sectionKeys: string[],
  ): Promise<SiteContentBlockModel[]> {
    return this.prisma.siteContentBlock.findMany({
      where: { isPublished: true, sectionKey: { in: sectionKeys } },
      orderBy: RENDER_ORDER,
    });
  }

  findAllBySection(sectionKey?: string): Promise<SiteContentBlockModel[]> {
    return this.prisma.siteContentBlock.findMany({
      where: sectionKey ? { sectionKey } : undefined,
      orderBy: RENDER_ORDER,
    });
  }

  findById(id: string): Promise<SiteContentBlockModel | null> {
    return this.prisma.siteContentBlock.findUnique({ where: { id } });
  }

  create(data: CreateSiteContentBlockData): Promise<SiteContentBlockModel> {
    return this.prisma.siteContentBlock.create({ data });
  }

  update(
    id: string,
    data: UpdateSiteContentBlockData,
  ): Promise<SiteContentBlockModel> {
    return this.prisma.siteContentBlock.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.siteContentBlock.delete({ where: { id } });
  }

  /** Order is the caller's array order; applied in one transaction. */
  async reorder(orderedIds: string[]): Promise<void> {
    await this.prisma.$transaction(
      orderedIds.map((id, index) =>
        this.prisma.siteContentBlock.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );
  }
}
