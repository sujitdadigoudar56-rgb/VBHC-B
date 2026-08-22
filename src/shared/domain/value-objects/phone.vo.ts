// Deliberately lenient: the ERD stores phone_number and country_code as separate free-text
// columns (Section 4), and the public site targets India + NRI visitors across many
// countries, so this only rejects obviously-invalid input rather than enforcing E.164.
const PHONE_PATTERN = /^[0-9+()\-\s]{6,20}$/;

export class Phone {
  private constructor(
    public readonly number: string,
    public readonly countryCode?: string,
  ) {}

  static create(number: string, countryCode?: string): Phone {
    const normalizedNumber = number.trim();
    if (!PHONE_PATTERN.test(normalizedNumber)) {
      throw new Error(`Invalid phone number: "${number}"`);
    }
    const normalizedCountryCode = countryCode?.trim() || undefined;
    return new Phone(normalizedNumber, normalizedCountryCode);
  }

  toString(): string {
    return this.countryCode
      ? `${this.countryCode} ${this.number}`
      : this.number;
  }

  equals(other: Phone): boolean {
    return (
      this.number === other.number && this.countryCode === other.countryCode
    );
  }
}
