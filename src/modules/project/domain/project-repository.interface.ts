import type { ProjectStatus } from '../../../../generated/prisma/enums';
import type {
  ProjectModel,
  ProjectPropertyTypeModel,
  PropertyTypeModel,
} from '../../../../generated/prisma/models';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../shared/application/pagination/pagination-query.dto';

export const PROJECT_REPOSITORY = Symbol('PROJECT_REPOSITORY');

/** A project with its property-type links resolved — what every read path returns. */
export type ProjectWithPropertyTypes = ProjectModel & {
  propertyTypes: Array<
    ProjectPropertyTypeModel & { propertyType: PropertyTypeModel }
  >;
};

export interface ProjectFilter {
  status?: ProjectStatus;
  city?: string;
  isFeatured?: boolean;
  isNriPopular?: boolean;
  /** Filter to projects offering a given property type, by that type's slug. */
  propertyTypeSlug?: string;
}

export interface CreateProjectData {
  name: string;
  slug: string;
  location: string;
  city: string;
  description?: string;
  status: ProjectStatus;
  reraRegistrationNumber?: string;
  totalUnits?: number;
  unitsCompleted?: number;
  expectedCompletion?: Date;
  deliveryDate?: Date;
  heroImageUrl?: string;
  isFeatured?: boolean;
  isNriPopular?: boolean;
}

export interface UpdateProjectData extends Partial<CreateProjectData> {
  isPublished?: boolean;
}

export interface LinkPropertyTypeData {
  propertyTypeId: string;
  priceRange?: string;
  areaRange?: string;
  bhkConfig?: string;
}

/**
 * The ONLY read/write path into the project schema (Section 9 of the
 * architecture plan). Nothing outside this module queries projects directly —
 * that boundary is what lets a Search bounded context be added later as a pure
 * event consumer without touching this module's write path.
 */
export interface IProjectRepository {
  findManyPublished(
    filter: ProjectFilter,
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<ProjectWithPropertyTypes>>;
  findBySlug(slug: string): Promise<ProjectWithPropertyTypes | null>;
  findById(id: string): Promise<ProjectWithPropertyTypes | null>;
  existsById(id: string): Promise<boolean>;
  listPublishedSlugs(): Promise<Array<{ slug: string; updatedAt: Date }>>;
  create(data: CreateProjectData): Promise<ProjectWithPropertyTypes>;
  update(
    id: string,
    data: UpdateProjectData,
  ): Promise<ProjectWithPropertyTypes>;
  delete(id: string): Promise<void>;
  linkPropertyType(
    projectId: string,
    data: LinkPropertyTypeData,
  ): Promise<void>;
  unlinkPropertyType(projectId: string, propertyTypeId: string): Promise<void>;
}
