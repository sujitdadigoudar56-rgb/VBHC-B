import { Injectable } from '@nestjs/common';
import type { ShareInfoModel } from '../../../../generated/prisma/models';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  IShareInfoRepository,
  UpsertShareInfoData,
} from '../domain/share-info-repository.interface';

@Injectable()
export class PrismaShareInfoRepository implements IShareInfoRepository {
  constructor(private readonly prisma: PrismaService) {}

  findCurrent(): Promise<ShareInfoModel | null> {
    return this.prisma.shareInfo.findFirst({ orderBy: { createdAt: 'asc' } });
  }

  /**
   * Singleton semantics: update the existing row if there is one, otherwise
   * create it. Done inside a transaction so two concurrent admin PUTs cannot
   * both read "no row" and each insert one — the unique bse/nse/isin columns
   * would then reject the loser, but the transaction makes the outcome
   * deterministic rather than a 500.
   */
  upsertCurrent(data: UpsertShareInfoData): Promise<ShareInfoModel> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.shareInfo.findFirst({
        orderBy: { createdAt: 'asc' },
      });
      if (existing) {
        return tx.shareInfo.update({ where: { id: existing.id }, data });
      }
      return tx.shareInfo.create({ data });
    });
  }
}
