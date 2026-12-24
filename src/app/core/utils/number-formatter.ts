/** Formats to a fixed number of decimals, treating null/undefined/NaN as zero. */
export function formatDecimal(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return (0).toFixed(decimals);
  }

  const factor = 10 ** decimals;
  return (Math.round((value + Number.EPSILON) * factor) / factor).toFixed(decimals);
}
