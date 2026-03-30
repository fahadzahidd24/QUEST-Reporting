/**
 * Format large counts and currency values with thousand separators.
 */
export function formatNumber(value: number | string | null | undefined): string {
  return Number(value ?? 0).toLocaleString();
}
