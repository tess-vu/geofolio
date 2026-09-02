/**
 * Crop contour datasets in src/data/spatial/ (git-ignored GeoJSON, EPSG:4326) into customizable SVGs in src/assets/contours/. Manual only, nothing runs this at dev/build time.
 * Flags and outputs in README "Real contours"
 *
 * Each dataset is reprojected to its metric CRS (src/data/contour-sources.ts). Default window is largest one of output's aspect ratio that fits inside dataset's projected bbox, centered on it. `crop` (places) / `contourCrop` (projects) adjust it (src/data/contour-crop.ts).
 * Identical jobs (same source + crop) computed once. Window that is mostly outside data writes no SVG, so site falls back to generated contours (recorded in fallbacks.json)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import mapshaper from 'mapshaper';
import { CONTOUR_SOURCES, type ContourSource, type ContourSourceId } from '../src/data/contour-sources.ts';
import { coverage, cropWindow, fitWidth, type BBox, type CropWindow } from '../src/data/contour-crop.ts';
import {
  FALLBACKS_FILE,
  OUT_DIR,
  SPATIAL_DIR,
  VARIANTS,
  crsOf,
  headerKey,
  loadJobs,
  normCrop,
  outFile,
  readFallbacks,
  readHeaderKey,
  settingsKey,
  type Fallbacks,
  type Job,
  type Variant,
} from './lib/contour-jobs.ts';
import { roundStr } from '../src/lib/round.ts';

const WORK = 'contours-src';
const TMP = join(WORK, 'tmp');
const CACHE = join(WORK, 'bbox-cache.json');
/** Fall back if less than this share of window inside dataset bbox */
const MIN_COVERAGE = 0.75;
/** Fall back if output has fewer contour levels than this */
const MIN_LEVELS = 3;
/** Clip this much beyond window so clip edges never draw */
const CLIP_PAD = 1.05;

const args = process.argv.slice(2);
const flag = (f: string) => args.includes(f);
const dryRun = flag('--dry-run');
const force = flag('--force');
const centersOnly = flag('--centers');
const preview = flag('--preview');
const only = args
  .find((a) => a.startsWith('--only='))
  ?.slice(7)
  .split(',')
  .filter(Boolean);

const ms = mapshaper as {
  runCommandsXL: (cmd: string, opts: { xl: string }) => Promise<void>;
  applyCommands: (cmd: string, input: Record<string, string>) => Promise<Record<string, string | Buffer>>;
  enableLogging: () => void;
};
ms.enableLogging();

const slash = (p: string) => p.replaceAll('\\', '/');
const q = (s: string) => `"${s}"`;
const crsArg = (s: ContourSource) => (s.proj ? q(s.proj) : crsOf(s));
const fmt = (n: number, d = 0) => n.toFixed(d);
const km = (m: number) => `${(m / 1000).toFixed(2)} km`;
const bboxArg = (b: BBox) => b.map((n) => n.toFixed(2)).join(',');
const pad = (b: BBox, k: number): BBox => {
  const cx = (b[0] + b[2]) / 2;
  const cy = (b[1] + b[3]) / 2;
  const hw = ((b[2] - b[0]) / 2) * k;
  const hh = ((b[3] - b[1]) / 2) * k;
  return [cx - hw, cy - hh, cx + hw, cy + hh];
};
const union = (a: BBox, b: BBox): BBox => [
  Math.min(a[0], b[0]),
  Math.min(a[1], b[1]),
  Math.max(a[2], b[2]),
  Math.max(a[3], b[3]),
];
const contains = (outer: BBox, inner: BBox) =>
  outer[0] <= inner[0] && outer[1] <= inner[1] && outer[2] >= inner[2] && outer[3] >= inner[3];

interface SourceInfo {
  bbox4326: BBox;
  /** In source's projected CRS */
  bbox: BBox;
  geometry: string;
  center: [number, number];
  center4326: [number, number];
}

const cache: Record<string, SourceInfo> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};

async function reproject(points: [number, number][], from: string, to: string): Promise<[number, number][]> {
  const fc = {
    type: 'FeatureCollection',
    // Non-empty property keeps mapshaper from writing bare GeometryCollection
    features: points.map((c, i) => ({
      type: 'Feature',
      properties: { i },
      geometry: { type: 'Point', coordinates: c },
    })),
  };
  // Projected input triggers "coordinates outside the lat-long range" notice (init= sets CRS)
  const { log, error } = console;
  const quiet =
    (fn: typeof console.log) =>
    (...a: unknown[]) => {
      if (!/outside the lat-long range|set a source CRS/.test(a.map(String).join(' '))) fn(...a);
    };
  console.log = quiet(log);
  console.error = quiet(error);
  let out: Record<string, string | Buffer>;
  try {
    out = await ms.applyCommands(`-i in.json -proj init=${from} -proj ${to} -o out.json`, {
      'in.json': JSON.stringify(fc),
    });
  } finally {
    console.log = log;
    console.error = error;
  }
  const json = JSON.parse(String(out['out.json'])) as { features: { geometry: { coordinates: [number, number] } }[] };
  if (json.features?.length !== points.length) throw new Error(`reprojection ${from} -> ${to} failed`);
  return json.features.map((f) => f.geometry.coordinates);
}
const toProj = (s: ContourSource, pts: [number, number][]) => reproject(pts, 'EPSG:4326', crsArg(s));
const toLonLat = (s: ContourSource, pts: [number, number][]) => reproject(pts, crsArg(s), 'EPSG:4326');

const sourcePath = (s: ContourSource) => join(SPATIAL_DIR, s.file);

async function sourceInfo(id: ContourSourceId): Promise<SourceInfo> {
  const s = CONTOUR_SOURCES[id];
  const path = sourcePath(s);
  if (!existsSync(path)) throw new Error(`${path} not found (source "${id}"); put the GeoJSON in ${SPATIAL_DIR}`);
  const st = statSync(path);
  const key = `${s.file}|${st.size}|${st.mtimeMs}|${crsOf(s)}`;
  if (cache[key]) return cache[key];
  console.log(`  reading extent of ${s.file} (${(st.size / 1e6).toFixed(0)} MB)...`);
  mkdirSync(TMP, { recursive: true });
  const a = join(TMP, `${id}-info-4326.json`);
  const b = join(TMP, `${id}-info-proj.json`);
  await ms.runCommandsXL(
    `-i ${q(slash(path))} -info save-to=${q(slash(a))} -proj ${crsArg(s)} -info save-to=${q(slash(b))}`,
    { xl: '8gb' },
  );
  const read = (f: string) => (JSON.parse(readFileSync(f, 'utf8')) as { bbox: BBox; geometry_type: string }[])[0]!;
  const i0 = read(a);
  const i1 = read(b);
  rmSync(a);
  rmSync(b);
  const center: [number, number] = [(i1.bbox[0] + i1.bbox[2]) / 2, (i1.bbox[1] + i1.bbox[3]) / 2];
  const [center4326] = await toLonLat(s, [center]);
  const extent: SourceInfo = {
    bbox4326: i0.bbox,
    bbox: i1.bbox,
    geometry: i1.geometry_type,
    center,
    center4326: center4326!,
  };
  cache[key] = extent;
  writeFileSync(CACHE, JSON.stringify(cache, null, 1));
  return extent;
}

const aspectOf = (v: Variant) => v.height / v.width;

interface Plan {
  key: string;
  source: ContourSourceId;
  jobs: Job[];
  windows: Record<Variant['name'], CropWindow>;
  center4326: [number, number];
}

async function planFor(job: Job, extent: SourceInfo): Promise<Omit<Plan, 'jobs' | 'key'>> {
  const s = CONTOUR_SOURCES[job.source];
  const c = job.crop;
  let center: [number, number] | undefined;
  if (c.lat !== undefined || c.lon !== undefined) {
    if (c.lat === undefined || c.lon === undefined) throw new Error(`${job.id}: crop needs both lat and lon`);
    [center] = await toProj(s, [[c.lon, c.lat]]);
  }
  const windows = Object.fromEntries(
    VARIANTS.map((v) => [v.name, cropWindow(extent.bbox, aspectOf(v), c, center)]),
  ) as Plan['windows'];
  const [center4326] = await toLonLat(s, [[windows.full.cx, windows.full.cy]]);
  return { source: job.source, windows, center4326: center4326! };
}

/** lon/lat box around projected box (corners + edge midpoints) for cheap pre-clip */
async function lonLatBox(s: ContourSource, b: BBox): Promise<BBox> {
  const mx = (b[0] + b[2]) / 2;
  const my = (b[1] + b[3]) / 2;
  const pts = await toLonLat(s, [
    [b[0], b[1]],
    [b[2], b[1]],
    [b[2], b[3]],
    [b[0], b[3]],
    [mx, b[1]],
    [mx, b[3]],
    [b[0], my],
    [b[2], my],
  ]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

const everyExpr = (every: number, offset = 0) => {
  const e = offset ? `(elev - ${offset})` : 'elev';
  return `Math.abs(${e} / ${every} - Math.round(${e} / ${every})) < 1e-6`;
};
const simplifyM = (win: CropWindow, v: Variant, px: number) => (win.width / v.width) * px;
/** Polygon Bands -> Lines along boundaries between different bands (lower band's elevation) */
const bandLines = (s: ContourSource, withElev: boolean) =>
  `-lines where=${q(`B != null && A.${s.field} != B.${s.field}`)}` +
  (withElev ? ` each=${q(`elev = Math.min(A.${s.field}, B.${s.field})`)}` : '');

/** One mapshaper command per plan, both variants from single read of source */
async function commandFor(plan: Plan, extent: SourceInfo, tmp: Record<Variant['name'], string>): Promise<string> {
  const s = CONTOUR_SOURCES[plan.source];
  const clipAll = pad(union(plan.windows.full.bbox, plan.windows.thumb.bbox), CLIP_PAD);
  const pre = await lonLatBox(s, pad(clipAll, 1.1));
  const parts = [
    `-i ${q(slash(sourcePath(s)))} name=src`,
    contains(pre, extent.bbox4326) ? '' : `-clip bbox=${pre.map((n) => n.toFixed(6)).join(',')}`,
    `-proj ${crsArg(s)}`,
    `-clip bbox=${bboxArg(clipAll)}`,
    extent.geometry === 'polygon' ? bandLines(s, true) : `-each ${q(`elev = ${s.elevExpr ?? s.field}`)}`,
    `-filter ${q('elev != null && isFinite(elev)')}`,
    `-filter-fields elev`,
    // Join fragments
    `-dissolve elev`,
  ];
  // Copy + clip each variant first, then simplify + export (layers share arcs, and mapshaper
  // Re-simplifies from original vertices each time)
  for (const v of VARIANTS) {
    const every = v.name === 'full' ? s.every : s.thumbEvery;
    parts.push(
      `-filter target=src ${q(every > 0 ? everyExpr(every, s.everyOffset) : 'true')} + name=${v.name}`,
      `-clip target=${v.name} bbox=${bboxArg(pad(plan.windows[v.name].bbox, CLIP_PAD))}`,
    );
  }
  for (const v of VARIANTS) {
    const win = plan.windows[v.name];
    const px = v.name === 'full' ? s.simplifyPx : s.thumbSimplifyPx;
    parts.push(
      `-simplify target=${v.name} interval=${simplifyM(win, v, px).toFixed(3)} no-repair`,
      `-o target=${v.name} ${q(slash(tmp[v.name]))} format=svg svg-bbox=${bboxArg(win.bbox)} width=${v.width} height=${v.height} margin=0 svg-data=elev`,
    );
  }
  return parts.filter(Boolean).join(' ');
}

type Pt = [number, number];

/**
 * Join lines that share endpoints (within `tol` px) into longer lines. Tiled sources (DC) come as many short pieces. Without this minLen would put gaps into continuous contours
 */
function joinLines(lines: Pt[][], tol: number): Pt[][] {
  const key = (p: Pt) => `${Math.round(p[0] / tol)},${Math.round(p[1] / tol)}`;
  const ends = new Map<string, Set<number>>();
  const add = (k: string, i: number) => (ends.get(k) ?? ends.set(k, new Set()).get(k)!).add(i);
  lines.forEach((l, i) => {
    add(key(l[0]!), i);
    add(key(l[l.length - 1]!), i);
  });
  const used = new Uint8Array(lines.length);
  const take = (k: string, self: number): number | undefined => {
    for (const j of ends.get(k) ?? []) if (j !== self && !used[j]) return j;
    return undefined;
  };
  const out: Pt[][] = [];
  for (let i = 0; i < lines.length; i++) {
    if (used[i]) continue;
    used[i] = 1;
    let cur = lines[i]!.slice();
    for (const dir of ['end', 'start'] as const) {
      for (;;) {
        const tip = dir === 'end' ? cur[cur.length - 1]! : cur[0]!;
        if (key(cur[0]!) === key(cur[cur.length - 1]!) && cur.length > 2) break; // closed ring
        const j = take(key(tip), -1);
        if (j === undefined) break;
        used[j] = 1;
        let next = lines[j]!.slice();
        if (dir === 'end') {
          if (key(next[0]!) !== key(tip)) next.reverse();
          cur = cur.concat(next.slice(1));
        } else {
          if (key(next[next.length - 1]!) !== key(tip)) next.reverse();
          cur = next.slice(0, -1).concat(cur);
        }
      }
    }
    out.push(cur);
  }
  return out;
}

/**
 * Mapshaper SVG -> One <path> per elevation (fewer elements, same look), lines shorter than
 * minLenPx dropped, coordinates rounded (whole px for 3840 crop, 0.1 px for thumbs)
 */
function postProcess(raw: string, v: Variant, minLenPx: number) {
  const byElev = new Map<string, string[]>();
  const f = v.name === 'full' ? 1 : 10;
  const r = (n: number) => roundStr(n, f);
  let pieces = 0;
  let kept = 0;
  const raws = new Map<string, Pt[][]>();
  for (const m of raw.matchAll(/<path\b[^>]*?\sd="([^"]*)"[^>]*?\sdata-elev="([^"]*)"[^>]*\/>/g)) {
    const d = m[1]!;
    const elev = m[2]!;
    for (const sub of d.split(/(?=M)/)) {
      const n = (sub.match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi) ?? []).map(Number);
      const pts: Pt[] = [];
      for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i]!, n[i + 1]!]);
      if (/Z/i.test(sub) && pts.length) pts.push(pts[0]!);
      if (pts.length < 2) continue;
      pieces++;
      (raws.get(elev) ?? raws.set(elev, []).get(elev)!).push(pts);
    }
  }
  let joined = 0;
  for (const [elev, lines] of raws) {
    for (const pts of joinLines(lines, 0.05)) {
      joined++;
      let len = 0;
      for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]);
      if (pts.length < 2 || len < minLenPx) continue;
      const out: string[] = [];
      for (const p of pts) {
        const s = `${r(p[0])} ${r(p[1])}`;
        if (out[out.length - 1] !== s) out.push(s);
      }
      if (out.length < 2) continue;
      kept++;
      (byElev.get(elev) ?? byElev.set(elev, []).get(elev)!).push(`M${out.join(' ')}`);
    }
  }
  const sorted = [...byElev.entries()].sort((a, b) => Number(a[0]) - Number(b[0]));
  const body = sorted.map(([e, ds]) => `<path d="${ds.join('')}" data-elev="${e}"/>`).join('\n');
  return { body, levels: sorted.length, pieces, joined, kept };
}

function header(job: Job, v: Variant, plan: Plan, extent: SourceInfo) {
  const s = CONTOUR_SOURCES[plan.source];
  const w = plan.windows[v.name];
  const c = normCrop(job.crop, job.source);
  const every = v.name === 'full' ? s.every : s.thumbEvery;
  const px = v.name === 'full' ? s.simplifyPx : s.thumbSimplifyPx;
  const [lon, lat] = plan.center4326;
  return [
    headerKey(settingsKey(job, v)),
    `<!-- npm run contours | ${s.file} | ${crsOf(s)} | center ${lat.toFixed(5)}, ${lon.toFixed(5)} (${fmt(w.cx)}, ${fmt(w.cy)} m)` +
      ` | window ${fmt(w.width)} x ${fmt(w.height)} m | zoom ${c.zoom}, x ${c.x}, y ${c.y}` +
      ` | every ${every ? `${every} ${s.units}${s.everyOffset ? ` (+${s.everyOffset})` : ''}` : 'contour'} | simplify ${px} px (${simplifyM(w, v, px).toFixed(2)} m) | minLen ${c.minLen} px` +
      ` | data bbox ${bboxArg(extent.bbox)} -->`,
  ].join('\n');
}

mkdirSync(WORK, { recursive: true });
const allJobs = loadJobs();
const jobs = only ? allJobs.filter((j) => only.includes(j.id)) : allJobs;
if (only)
  for (const id of only) if (!allJobs.some((j) => j.id === id)) console.warn(`! --only: no place or project "${id}"`);
const sourceIds = [
  ...new Set(centersOnly ? (Object.keys(CONTOUR_SOURCES) as ContourSourceId[]) : jobs.map((j) => j.source)),
];

const extents = new Map<ContourSourceId, SourceInfo>();
for (const id of sourceIds) {
  try {
    extents.set(id, await sourceInfo(id));
  } catch (e) {
    console.error(`! ${(e as Error).message}`);
  }
}

if (centersOnly) {
  console.log('\nDataset centers (projected bbox center) and default (zoom 1) windows:\n');
  for (const [id, extent] of extents) {
    const s = CONTOUR_SOURCES[id];
    const [lon, lat] = extent.center4326;
    const b = extent.bbox;
    console.log(`${id.padEnd(13)} ${s.file}  ${crsOf(s)}`);
    console.log(
      `  center      lat: ${lat.toFixed(4)}, lon: ${lon.toFixed(4)}   (${fmt(extent.center[0])}, ${fmt(extent.center[1])} m)`,
    );
    console.log(`  data bbox   ${km(b[2] - b[0])} x ${km(b[3] - b[1])}`);
    for (const v of VARIANTS) {
      const w = fitWidth(b, aspectOf(v));
      console.log(`  ${v.name.padEnd(5)} fit   ${km(w)} x ${km(w * aspectOf(v))}  (${v.width} x ${v.height})`);
    }
  }
  process.exit(0);
}

// Identical jobs (same source + same crop => same windows and settings) are computed once
const plans = new Map<string, Plan>();
for (const job of jobs) {
  const extent = extents.get(job.source);
  if (!extent) continue;
  const key = JSON.stringify([job.source, normCrop(job.crop, job.source)]);
  const existing = plans.get(key);
  if (existing) existing.jobs.push(job);
  else plans.set(key, { key, jobs: [job], ...(await planFor(job, extent)) });
}

if (preview) {
  const bySource = new Map<ContourSourceId, Plan[]>();
  for (const p of plans.values()) bySource.set(p.source, [...(bySource.get(p.source) ?? []), p]);
  for (const [id, ps] of bySource) {
    const s = CONTOUR_SOURCES[id];
    const extent = extents.get(id)!;
    const b = extent.bbox;
    const pw = 1600;
    const k = pw / (b[2] - b[0]);
    const ph = Math.round((b[3] - b[1]) * k);
    const out = join(WORK, `${id}-overview.svg`);
    const thin =
      extent.geometry === 'polygon'
        ? bandLines(s, false)
        : s.thumbEvery > 0
          ? `-each ${q(`elev = ${s.elevExpr ?? s.field}`)} -filter ${q(everyExpr(s.thumbEvery, s.everyOffset))}`
          : '';
    const cmd = `-i ${q(slash(sourcePath(s)))} -proj ${crsArg(s)} ${thin} -simplify interval=${(1.5 / k).toFixed(2)} no-repair -o ${q(slash(out))} format=svg svg-bbox=${bboxArg(b)} width=${pw} height=${ph} margin=0`;
    if (dryRun) {
      console.log(`mapshaper-xl 8gb ${cmd}`);
      continue;
    }
    await ms.runCommandsXL(cmd, { xl: '8gb' });
    const X = (x: number) => ((x - b[0]) * k).toFixed(1);
    const Y = (y: number) => ((b[3] - y) * k).toFixed(1);
    let marks = '<g fill="none" font-family="monospace" font-size="16">';
    for (const p of ps) {
      for (const v of VARIANTS) {
        const w = p.windows[v.name].bbox;
        const dash = v.name === 'thumb' ? ' stroke-dasharray="10 6"' : '';
        marks += `<rect x="${X(w[0])}" y="${Y(w[3])}" width="${((w[2] - w[0]) * k).toFixed(1)}" height="${((w[3] - w[1]) * k).toFixed(1)}" stroke="${v.name === 'full' ? 'blue' : 'red'}" stroke-width="3"${dash}/>`;
      }
      const w = p.windows.full.bbox;
      marks += `<text x="${(Number(X(w[0])) + 6).toFixed(1)}" y="${(Number(Y(w[3])) + 20).toFixed(1)}" fill="blue" stroke="none">${p.jobs.map((j) => j.id).join(', ')}</text>`;
    }
    marks += '</g>';
    const note = `<!-- ${s.file} in ${crsOf(s)}, full extent; blue = full (16:9) window, dashed red = thumb (16:10) window -->\n`;
    writeFileSync(
      out,
      note +
        readFileSync(out, 'utf8')
          .replace(/<\?xml[^>]*>\s*/, '')
          .replace('</svg>', `${marks}\n</svg>`),
    );
    console.log(`  ${out}  ${(statSync(out).size / 1024).toFixed(0)} KB  (${ps.length} window(s))`);
  }
  process.exit(0);
}

const fallbacks: Fallbacks = readFallbacks();
const fallbackKey = (job: Job) => VARIANTS.map((v) => settingsKey(job, v)).join('|');
const upToDate = (job: Job) => {
  const fb = fallbacks[job.id];
  if (fb && fb.key === fallbackKey(job)) return VARIANTS.every((v) => !existsSync(join(OUT_DIR, outFile(job.id, v))));
  return VARIANTS.every((v) => readHeaderKey(join(OUT_DIR, outFile(job.id, v))) === settingsKey(job, v));
};

console.log(`${jobs.length} job(s) in ${plans.size} distinct crop(s)${dryRun ? ' (dry run)' : ''}`);
let wrote = 0;
let skipped = 0;
const warnings: string[] = [];

for (const plan of plans.values()) {
  const ids = plan.jobs.map((j) => j.id);
  const extent = extents.get(plan.source)!;
  const s = CONTOUR_SOURCES[plan.source];
  console.log(`\n> ${ids.join(', ')}  (${plan.source}, ${km(plan.windows.full.width)} wide)`);
  if (!force && !dryRun && plan.jobs.every(upToDate)) {
    console.log('  up to date (use --force to redo)');
    skipped += plan.jobs.length;
    continue;
  }

  const fallback = (reason: string) => {
    console.warn(`  ! no SVG written, the site will use generated contours: ${reason}`);
    warnings.push(`${ids.join(', ')}: fallback, ${reason}`);
    if (dryRun) return;
    for (const job of plan.jobs) {
      for (const v of VARIANTS) rmSync(join(OUT_DIR, outFile(job.id, v)), { force: true });
      fallbacks[job.id] = { key: fallbackKey(job), reason };
    }
  };

  const cov = Math.min(...VARIANTS.map((v) => coverage(plan.windows[v.name].bbox, extent.bbox)));
  if (cov < MIN_COVERAGE) {
    fallback(`window is only ${(cov * 100).toFixed(0)}% inside the ${s.file} extent (minimum ${MIN_COVERAGE * 100}%)`);
    continue;
  }

  const hash = createHash('sha1').update(plan.key).digest('hex').slice(0, 10);
  const tmp = { full: join(TMP, `${hash}-full.svg`), thumb: join(TMP, `${hash}-thumb.svg`) };
  const cmd = await commandFor(plan, extent, tmp);
  if (dryRun) {
    console.log(`  mapshaper-xl 8gb ${cmd}`);
    continue;
  }
  mkdirSync(TMP, { recursive: true });
  for (const f of Object.values(tmp)) rmSync(f, { force: true });
  const t = Date.now();
  try {
    await ms.runCommandsXL(cmd, { xl: '8gb' });
  } catch (e) {
    // Failed run is error not intentional fallback, leave existing outputs alone
    const msg = (e as Error).message.split('\n').find((l) => /^Error:/.test(l)) ?? (e as Error).message.split('\n')[0];
    // Empty layer (nothing left after clip / every filter) has no "elev" field
    if (/Missing data field/.test(msg ?? '')) {
      fallback('no contours left in the window after clipping and the every filter');
      continue;
    }
    console.error(`  ! mapshaper failed: ${msg}`);
    warnings.push(`${ids.join(', ')}: mapshaper failed (${msg}); outputs not updated`);
    process.exitCode = 1;
    continue;
  }
  console.log(`  mapshaper done in ${((Date.now() - t) / 1000).toFixed(0)} s`);

  const minLen = normCrop(plan.jobs[0]!.crop, plan.source).minLen;
  const results = VARIANTS.map((v) => {
    const raw = existsSync(tmp[v.name]) ? readFileSync(tmp[v.name], 'utf8') : '';
    rmSync(tmp[v.name], { force: true });
    // minLen is in thumb px, scale it to this output's width
    return { v, ...postProcess(raw, v, (minLen * v.width) / 960) };
  });
  const thin = results.find((r) => r.levels < MIN_LEVELS);
  if (thin) {
    fallback(`${thin.v.name} crop has only ${thin.levels} contour level(s)`);
    continue;
  }
  for (const job of plan.jobs) {
    delete fallbacks[job.id];
    for (const r of results) {
      const svg =
        `${header(job, r.v, plan, extent)}\n` +
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r.v.width} ${r.v.height}" width="${r.v.width}" height="${r.v.height}">\n` +
        `<g fill="none" stroke="black" stroke-linecap="round" stroke-linejoin="round">\n${r.body}\n</g>\n</svg>\n`;
      writeFileSync(join(OUT_DIR, outFile(job.id, r.v)), svg);
      wrote++;
    }
  }
  for (const r of results) {
    const kb = statSync(join(OUT_DIR, outFile(ids[0]!, r.v))).size / 1024;
    const over =
      kb > r.v.budgetKB
        ? `  <- over ${r.v.budgetKB} KB: raise ${r.v.name === 'full' ? 'every / simplifyPx' : 'thumbEvery / thumbSimplifyPx'} for ${plan.source}, or minLen`
        : '';
    if (over) warnings.push(`${outFile(ids[0]!, r.v)}: ${kb.toFixed(0)} KB${over}`);
    console.log(
      `  ${r.v.name.padEnd(5)} ${r.v.width}x${r.v.height}  ${String(r.levels).padStart(3)} levels  ${r.pieces} pieces -> ${r.joined} lines, ${r.kept} kept  ${kb.toFixed(0)} KB${over}`,
    );
  }
  console.log(`  -> ${plan.jobs.map((j) => VARIANTS.map((v) => outFile(j.id, v)).join(' + ')).join(', ')}`);
}

if (!dryRun) {
  for (const id of Object.keys(fallbacks)) if (!allJobs.some((j) => j.id === id)) delete fallbacks[id];
  if (Object.keys(fallbacks).length) writeFileSync(FALLBACKS_FILE, `${JSON.stringify(fallbacks, null, 2)}\n`);
  else rmSync(FALLBACKS_FILE, { force: true });
}
console.log(`\n${wrote} file(s) written, ${skipped} job(s) up to date.`);
if (warnings.length) console.warn(`\nWarnings:\n${warnings.map((w) => `  ! ${w}`).join('\n')}`);
