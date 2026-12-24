/**
 * Input guards for the calculator services. Each calculator is handed values a
 * reactive form has already validated, so a breach here is a programming error
 * rather than user error — hence throwing instead of returning a result.
 */

/** Shared because both serving-based calculators reject the same inputs. */
export const SERVINGS_MESSAGE = 'Servings must be a positive whole number.';

export function requirePositive(value: number, message: string): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(message);
  }

  return value;
}

export function requirePositiveInteger(value: number, message: string): number {
  if (!Number.isInteger(requirePositive(value, message))) {
    throw new Error(message);
  }

  return value;
}
