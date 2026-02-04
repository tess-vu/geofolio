/**
 * Palette definitions. Every color on site flows from here into CSS custom properties, emitted once at build time as /palettes.css (src/pages/palettes.css.ts).
 *
 * Runtime switching = changing attributes on <html>:
 *   data-palette="<id>"  data-theme="daylight|uv"  data-flip="true|false"
 * plus continuous `--tint` custom property (0 = palette color, 1 = near-neutral).
 */
import {
  AA_NON_TEXT,
  AA_TEXT,
  clampChroma,
  contrastRatio,
  formatOklch,
  hexToOklch,
  hexToRgb,
  mixOklch,
  oklchToRgb,
  relativeLuminance,
  type Oklch,
} from '../lib/color.ts';

export const PALETTES = [
  { id: 'red-yellow', no: '01', colors: ['#C73323', '#F5DA60'], note: '3.84 large text only' },
  { id: 'sky-indigo', no: '02', colors: ['#A0CEEE', '#42228B'], note: '6.85 AA' },
  { id: 'plum-cream', no: '03', colors: ['#7A2476', '#F6DE96'], note: '6.75 AA' },
  {
    id: 'cobalt-quad',
    no: '04',
    colors: ['#2D45A6', '#C73323', '#F3D260', '#D7A03A'],
    note: 'blue/yellow 5.65 AA; red/yellow 3.62; blue/red 1.56',
  },
  { id: 'sun-teal', no: '05', colors: ['#F3D260', '#539B8F'], note: '2.20 decorative only' },
  { id: 'blush-cobalt', no: '06', colors: ['#EDADAE', '#2D45A6'], note: '4.45 just under AA' },
  { id: 'seafoam-red', no: '07', colors: ['#77BCB8', '#C73323'], note: '2.46 decorative only' },
  { id: 'mist-plum', no: '08', colors: ['#AED6D2', '#7A2476'], note: '5.70 AA' },
  { id: 'lime-indigo', no: '09', colors: ['#ADDA8F', '#42228B'], note: '7.20 AA' },
  { id: 'sand-charcoal', no: '10', colors: ['#D8D7B1', '#232323'], note: '10.68 AA' },
  { id: 'pink-vermilion', no: '11', colors: ['#F2AEE7', '#D8342C'], note: '2.69 decorative only' },
  { id: 'mint-navy', no: '12', colors: ['#96D9A6', '#2C3968'], note: '6.75 AA' },
  { id: 'olive-forest', no: '13', colors: ['#96A61B', '#1E4C20'], note: '3.68 large text only' },
  { id: 'amber-cocoa', no: '14', colors: ['#F2BC1B', '#392528'], note: '8.16 AA' },
  { id: 'orange-umber', no: '15', colors: ['#F2541B', '#5D2D1A'], note: '3.27 large text only' },
] as const;

export type Palette = (typeof PALETTES)[number];
export type PaletteId = Palette['id'];
export type ThemeId = 'daylight' | 'uv';

export const THEMES: readonly ThemeId[] = ['daylight', 'uv'];
export const PALETTE_IDS: readonly PaletteId[] = PALETTES.map((p) => p.id);

/** Default palette, flip and tint, blue/red/yellow, half-tinted paper */
export const DEFAULTS = {
  palette: 'cobalt-quad' as PaletteId,
  flip: false,
  tint: 0.5,
} as const;

/** --tint is continuous at runtime so text contrast is checked at these samples */
export const TINT_SAMPLES = [0, 0.25, 0.5, 0.75, 1] as const;

interface Sorted {
  light: string;
  dark: string;
  /** Quad only, two middle colors, in order given */
  accentA?: string;
  accentB?: string;
}

function sortPalette(p: Palette): Sorted {
  const byLum = [...p.colors].sort((a, b) => relativeLuminance(hexToRgb(b)) - relativeLuminance(hexToRgb(a)));
  const light = byLum[0]!;
  const dark = byLum[byLum.length - 1]!;
  if (p.colors.length === 2) return { light, dark };
  const rest = p.colors.filter((c) => c !== light && c !== dark);
  return { light, dark, accentA: rest[0], accentB: rest[1] };
}

const isAchromatic = (o: Oklch) => o.c < 0.02;

/** Neon version of palette color for UV contour lines. Deliberately may exceed sRGB (P3 screens show) */
function neon(o: Oklch, l: number): Oklch {
  return { l: Math.max(o.l, l), c: isAchromatic(o) ? 0.025 : Math.max(o.c * 1.35, 0.17), h: o.h };
}

function minContrastOverTint(text: Oklch, paperPure: Oklch, paperNeutral: Oklch) {
  let min = Infinity;
  const tRgb = oklchToRgb(text);
  for (const t of TINT_SAMPLES) {
    min = Math.min(min, contrastRatio(tRgb, oklchToRgb(mixOklch(paperPure, paperNeutral, t))));
  }
  return { min };
}

export type InkSource = 'palette' | 'fallback' | 'fallback-pure';

export interface RoleSet {
  vars: Record<string, string>;
  report: {
    inkSource: InkSource;
    inkMin: number;
    accentTextMin: number;
    accentTextIsAccent: boolean;
    focusMin: number;
  };
}

/**
 * Derive role values for one palette x theme x flip.
 * All text roles (--ink, --accent-text) are guaranteed >= 4.5:1 against --paper at every tint sample;
 * --focus is guaranteed >= 3:1.
 */
export function deriveRoles(p: Palette, theme: ThemeId, flip: boolean): RoleSet {
  const s = sortPalette(p);
  const light = hexToOklch(s.light);
  const dark = hexToOklch(s.dark);
  const isQuad = p.colors.length === 4;

  // Which palette color supplies paper hue which supplies ink
  const paperSrc = flip ? dark : light;
  const inkSrc = flip ? light : dark;
  const paperHex = flip ? s.dark : s.light;
  const inkHex = flip ? s.light : s.dark;

  let paperPure: Oklch;
  let paperNeutral: Oklch;
  let inkCandidate: Oklch;
  let accent: Oklch;
  let accent2: Oklch;
  let lineLo: Oklch;
  let lineHi: Oklch;

  if (theme === 'daylight') {
    paperPure = paperSrc;
    const paperIsLight = paperSrc.l >= 0.6;
    paperNeutral = { l: paperIsLight ? 0.975 : 0.2, c: 0.01, h: paperSrc.h };
    inkCandidate = inkSrc;
    if (isQuad) {
      accent = hexToOklch(s.accentA!);
      accent2 = hexToOklch(s.accentB!);
      lineLo = inkSrc;
      lineHi = flip ? accent2 : accent;
    } else {
      accent = inkSrc;
      accent2 = mixOklch(inkSrc, paperSrc, 0.5);
      lineLo = inkSrc;
      lineHi = mixOklch(inkSrc, paperSrc, 0.45);
    }
  } else {
    // UV: paper = source hue pushed deep, text = other color lifted pale, lines = neon
    const otherHue = flip ? dark.h : light.h;
    const hue = isAchromatic(paperSrc) ? otherHue : paperSrc.h;
    const chroma = isAchromatic(paperSrc) ? 0.012 : Math.min(Math.max(paperSrc.c * 0.6, 0.03), 0.12);
    paperPure = clampChroma({ l: 0.2, c: chroma, h: hue });
    paperNeutral = { l: 0.16, c: 0.01, h: hue };
    inkCandidate = clampChroma({ l: Math.max(inkSrc.l, 0.93), c: Math.min(inkSrc.c, 0.07), h: inkSrc.h });
    const lo = flip ? light : dark;
    const hi = flip ? dark : light;
    lineLo = neon(lo, 0.72);
    lineHi = neon(hi, 0.86);
    if (isQuad) {
      accent = neon(hexToOklch(s.accentA!), 0.7);
      accent2 = neon(hexToOklch(s.accentB!), 0.8);
    } else {
      accent = lineHi;
      accent2 = lineLo;
    }
  }

  // Text: Palette color if passes everywhere
  let ink = inkCandidate;
  let inkSource: InkSource = 'palette';
  let inkCheck = minContrastOverTint(ink, paperPure, paperNeutral);
  if (inkCheck.min < AA_TEXT) {
    const nearBlack: Oklch = { l: 0.2, c: 0.012, h: inkCandidate.h };
    const nearWhite: Oklch = { l: 0.975, c: 0.008, h: inkCandidate.h };
    const b = minContrastOverTint(nearBlack, paperPure, paperNeutral);
    const w = minContrastOverTint(nearWhite, paperPure, paperNeutral);
    if (Math.max(b.min, w.min) >= AA_TEXT) {
      [ink, inkCheck] = b.min >= w.min ? [nearBlack, b] : [nearWhite, w];
      inkSource = 'fallback';
    } else {
      const black: Oklch = { l: 0, c: 0, h: 0 };
      const white: Oklch = { l: 1, c: 0, h: 0 };
      const bb = minContrastOverTint(black, paperPure, paperNeutral);
      const ww = minContrastOverTint(white, paperPure, paperNeutral);
      [ink, inkCheck] = bb.min >= ww.min ? [black, bb] : [white, ww];
      inkSource = 'fallback-pure';
    }
  }

  const accentCheck = minContrastOverTint(accent, paperPure, paperNeutral);
  const accentTextIsAccent = accentCheck.min >= AA_TEXT;
  const accentText = accentTextIsAccent ? accent : ink;

  const focusCandidates = [accent, lineLo, lineHi, ink];
  let focus = ink;
  let focusMin = inkCheck.min;
  for (const f of focusCandidates) {
    const c = minContrastOverTint(f, paperPure, paperNeutral);
    if (c.min >= AA_NON_TEXT) {
      focus = f;
      focusMin = c.min;
      break;
    }
  }

  const fmt = (o: Oklch, hex?: string) => hex ?? formatOklch(o);
  const vars: Record<string, string> = {
    '--paper-pure': theme === 'daylight' ? fmt(paperPure, paperHex) : fmt(paperPure),
    '--paper-neutral': fmt(paperNeutral),
    '--ink': inkSource === 'palette' && theme === 'daylight' ? fmt(ink, inkHex) : fmt(ink),
    '--accent': fmt(accent),
    '--accent-2': fmt(accent2),
    '--accent-text': fmt(accentText),
    '--line-lo': fmt(lineLo),
    '--line-hi': fmt(lineHi),
    '--focus': fmt(focus),
  };

  return {
    vars,
    report: {
      inkSource,
      inkMin: inkCheck.min,
      accentTextMin: accentTextIsAccent ? accentCheck.min : inkCheck.min,
      accentTextIsAccent,
      focusMin,
    },
  };
}

function block(selector: string, vars: Record<string, string>): string {
  const body = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join('\n');
  return `${selector} {\n${body}\n}`;
}

function selectorFor(id: PaletteId, theme: ThemeId, flip: boolean): string {
  // Missing data-theme / data-flip (no JS) falls back to daylight, unflipped
  const t = theme === 'uv' ? '[data-theme="uv"]' : ':not([data-theme="uv"])';
  const f = flip ? '[data-flip="true"]' : ':not([data-flip="true"])';
  return `:root[data-palette="${id}"]${t}${f}`;
}

/** Complete palette stylesheet (palettes x 2 themes x 2 flips blocks) */
export function buildPaletteCss(): string {
  const out: string[] = ['/* Generated from src/styles/palettes.ts. Do not edit by hand. */'];
  for (const p of PALETTES) {
    for (const theme of THEMES) {
      for (const flip of [false, true]) {
        out.push(block(selectorFor(p.id, theme, flip), deriveRoles(p, theme, flip).vars));
      }
    }
  }
  // No-JS visitors who prefer dark get UV for default palette
  const def = PALETTES.find((p) => p.id === DEFAULTS.palette)!;
  out.push(
    `@media (prefers-color-scheme: dark) {\n${block(
      `:root[data-palette="${def.id}"]:not([data-theme]):not([data-flip="true"])`,
      deriveRoles(def, 'uv', false).vars,
    )}\n}`,
  );
  return out.join('\n');
}

export interface ContrastRow {
  palette: Palette;
  cells: { theme: ThemeId; flip: boolean; report: RoleSet['report'] }[];
}

/** Build-time contrast table for /style */
export function contrastTable(): ContrastRow[] {
  return PALETTES.map((palette) => ({
    palette,
    cells: THEMES.flatMap((theme) =>
      [false, true].map((flip) => ({ theme, flip, report: deriveRoles(palette, theme, flip).report })),
    ),
  }));
}
