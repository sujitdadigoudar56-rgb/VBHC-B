import type { PropertyTypeModel } from '../../../../generated/prisma/models';

export const PROPERTY_TYPE_REPOSITORY = Symbol('PROPERTY_TYPE_REPOSITORY');

export interface CreatePropertyTypeData {
  name: string;
  slug: string;
  description?: string;
}

export interface IPropertyTypeRepository {
  findAll(): Promise<PropertyTypeModel[]>;
  findById(id: string): Promise<PropertyTypeModel | null>;
  create(data: CreatePropertyTypeData): Promise<PropertyTypeModel>;
  update(
    id: string,
    data: Partial<CreatePropertyTypeData>,
  ): Promise<PropertyTypeModel>;
  delete(id: string): Promise<void>;
}
