/**
 * Small, dependency-free color utility.
 * - hex <-> sRGB <-> OKLab <-> OKLCH (Bjorn Ottosson's matrices)
 * - sRGB gamut clamp by chroma reduction (approximates what browsers do)
 * - WCAG 2.x relative luminance + contrast ratio
 * - OKLCH mixing that matches CSS `color-mix(in oklch, a, b p%)` (shorter hue arc)
 *
 * Runs in Node (build time, scripts) and in browser (/style dev panel).
 */

export type RGB = readonly [number, number, number]; // Gamma-encoded sRGB, 0..1
export interface Oklch {
  l: number; // 0..1
  c: number; // >= 0
  h: number; // degrees 0..360
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function hexToRgb(hex: string): RGB {
  const m = hex.trim().replace(/^#/, '');
  const full =
    m.length === 3
      ? m
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : m;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`Invalid hex color: ${hex}`);
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function rgbToHex(rgb: RGB): string {
  return (
    '#' +
    rgb
      .map((v) =>
        Math.round(clamp01(v) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
      .toUpperCase()
  );
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.sign(v) * Math.abs(v) ** (1 / 2.4) - 0.055);

export function rgbToOklch(rgb: RGB): Oklch {
  const [r, g, b] = rgb.map(toLinear) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(A, B);
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c, h };
}

/** Unclamped conversion, may return values outside 0..1 for out-of-gamut colors. */
export function oklchToRgbRaw(o: Oklch): RGB {
  const hr = (o.h * Math.PI) / 180;
  const A = o.c * Math.cos(hr);
  const B = o.c * Math.sin(hr);
  const l = (o.l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (o.l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (o.l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    toGamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toGamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toGamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export function inGamut(rgb: RGB, eps = 1e-4): boolean {
  return rgb.every((v) => v >= -eps && v <= 1 + eps);
}

/** Reduce chroma (keeping L and h) until color fits sRGB */
export function clampChroma(o: Oklch): Oklch {
  const l = clamp01(o.l);
  if (inGamut(oklchToRgbRaw({ ...o, l }))) return { ...o, l };
  let lo = 0;
  let hi = o.c;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklchToRgbRaw({ l, c: mid, h: o.h }))) lo = mid;
    else hi = mid;
  }
  return { l, c: lo, h: o.h };
}

/** sRGB value of OKLCH color after gamut clamping */
export function oklchToRgb(o: Oklch): RGB {
  const [r, g, b] = oklchToRgbRaw(clampChroma(o));
  return [clamp01(r), clamp01(g), clamp01(b)];
}

export function relativeLuminance(rgb: RGB): number {
  const [r, g, b] = rgb.map((v) => toLinear(clamp01(v))) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

/** Matches CSS `color-mix(in oklch, a, b calc(t * 100%))` (shorter hue interpolation). */
export function mixOklch(a: Oklch, b: Oklch, t: number): Oklch {
  let dh = b.h - a.h;
  if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  let h = a.h + dh * t;
  h = ((h % 360) + 360) % 360;
  return { l: a.l + (b.l - a.l) * t, c: a.c + (b.c - a.c) * t, h };
}

const r4 = (v: number) => Math.round(v * 10000) / 10000;
const r2 = (v: number) => Math.round(v * 100) / 100;

export function formatOklch(o: Oklch): string {
  return `oklch(${r4(o.l)} ${r4(o.c)} ${r2(o.h)})`;
}

export function hexToOklch(hex: string): Oklch {
  return rgbToOklch(hexToRgb(hex));
}

export const AA_TEXT = 4.5;
export const AA_NON_TEXT = 3;
