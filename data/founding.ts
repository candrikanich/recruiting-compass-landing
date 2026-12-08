// Founding sign-up closes at the end of January 31, 2027, Eastern Time. Feb 1
// is outside daylight saving, so midnight ET is a fixed UTC-5 offset.
export const FOUNDING_CLOSES_AT = Date.parse("2027-02-01T00:00:00-05:00");

export function isFoundingOpen(now: number = Date.now()): boolean {
  return now < FOUNDING_CLOSES_AT;
}
