export const SITE_REVALIDATOR = Symbol('SITE_REVALIDATOR');

/**
 * Entity names as the *frontend* knows them. This is an integration contract,
 * not a domain model — the frontend owns the map from these names to the routes
 * that go stale, so this backend never learns a single frontend URL
 * (Section 30, domain dependency rules).
 */
export type RevalidatableEntity =
  | 'CompanyStat'
  | 'TeamMember'
  | 'PressRelease'
  | 'LatestUpdate'
  | 'Testimonial'
  | 'PropertyType'
  | 'FinancialReport'
  | 'ShareInfo'
  | 'VirtualExperience'
  | 'Project'
  | 'SiteContentBlock';

export interface ISiteRevalidator {
  /**
   * Tell the frontend that published content of this type changed. Never
   * throws: a stale page is a far smaller problem than a failed publish.
   */
  revalidate(
    entityType: RevalidatableEntity,
    options?: { slug?: string; correlationId?: string },
  ): Promise<void>;
}
