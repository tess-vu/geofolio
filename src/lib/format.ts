/** Fixed-width coordinate strings for tabular mono display: "38.9072° N", "077.0369° W" */
export function formatLat(lat: number, digits = 4): string {
  const hemi = lat >= 0 ? 'N' : 'S';
  return `${Math.abs(lat)
    .toFixed(digits)
    .padStart(digits + 3, '0')}° ${hemi}`;
}

export function formatLon(lon: number, digits = 4): string {
  const hemi = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lon)
    .toFixed(digits)
    .padStart(digits + 4, '0')}° ${hemi}`;
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-12" -> "Dec 2025" */
export function formatMonth(ym: string): string {
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1] ?? ''} ${y}`.trim();
}
