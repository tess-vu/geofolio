/**
 * Custom offline checks. Run: npm run verify (Node >= 22.18 strips TS types)
 *  1. Every palette x theme x flip: --ink and --accent-text >= 4.5:1, --focus >= 3:1, across tint range
 *  2. Contours deterministic and print reference hashes
 *  3. Every label is NFC-normalized and non-empty
 *  4. Every file in src/assets/contours/ prepares cleanly (SVG, under inline size limit) or exists (PNG)
 *  5. Every place and every project w/ `contourSource:` has <id>.svg + <id>-thumb.svg (or recorded, intentional fallback), made w/ current settings, within size budgets, w/ data-elev on every shape
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { contrastTable } from '../src/styles/palettes.ts';
import { generateContours } from '../src/lib/contours.ts';
import { SHAPE_ELEMENT, prepareContourSvg, splitContourLayers, type PreparedSvg } from '../src/lib/svg.ts';
import { DRIFT_BAND_THUMBS, MAX_INLINE_SVG_BYTES } from '../src/lib/contour-files.ts';
import { LABELS } from '../src/i18n/labels.ts';
import {
  OUT_DIR,
  PROJECT_DIR,
  VARIANTS,
  loadJobs,
  outFile,
  readFallbacks,
  readHeaderKey,
  settingsKey,
} from './lib/contour-jobs.ts';

let failures = 0;
const fail = (msg: string) => {
  failures++;
  console.error(`  ${msg}`);
};

console.log('1. Contrast (min over tint 0...1)');
let worst = Infinity;
let combos = 0;
for (const row of contrastTable()) {
  for (const c of row.cells) {
    combos++;
    const tag = `${row.palette.id} ${c.theme}${c.flip ? ' flipped' : ''}`;
    worst = Math.min(worst, c.report.inkMin, c.report.accentTextMin);
    if (c.report.inkMin < 4.5) fail(`${tag}: ink ${c.report.inkMin.toFixed(2)}`);
    if (c.report.accentTextMin < 4.5) fail(`${tag}: accent-text ${c.report.accentTextMin.toFixed(2)}`);
    if (c.report.focusMin < 3) fail(`${tag}: focus ${c.report.focusMin.toFixed(2)}`);
  }
}
console.log(`  ${combos} combinations checked, worst text ratio ${worst.toFixed(2)}`);

console.log('2. Contour determinism');
const hash = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 16);
const slugs = readdirSync(PROJECT_DIR)
  .filter((f) => f.endsWith('.md'))
  .map((f) => f.replace(/\.md$/, ''));
for (const seed of [...slugs, 'tess-vu']) {
  const a = hash(generateContours({ seed, width: 320, height: 200 }));
  const b = hash(generateContours({ seed, width: 320, height: 200 }));
  if (a !== b) fail(`${seed}: two runs differ`);
  console.log(`  ${seed.padEnd(16)} ${a}`);
}

console.log('3. Labels');
for (const [key, v] of Object.entries(LABELS)) {
  for (const s of [v.en, v.vi]) {
    if (!s.trim()) fail(`${key}: empty string`);
    if (s !== s.normalize('NFC')) fail(`${key}: "${s}" is not NFC`);
  }
}
console.log(`  ${Object.keys(LABELS).length} pairs OK`);

console.log('4. Provided contour assets (top level only; subfolders such as archive/ are ignored)');
const assetDir = 'src/assets/contours';
const prepared = new Map<string, PreparedSvg>();
const shapeCount = (svg: string) => [...svg.matchAll(SHAPE_ELEMENT)].length;
for (const f of readdirSync(assetDir, { withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => d.name)) {
  if (/\.svg$/i.test(f)) {
    const size = statSync(join(assetDir, f)).size;
    if (size > MAX_INLINE_SVG_BYTES) {
      fail(`${f}: ${(size / 1e6).toFixed(1)} MB, too large to inline (limit ${MAX_INLINE_SVG_BYTES / 1e6} MB)`);
      continue;
    }
    try {
      const p = prepareContourSvg(readFileSync(join(assetDir, f), 'utf8'));
      prepared.set(f, p);
      if (DRIFT_BAND_THUMBS.has(f)) {
        const l = splitContourLayers(p.svg, { preferElevationBands: true });
        const n = shapeCount(l.base) + shapeCount(l.front ?? '');
        if (l.frontKind !== 'elevation') fail(`${f}: expected elevation-band front layer`);
        if (n !== p.shapes) fail(`${f}: split layers have ${n} shapes, expected ${p.shapes}`);
      }
      if (/\s(fill|stroke)\s*=/.test(p.svg.replace(/<svg[^>]*>/, ''))) fail(`${f}: color attributes survived`);
      console.log(
        `  ${f}: ${p.shapes} shapes, viewBox ${p.viewBox}, --t from ${p.elevationSource}, ${(size / 1024).toFixed(0)} KB`,
      );
    } catch (e) {
      fail(`${f}: ${(e as Error).message}`);
    }
  } else if (/\.png$/i.test(f)) {
    console.log(`  ${f}: PNG (mask)`);
  }
}

console.log('5. Cropped contours (npm run contours): present or intentional fallback, current, in budget, data-elev');
const fallbacks = readFallbacks();
const jobs = loadJobs();
let ok = 0;
for (const job of jobs) {
  const fb = fallbacks[job.id];
  const files = VARIANTS.map((v) => ({ v, file: outFile(job.id, v) }));
  const present = files.filter(({ file }) => existsSync(join(OUT_DIR, file)));
  if (!present.length && fb) {
    const current = fb.key === VARIANTS.map((v) => settingsKey(job, v)).join('|');
    if (!current)
      fail(`${job.id}: fallback was recorded for older settings; rerun npm run contours -- --only=${job.id}`);
    else console.log(`  ${job.id}: generated contours (intentional fallback: ${fb.reason})`);
    continue;
  }
  for (const { v, file } of files) {
    const path = join(OUT_DIR, file);
    if (!existsSync(path)) {
      fail(`${file}: missing (run npm run contours -- --only=${job.id})`);
      continue;
    }
    if (readHeaderKey(path) !== settingsKey(job, v))
      fail(`${file}: stale, settings changed (run npm run contours -- --only=${job.id})`);
    const kb = statSync(path).size / 1024;
    if (kb > v.budgetKB) fail(`${file}: ${kb.toFixed(0)} KB, over the ${v.budgetKB} KB budget`);
    const p = prepared.get(file);
    if (p && p.elevationSource !== 'data-attribute')
      fail(`${file}: not every shape has data-elev (--t would follow document order)`);
    if (p && p.viewBox !== `0 0 ${v.width} ${v.height}`)
      fail(`${file}: viewBox ${p.viewBox}, expected 0 0 ${v.width} ${v.height}`);
    ok++;
  }
}
for (const id of Object.keys(fallbacks))
  if (!jobs.some((j) => j.id === id)) fail(`fallbacks.json: "${id}" is not a place or project`);
console.log(`  ${jobs.length} jobs, ${ok} outputs OK`);

if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log('\nAll checks passed.');
