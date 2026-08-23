import type { TestimonialModel } from '../../../../../generated/prisma/models';

export const TESTIMONIAL_REPOSITORY = Symbol('TESTIMONIAL_REPOSITORY');

export interface TestimonialFilter {
  /** Plain UUID into project.projects — validated via ProjectQueryService, never joined. */
  projectId?: string;
  isNriTestimonial?: boolean;
  isFeatured?: boolean;
}

export interface CreateTestimonialData {
  projectId?: string;
  clientName: string;
  clientLocation?: string;
  quote: string;
  rating?: number;
  isNriTestimonial?: boolean;
  isFeatured?: boolean;
}

export interface UpdateTestimonialData extends Partial<CreateTestimonialData> {
  isActive?: boolean;
}

export interface ITestimonialRepository {
  findManyActive(filter: TestimonialFilter): Promise<TestimonialModel[]>;
  findById(id: string): Promise<TestimonialModel | null>;
  create(data: CreateTestimonialData): Promise<TestimonialModel>;
  update(id: string, data: UpdateTestimonialData): Promise<TestimonialModel>;
  delete(id: string): Promise<void>;
}
