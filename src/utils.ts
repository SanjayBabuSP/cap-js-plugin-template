/**
 * Returns true for plain object records and false for arrays, `null` and
 * primitives. Used to validate untrusted configuration sections.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
