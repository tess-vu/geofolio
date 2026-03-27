/**
 * Build-time contour generator w/ zero dependencies and deterministic.
 *
 * Pipeline: Seeded PRNG -> Perlin fBm w/ domain warp on oversampled grid
 * -> marching-squares isolines (open polylines, not filled polygons)
 * -> chain segments -> Douglas-Peucker simplify -> quadratic smoothing -> SVG path data.
 *
 * Isolines over oversampled grid since polygon contouring (e.g. d3-contour) closes rings along grid border, shows up as stray straight edges. Lines run past viewBox edge into margin and get clipped by SVG viewport, so no border artifacts and margin gives hover drift real lines to reveal.
 *
 * Sampling path only uses integer hashing, Math.imul, + - * /, Math.floor, so same seed and options give byte-identical output across builds and machines.
 */
import { roundStr } from './round.ts';

export interface ContourOptions {
  seed: string | number;
  width: number;
  height: number;
  /** Number of contour levels (default 12) */
  levels?: number;
  /** Noise features across longer side (default 2.2) */
  frequency?: number;
  /** fBm octaves (default 3) */
  octaves?: number;
  /** Domain-warp strength, 0 = none (default 0.5) */
  warp?: number;
  /** Every Nth level is an index contour (default 5) */
  indexEvery?: number;
  /** Sampling cell size in viewBox units (default longer side / 90) */
  cell?: number;
  /** Oversampled margin beyond viewBox, in viewBox units (default 8% of longer side) */
  margin?: number;
  /** Fake elevation range for peak label, meters (default derived from seed) */
  elevation?: readonly [number, number];
  /** Decimal places in path data (default 1) */
  precision?: number;
}

export interface ContourLevel {
  /** Threshold in field units (0..1) */
  value: number;
  /** 0..1 position from lowest to highest level, drives stroke color via --t */
  t: number;
  index: boolean;
  d: string;
}

export interface ContourResult {
  width: number;
  height: number;
  levels: ContourLevel[];
  peak: { x: number; y: number; t: number; elevation: number };
}

export function hashSeed(seed: string | number): number {
  const str = String(seed);
  let h = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function mulberry32(a: number): () => number {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GX = [1, -1, 1, -1, 1, -1, 0, 0];
const GY = [1, 1, -1, -1, 0, 0, 1, -1];
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

function makePerlin(rand: () => number): (x: number, y: number) => number {
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [perm[i], perm[j]] = [perm[j]!, perm[i]!];
  }
  const p = new Uint8Array(512);
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255]!;

  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const X = xi & 255;
    const Y = yi & 255;
    const u = fade(xf);
    const v = fade(yf);
    const aa = p[p[X]! + Y]! & 7;
    const ab = p[p[X]! + Y + 1]! & 7;
    const ba = p[p[X + 1]! + Y]! & 7;
    const bb = p[p[X + 1]! + Y + 1]! & 7;
    const g = (h: number, dx: number, dy: number) => GX[h]! * dx + GY[h]! * dy;
    const x1 = g(aa, xf, yf) + u * (g(ba, xf - 1, yf) - g(aa, xf, yf));
    const x2 = g(ab, xf, yf - 1) + u * (g(bb, xf - 1, yf - 1) - g(ab, xf, yf - 1));
    return x1 + v * (x2 - x1);
  };
}

type Pt = [number, number];

function rdp(points: Pt[], eps: number): Pt[] {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = points[a]!;
    const [bx, by] = points[b]!;
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    let maxD = -1;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i]!;
      const d = Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (maxD > eps && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/**
 * Midpoint quadratic B-spline through polyline's vertices. Because every segment ends at
 * midpoint of two vertices, each next control point is reflection of previous one, so
 * whole spline is one Q followed by implicit T commands: half bytes of repeated Q commands.
 */
function pathFor(points: Pt[], closed: boolean, f: (n: number) => string): string {
  const P = (p: Pt) => `${f(p[0])} ${f(p[1])}`;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const n = points.length;
  if (n < 2) return '';
  if (n === 2) return `M${P(points[0]!)}L${P(points[1]!)}`;
  if (closed) {
    let d = `M${P(mid(points[n - 1]!, points[0]!))}Q${P(points[0]!)} ${P(mid(points[0]!, points[1]!))}`;
    const rest: string[] = [];
    for (let i = 1; i < n; i++) rest.push(P(mid(points[i]!, points[(i + 1) % n]!)));
    if (rest.length) d += `T${rest.join(' ')}`;
    return d + 'Z';
  }
  let d = `M${P(points[0]!)}`;
  if (n === 3) return d + `Q${P(points[1]!)} ${P(points[2]!)}`;
  d += `Q${P(points[1]!)} ${P(mid(points[1]!, points[2]!))}`;
  const rest: string[] = [];
  for (let i = 2; i < n - 1; i++) rest.push(P(mid(points[i]!, points[i + 1]!)));
  if (rest.length) d += `T${rest.join(' ')}`;
  return d + `L${P(points[n - 1]!)}`;
}

export function generateContours(opts: ContourOptions): ContourResult {
  const {
    seed,
    width,
    height,
    levels = 12,
    frequency = 2.2,
    octaves = 3,
    warp = 0.5,
    indexEvery = 5,
    precision = 1,
  } = opts;
  if (!(width > 0 && height > 0)) throw new Error('generateContours: width and height must be > 0');

  const S = Math.max(width, height);
  const cell = opts.cell ?? S / 90;
  const margin = opts.margin ?? Math.round(S * 0.08);
  const rand = mulberry32(hashSeed(seed));
  const noise = makePerlin(rand);

  const ox = rand() * 512;
  const oy = rand() * 512;
  const octaveOffsets = Array.from({ length: octaves }, () => [rand() * 64, rand() * 64] as const);

  const fbm = (x: number, y: number) => {
    let sum = 0;
    let amp = 1;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      const off = octaveOffsets[o]!;
      sum += amp * noise(x * freq + off[0], y * freq + off[1]);
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  };

  const x0 = -margin;
  const y0 = -margin;
  const cols = Math.ceil((width + 2 * margin) / cell) + 1;
  const rows = Math.ceil((height + 2 * margin) / cell) + 1;
  const field = new Float64Array(cols * rows);
  let vMin = Infinity;
  let vMax = -Infinity;

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const nx = ((x0 + i * cell) / S) * frequency + ox;
      const ny = ((y0 + j * cell) / S) * frequency + oy;
      const qx = fbm(nx + 5.2, ny + 1.3);
      const qy = fbm(nx + 1.7, ny + 9.2);
      const v = fbm(nx + warp * 2 * qx, ny + warp * 2 * qy);
      field[j * cols + i] = v;
      if (v < vMin) vMin = v;
      if (v > vMax) vMax = v;
    }
  }
  const span = vMax - vMin || 1;
  for (let k = 0; k < field.length; k++) field[k] = (field[k]! - vMin) / span;
  // equal-area (quantile) thresholds spread lines evenly instead of leaving flat voids
  const sorted = Float64Array.from(field).sort();
  const thresholds = Array.from({ length: levels }, (_, k) => {
    const q = (k + 1) / (levels + 1);
    return sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
  });

  // peak inside visible area (inset so marker isn't on edge)
  let peakV = -Infinity;
  let peakI = 0;
  let peakJ = 0;
  const inset = 0.12;
  for (let j = 0; j < rows; j++) {
    const y = y0 + j * cell;
    if (y < height * inset || y > height * (1 - inset)) continue;
    for (let i = 0; i < cols; i++) {
      const x = x0 + i * cell;
      if (x < width * inset || x > width * (1 - inset)) continue;
      const v = field[j * cols + i]!;
      if (v > peakV) {
        peakV = v;
        peakI = i;
        peakJ = j;
      }
    }
  }
  const [eLo, eHi] = opts.elevation ?? [Math.round(300 + rand() * 700), Math.round(1800 + rand() * 2800)];

  // marching squares (typed arrays: edge ids index straight into caches)
  const N = cols * rows;
  const ptX = new Float64Array(2 * N);
  const ptY = new Float64Array(2 * N);
  const ptOk = new Uint8Array(2 * N);
  const adjA = new Int32Array(2 * N);
  const adjB = new Int32Array(2 * N);
  const scale = 10 ** precision;
  const f = (n: number) => roundStr(n, scale);

  const levelsOut: ContourLevel[] = [];
  for (let k = 0; k < levels; k++) {
    const th = thresholds[k]!;
    ptOk.fill(0);
    adjA.fill(-1);
    adjB.fill(-1);
    const point = (edge: number): Pt => {
      if (!ptOk[edge]) {
        let ia: number, ja: number, ib: number, jb: number;
        if (edge < N) {
          // horizontal edge (i,j)-(i+1,j)
          ja = jb = Math.floor(edge / cols);
          ia = edge % cols;
          ib = ia + 1;
        } else {
          const e = edge - N; // vertical edge (i,j)-(i,j+1)
          ja = Math.floor(e / cols);
          jb = ja + 1;
          ia = ib = e % cols;
        }
        const va = field[ja * cols + ia]!;
        const vb = field[jb * cols + ib]!;
        const t = (th - va) / (vb - va);
        ptX[edge] = x0 + (ia + (ib - ia) * t) * cell;
        ptY[edge] = y0 + (ja + (jb - ja) * t) * cell;
        ptOk[edge] = 1;
      }
      return [ptX[edge]!, ptY[edge]!];
    };

    const segs: number[] = []; // flat pairs of edge ids
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const tl = field[j * cols + i]!;
        const tr = field[j * cols + i + 1]!;
        const br = field[(j + 1) * cols + i + 1]!;
        const bl = field[(j + 1) * cols + i]!;
        const c = (tl > th ? 8 : 0) | (tr > th ? 4 : 0) | (br > th ? 2 : 0) | (bl > th ? 1 : 0);
        if (c === 0 || c === 15) continue;
        const T = j * cols + i;
        const B = (j + 1) * cols + i;
        const L = N + j * cols + i;
        const R = N + j * cols + i + 1;
        switch (c) {
          case 1:
          case 14:
            segs.push(L, B);
            break;
          case 2:
          case 13:
            segs.push(B, R);
            break;
          case 3:
          case 12:
            segs.push(L, R);
            break;
          case 4:
          case 11:
            segs.push(T, R);
            break;
          case 6:
          case 9:
            segs.push(T, B);
            break;
          case 7:
          case 8:
            segs.push(L, T);
            break;
          case 5: {
            // saddle: tr + bl high, cell center decides which corners connect
            if ((tl + tr + br + bl) / 4 > th) segs.push(L, T, B, R);
            else segs.push(L, B, T, R);
            break;
          }
          case 10: {
            // saddle: tl + br high
            if ((tl + tr + br + bl) / 4 > th) segs.push(T, R, L, B);
            else segs.push(L, T, B, R);
            break;
          }
        }
      }
    }

    // chain segments into polylines (each edge shared by at most 2 segments)
    const nSeg = segs.length / 2;
    for (let s = 0; s < nSeg; s++) {
      for (const e of [segs[2 * s]!, segs[2 * s + 1]!]) {
        if (adjA[e]! < 0) adjA[e] = s;
        else adjB[e] = s;
      }
    }
    const used = new Uint8Array(nSeg);
    const walk = (startEdge: number, fromSeg: number): number[] => {
      const out: number[] = [];
      let edge = startEdge;
      let seg = fromSeg;
      for (;;) {
        const a = adjA[edge]!;
        const b = adjB[edge]!;
        const next = a >= 0 && a !== seg && !used[a] ? a : b >= 0 && b !== seg && !used[b] ? b : -1;
        if (next < 0) break;
        used[next] = 1;
        const e1 = segs[2 * next]!;
        const e2 = segs[2 * next + 1]!;
        edge = e1 === edge ? e2 : e1;
        seg = next;
        out.push(edge);
      }
      return out;
    };

    let d = '';
    for (let s = 0; s < nSeg; s++) {
      if (used[s]) continue;
      used[s] = 1;
      const a = segs[2 * s]!;
      const b = segs[2 * s + 1]!;
      const forward = walk(b, s);
      const backward = walk(a, s);
      const chain = backward.reverse().concat(a, b, forward);
      let closed = false;
      if (chain.length > 3 && chain[0] === chain[chain.length - 1]) {
        chain.pop();
        closed = true;
      }
      let poly = chain.map(point);
      const eps = cell * 0.5;
      poly = closed ? rdp([...poly, poly[0]!], eps).slice(0, -1) : rdp(poly, eps);
      if (poly.length < (closed ? 3 : 2)) continue;
      d += pathFor(poly, closed, f);
    }

    levelsOut.push({
      value: th,
      t: levels > 1 ? k / (levels - 1) : 0,
      index: (k + 1) % indexEvery === 0,
      d,
    });
  }

  return {
    width,
    height,
    levels: levelsOut,
    peak: {
      x: Math.round((x0 + peakI * cell) * 10) / 10,
      y: Math.round((y0 + peakJ * cell) * 10) / 10,
      t: peakV,
      elevation: Math.round(eLo + (eHi - eLo) * peakV),
    },
  };
}

/** Crosshair graticule tile as an SVG string (used as CSS mask so it takes theme colors). */
export function graticuleTile(seed: string | number, step = 40, count = 8): string {
  const rand = mulberry32(hashSeed(`graticule:${seed}`));
  const sizes = [0, 0, 0, 0, 3, 3, 3, 5, 5, 9, 9, 15];
  const size = step * count;
  let d = '';
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < count; i++) {
      const r = sizes[Math.floor(rand() * sizes.length)]!;
      if (!r) continue;
      const x = i * step + step / 2;
      const y = j * step + step / 2;
      d += `M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><path d="${d}" stroke="#000" stroke-width="1" fill="none" shape-rendering="crispEdges"/></svg>`;
}
