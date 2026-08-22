/**
 * Minimal identity contract shared by domain entities. Kept intentionally small —
 * this is not an ORM base class; Prisma models remain the persistence shape, and
 * each module maps between its Prisma model and its own domain type where the
 * distinction actually earns its keep (e.g. Project, whose write path other
 * bounded contexts depend on through events).
 */
export abstract class BaseEntity {
  protected constructor(public readonly id: string) {}

  equals(other: BaseEntity | undefined | null): boolean {
    if (!other) return false;
    return this.id === other.id;
  }
}
