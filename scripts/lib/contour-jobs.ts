/**
 * Contour crop jobs and output settings, shared by scripts/crop-contours.ts and scripts/verify.ts.
 * No mapshaper and no source data needed, `npm run verify` works w/o src/data/spatial/
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CONTOUR_SOURCES, type ContourSource, type ContourSourceId } from '../../src/data/contour-sources.ts';
import { DEFAULT_MIN_LEN, type ContourCrop } from '../../src/data/contour-crop.ts';
import { PLACES } from '../../src/data/places.ts';

export const OUT_DIR = join('src', 'assets', 'contours');
export const SPATIAL_DIR = join('src', 'data', 'spatial');
export const PROJECT_DIR = join('src', 'content', 'projects');
/** Intentional fallbacks (crops w/ too little data) so verify can tell from missing files */
export const FALLBACKS_FILE = join(OUT_DIR, 'fallbacks.json');
/** Bump when pipeline changes invalidates outputs */
export const PIPELINE_VERSION = 3;

export interface Variant {
  name: 'full' | 'thumb';
  suffix: string;
  width: number;
  height: number;
  /** Warn above this size */
  budgetKB: number;
}
export const VARIANTS: Variant[] = [
  { name: 'full', suffix: '', width: 3840, height: 2160, budgetKB: 600 },
  { name: 'thumb', suffix: '-thumb', width: 960, height: 600, budgetKB: 300 },
];

export interface Job {
  id: string;
  kind: 'place' | 'project';
  source: ContourSourceId;
  crop: ContourCrop;
}

export const crsOf = (s: ContourSource) => s.proj ?? `EPSG:${s.epsg}`;
export const outFile = (id: string, v: Variant) => `${id}${v.suffix}.svg`;

/** Crop w/ defaults filled in fixed key order (for dedupe and staleness keys) */
export function normCrop(c: ContourCrop = {}, source?: ContourSourceId) {
  return {
    lat: c.lat ?? null,
    lon: c.lon ?? null,
    x: c.x ?? 0,
    y: c.y ?? 0,
    zoom: c.zoom ?? 1,
    minLen: c.minLen ?? (source ? CONTOUR_SOURCES[source].minLenPx : undefined) ?? DEFAULT_MIN_LEN,
  };
}

/** Everything that determines output file recorded in header, mismatch means stale */
export function settingsKey(job: Job, v: Variant): string {
  const s = CONTOUR_SOURCES[job.source];
  return JSON.stringify({
    v: PIPELINE_VERSION,
    file: s.file,
    crs: crsOf(s),
    elev: s.elevExpr ?? s.field,
    variant: v.name,
    size: [v.width, v.height],
    every: v.name === 'full' ? s.every : s.thumbEvery,
    everyOffset: s.everyOffset ?? 0,
    simplifyPx: v.name === 'full' ? s.simplifyPx : s.thumbSimplifyPx,
    crop: normCrop(job.crop, job.source),
  });
}

export const KEY_PREFIX = '<!-- contours ';
export const headerKey = (key: string) => `${KEY_PREFIX}${key} -->`;
/** Settings key recorded in output file's first line if any */
export function readHeaderKey(file: string): string | undefined {
  if (!existsSync(file)) return undefined;
  const line = readFileSync(file, 'utf8').split('\n', 1)[0] ?? '';
  return line.startsWith(KEY_PREFIX) && line.endsWith(' -->') ? line.slice(KEY_PREFIX.length, -4) : undefined;
}

export type Fallbacks = Record<string, { key: string; reason: string }>;
export function readFallbacks(): Fallbacks {
  return existsSync(FALLBACKS_FILE) ? (JSON.parse(readFileSync(FALLBACKS_FILE, 'utf8')) as Fallbacks) : {};
}

// Frontmatter, only 2 fields need, no YAML dependency

const scalar = (v: string): string =>
  v
    .replace(/\s+#.*$/, '')
    .trim()
    .replace(/^["']|["']$/g, '');
const CROP_KEYS = ['lat', 'lon', 'x', 'y', 'zoom', 'minLen'];

/** `contourCrop: { zoom: 2, x: 0.1 }` or indented block below `contourCrop:`. */
function parseCrop(fm: string, file: string): ContourCrop | undefined {
  const lines = fm.split(/\r?\n/);
  const i = lines.findIndex((l) => /^contourCrop:/.test(l));
  if (i < 0) return undefined;
  const pairs: [string, string][] = [];
  const inline = scalar(lines[i]!.slice('contourCrop:'.length));
  if (inline.startsWith('{')) {
    for (const part of inline.replace(/^\{|\}$/g, '').split(',')) {
      const m = part.match(/^\s*(\w+)\s*:\s*(.+?)\s*$/);
      if (m) pairs.push([m[1]!, m[2]!]);
    }
  } else {
    for (const l of lines.slice(i + 1)) {
      if (/^\s*#/.test(l)) continue;
      const m = l.match(/^\s+(\w+)\s*:\s*(.+?)\s*$/);
      if (!m) break;
      pairs.push([m[1]!, scalar(m[2]!)]);
    }
  }
  const crop: Record<string, number> = {};
  for (const [k, v] of pairs) {
    const n = Number(v);
    if (!CROP_KEYS.includes(k) || !Number.isFinite(n)) {
      console.warn(`! ${file}: ignoring contourCrop.${k}: ${v}`);
      continue;
    }
    crop[k] = n;
  }
  return crop as ContourCrop;
}

/** Every place plus every project w/ `contourSource:` (warns unknown sources) */
export function loadJobs(): Job[] {
  const jobs: Job[] = PLACES.map((p) => ({ id: p.id, kind: 'place', source: p.source, crop: p.crop ?? {} }));
  for (const f of readdirSync(PROJECT_DIR).filter((f) => f.endsWith('.md'))) {
    const fm = readFileSync(join(PROJECT_DIR, f), 'utf8').split(/^---\s*$/m)[1] ?? '';
    const line = fm.match(/^contourSource:(.*)$/m);
    if (!line) continue;
    const source = scalar(line[1]!);
    if (!(source in CONTOUR_SOURCES)) {
      console.warn(`! ${f}: unknown contourSource "${source}" (known: ${Object.keys(CONTOUR_SOURCES).join(', ')})`);
      continue;
    }
    jobs.push({
      id: f.replace(/\.md$/, ''),
      kind: 'project',
      source: source as ContourSourceId,
      crop: parseCrop(fm, f) ?? {},
    });
  }
  return jobs;
}
