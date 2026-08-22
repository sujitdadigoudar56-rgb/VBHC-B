const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * A validated, normalized (lowercased/trimmed) email address. Used by Identity's
 * findOrCreateVisitorByEmail() upsert key (Section 4 of the architecture plan) —
 * normalizing here is what keeps that upsert from creating duplicate visitor
 * records for "Jane@Example.com" vs "jane@example.com".
 */
export class Email {
  private constructor(public readonly value: string) {}

  static create(value: string): Email {
    const normalized = value.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalized)) {
      throw new Error(`Invalid email: "${value}"`);
    }
    return new Email(normalized);
  }

  toString(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
