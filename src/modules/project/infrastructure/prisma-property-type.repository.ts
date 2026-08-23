import { Injectable } from '@nestjs/common';
import type { PropertyTypeModel } from '../../../../generated/prisma/models';
import { PrismaService } from '../../../shared/infrastructure/prisma/prisma.service';
import {
  CreatePropertyTypeData,
  IPropertyTypeRepository,
} from '../domain/property-type-repository.interface';

@Injectable()
export class PrismaPropertyTypeRepository implements IPropertyTypeRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<PropertyTypeModel[]> {
    return this.prisma.propertyType.findMany({ orderBy: { name: 'asc' } });
  }

  findById(id: string): Promise<PropertyTypeModel | null> {
    return this.prisma.propertyType.findUnique({ where: { id } });
  }

  create(data: CreatePropertyTypeData): Promise<PropertyTypeModel> {
    return this.prisma.propertyType.create({ data });
  }

  update(
    id: string,
    data: Partial<CreatePropertyTypeData>,
  ): Promise<PropertyTypeModel> {
    return this.prisma.propertyType.update({ where: { id }, data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.propertyType.delete({ where: { id } });
  }
}
