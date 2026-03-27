/**
 * Lookup for downloaded/cropped contour files in src/assets/contours/.
 * SVGs are read w/ fs at build time (only files page actually uses) and inlined, files over MAX_INLINE_SVG_BYTES are refused. Thumbnails: "<name>-thumb.svg" is used for cards when it exists. Only top-level files looked up.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const CONTOUR_DIR = join(process.cwd(), 'src', 'assets', 'contours');

/**
 * SVGs inlined into every page that uses them, full-extent export (tens of MB or more) would bloat pages. Anything over this refused
 */
export const MAX_INLINE_SVG_BYTES = 2_000_000;

/** City thumbs that drift by elevation band (lower / upper half) instead of index contours */
export const DRIFT_BAND_THUMBS: ReadonlySet<string> = new Set(['hcmc_3m-thumb.svg', 'nyc_2ft-thumb.svg']);

const base = (name: string) => (name.split(/[\\/]/).pop() ?? name).replace(/\.(svg|png)$/i, '');
const ext = (name: string) => (/\.png$/i.test(name) ? 'png' : 'svg');

/**
 * Resolve contour file. `name` may be "philadelphia", "philadelphia.svg" or path ending in it. Returns file name to use or undefined if nothing exists (caller falls back to generated).
 */
export function findContourFile(name: string | undefined, variant: 'full' | 'thumb' = 'full'): string | undefined {
  if (!name) return undefined;
  const b = base(name);
  const exts = /\.(svg|png)$/i.test(name) ? [ext(name)] : ['svg', 'png'];
  const candidates = exts.flatMap((e) => (variant === 'thumb' ? [`${b}-thumb.${e}`, `${b}.${e}`] : [`${b}.${e}`]));
  return candidates.find((c) => existsSync(join(CONTOUR_DIR, c)));
}

export function readContourSvg(file: string): string {
  const path = join(CONTOUR_DIR, file);
  const size = statSync(path).size;
  if (size > MAX_INLINE_SVG_BYTES) {
    throw new Error(
      `[contours] ${file} is ${(size / 1e6).toFixed(1)} MB, over the ${MAX_INLINE_SVG_BYTES / 1e6} MB inline limit. ` +
        'Crop it with `npm run contours` (or move it out of src/assets/contours/) instead of inlining it.',
    );
  }
  return readFileSync(path, 'utf8');
}
