const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Unicode combining diacritical marks block left behind by NFKD normalization (e.g. accented "e").
const DIACRITIC_PATTERN = /[\u0300-\u036f]/g;

/**
 * A URL-safe slug, used for every SEO-facing route (Section 3/19 of the architecture
 * plan): /projects/[slug], /press-releases/[slug]?, etc.
 */
export class Slug {
  private constructor(public readonly value: string) {}

  static create(value: string): Slug {
    const normalized = Slug.slugify(value);
    if (!SLUG_PATTERN.test(normalized)) {
      throw new Error(`Invalid slug: "${value}"`);
    }
    return new Slug(normalized);
  }

  static slugify(input: string): string {
    return input
      .normalize('NFKD')
      .replace(DIACRITIC_PATTERN, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  toString(): string {
    return this.value;
  }

  equals(other: Slug): boolean {
    return this.value === other.value;
  }
}
