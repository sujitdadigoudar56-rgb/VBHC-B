import type { VirtualExperienceModel } from '../../../../generated/prisma/models';

export const VIRTUAL_EXPERIENCE_REPOSITORY = Symbol(
  'VIRTUAL_EXPERIENCE_REPOSITORY',
);

export interface VirtualExperienceFilter {
  /** Plain UUID into project.projects — resolved via ProjectQueryService, never joined. */
  projectId?: string;
  experienceType?: string;
}

export interface CreateVirtualExperienceData {
  projectId?: string;
  title: string;
  description?: string;
  experienceType?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
}

export interface UpdateVirtualExperienceData extends Partial<CreateVirtualExperienceData> {
  isActive?: boolean;
}

export interface IVirtualExperienceRepository {
  findManyActive(
    filter: VirtualExperienceFilter,
  ): Promise<VirtualExperienceModel[]>;
  findById(id: string): Promise<VirtualExperienceModel | null>;
  create(data: CreateVirtualExperienceData): Promise<VirtualExperienceModel>;
  update(
    id: string,
    data: UpdateVirtualExperienceData,
  ): Promise<VirtualExperienceModel>;
  delete(id: string): Promise<void>;
}
