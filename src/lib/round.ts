/** Round to 1/scale, as string w/o "-0" (for SVG path data) */
export function roundStr(n: number, scale: number): string {
  const r = Math.round(n * scale) / scale;
  return Object.is(r, -0) ? '0' : String(r);
}
