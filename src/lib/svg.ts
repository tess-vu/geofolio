/**
 * Prepare downloaded contour SVG (ArcGIS Pro / QGIS / GDAL export) for inlining:
 * - Drop XML prolog, doctype, comments, <script>, <style>, <metadata>, event handlers
 * - Strip hard-coded fill / stroke / stroke-width (attributes and inline style) for CSS variables
 * - Make root responsive (keep or derive viewBox, drop width/height)
 * - Drop full-canvas background <rect>s
 * - Give every stroked shape --t (0..1) so stroke color follows elevation like generated contours: data-elev / data-elevation / data-z attributes if present
 * - Mark index contours (class "is-index"): data-index="Y|1|true" if present, otherwise every 5th contour interval, w/ interval inferred from elevations
 * - Round absolute path coordinates to 1 decimal
 *
 * Regex-based on purpose (build time, trusted files committed to this repo). Not general sanitizer for untrusted SVG
 */
import { roundStr } from './round.ts';

export const SHAPES = 'path|polyline|line|polygon|circle|ellipse|rect';
const COLOR_ATTRS =
  /\s(?:fill|stroke|stroke-width|stroke-opacity|fill-opacity|color|vector-effect)\s*=\s*(?:"[^"]*"|'[^']*')/gi;
const EVENT_ATTRS = /\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*')/gi;
const ELEV_ATTR = /\sdata-(?:elev|elevation|z)\s*=\s*["']\s*(-?\d+(?:\.\d+)?)\s*["']/i;

function cleanStyle(style: string): string {
  return style
    .split(';')
    .map((d) => d.trim())
    .filter((d) => d && !/^(fill|stroke|stroke-width|stroke-opacity|fill-opacity|color)\s*:/i.test(d))
    .join(';');
}

/**
 * Round numbers inside d="" and points="" to `decimals`. Skips paths that use relative commands, where rounding errors would accumulate along line
 */
export function roundPathNumbers(svg: string, decimals = 1): string {
  const f = 10 ** decimals;
  const num = /-?(?:\d+\.\d*|\.\d+)(?:e[-+]?\d+)?/gi;
  return svg.replace(/\s(d|points)\s*=\s*(["'])([^"']*)\2/g, (m, attr: string, q: string, val: string) => {
    if (attr === 'd' && /[mlhvcsqta]/.test(val)) return m;
    const out = val.replace(num, (n) => roundStr(parseFloat(n), f));
    return ` ${attr}=${q}${out}${q}`;
  });
}

/** Smallest positive gap between distinct elevations = contour interval */
export function inferInterval(elevs: number[]): number {
  const u = [...new Set(elevs.map((e) => Math.round(e * 1000) / 1000))].sort((a, b) => a - b);
  let gap = Infinity;
  for (let i = 1; i < u.length; i++) gap = Math.min(gap, u[i]! - u[i - 1]!);
  return Number.isFinite(gap) ? gap : 0;
}

const isMultiple = (v: number, step: number) => {
  if (!(step > 0)) return false;
  const r = Math.abs(v / step - Math.round(v / step));
  return r < 1e-6;
};

export interface PreparedSvg {
  svg: string;
  viewBox: string;
  shapes: number;
  elevationSource: 'data-attribute' | 'document-order';
  indexCount: number;
}

export const SHAPE_ELEMENT = new RegExp(`<(${SHAPES})\\b[^>]*?(?:/>|>[\\s\\S]*?</\\1>)`, 'gi');
const IS_INDEX = /\sclass\s*=\s*["'][^"']*\bis-index\b/i;

/**
 * Split prepared SVG into 2 copies with same root so each contour group can move as its own layer. Use index contours by default, `preferElevationBands` instead splits complete elevation data into lower and upper bands. `front` is undefined when neither grouping possible
 */
export function splitContourLayers(
  svg: string,
  { preferElevationBands = false }: { preferElevationBands?: boolean } = {},
): { base: string; front?: string; frontKind?: 'index' | 'elevation' } {
  const shapes = [...svg.matchAll(SHAPE_ELEMENT)].map((m) => m[0]);
  const keepOnly = (keep: (s: string) => boolean) => svg.replace(SHAPE_ELEMENT, (s) => (keep(s) ? s : ''));
  const isIndex = (s: string) => IS_INDEX.test(s);

  if (shapes.some(isIndex) && !preferElevationBands) {
    return { base: keepOnly((s) => !isIndex(s)), front: keepOnly(isIndex), frontKind: 'index' };
  }

  const elev = (s: string) => {
    const v = s.match(ELEV_ATTR)?.[1];
    return v === undefined ? NaN : Number(v);
  };
  const es = shapes.map(elev);
  if (es.length < 2 || es.some((e) => !Number.isFinite(e))) return { base: svg };

  const levels = [...new Set(es)].sort((a, b) => a - b);
  if (levels.length < 2) return { base: svg };

  const upper = new Set(levels.slice(Math.ceil(levels.length / 2)));
  const isUpper = (s: string) => upper.has(elev(s));
  return { base: keepOnly((s) => !isUpper(s)), front: keepOnly(isUpper), frontKind: 'elevation' };
}

export function prepareContourSvg(raw: string, className = 'contour contour--provided'): PreparedSvg {
  let s = raw
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|metadata|title|desc)\b[\s\S]*?<\/\1>/gi, '')
    .replace(EVENT_ATTRS, '')
    .replace(/(href\s*=\s*["'])\s*javascript:[^"']*/gi, '$1#');

  const rootMatch = s.match(/<svg\b([^>]*)>/i);
  if (!rootMatch) throw new Error('prepareContourSvg: no <svg> root element found');
  const rootAttrs = rootMatch[1] ?? '';

  let viewBox = rootAttrs.match(/\sviewBox\s*=\s*["']([^"']+)["']/i)?.[1]?.trim();
  if (!viewBox) {
    const num = (name: string) => {
      const v = rootAttrs.match(new RegExp(`\\s${name}\\s*=\\s*["']([\\d.]+)`, 'i'))?.[1];
      return v ? parseFloat(v) : NaN;
    };
    const w = num('width');
    const h = num('height');
    if (!(w > 0 && h > 0)) throw new Error('prepareContourSvg: SVG needs a viewBox or numeric width/height');
    viewBox = `0 0 ${w} ${h}`;
  }

  const newRoot =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" class="${className}" ` +
    `preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">`;
  s = s.replace(/<svg\b[^>]*>/i, newRoot);

  const [head, ...rest] = s.split(newRoot);
  s =
    head +
    newRoot +
    rest
      .join(newRoot)
      .replace(COLOR_ATTRS, '')
      .replace(/\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi, (_m, q: string, style: string) => {
        const kept = cleanStyle(style);
        return kept ? ` style=${q}${kept}${q}` : '';
      });

  // Drop full-canvas background rects, renders as stroked frame
  const [, , vbW, vbH] = viewBox.split(/[\s,]+/).map(Number);
  s = s.replace(/<rect\b([^>]*?)\/?>(?:\s*<\/rect>)?/gi, (m, attrs: string) => {
    const w = attrs.match(/\swidth\s*=\s*["']([^"']+)["']/i)?.[1];
    const h = attrs.match(/\sheight\s*=\s*["']([^"']+)["']/i)?.[1];
    const full = (v: string | undefined, ref: number | undefined) =>
      v === '100%' || (v !== undefined && parseFloat(v) === ref);
    return full(w, vbW) && full(h, vbH) ? '' : m;
  });

  // Elevation -> --t
  const shapeRe = new RegExp(`<(${SHAPES})\\b([^>]*?)(/?)>`, 'gi');
  const elevs: number[] = [];
  let count = 0;
  for (const m of s.matchAll(shapeRe)) {
    count++;
    const e = (m[2] ?? '').match(ELEV_ATTR);
    if (e) elevs.push(parseFloat(e[1]!));
  }
  const useAttr = elevs.length > 0 && elevs.length === count;
  const eMin = Math.min(...elevs);
  const eMax = Math.max(...elevs);
  const interval = useAttr ? inferInterval(elevs) : 0;
  const INDEX_ATTR = /\sdata-index\s*=\s*["']\s*([^"']*)["']/i;
  let indexCount = 0;
  let i = 0;
  s = s.replace(shapeRe, (_m, tag: string, attrs: string, selfClose: string) => {
    let t: number;
    if (useAttr) {
      const e = parseFloat(attrs.match(ELEV_ATTR)![1]!);
      t = eMax > eMin ? (e - eMin) / (eMax - eMin) : 0.5;
    } else {
      t = count > 1 ? i / (count - 1) : 0.5;
    }
    i++;
    const styleRe = /\sstyle=(["'])([\s\S]*?)\1/i;
    const tDecl = `--t:${t.toFixed(3)}`;
    let nextAttrs = styleRe.test(attrs)
      ? attrs.replace(styleRe, (_s, q: string, st: string) => ` style=${q}${st};${tDecl}${q}`)
      : `${attrs} style="${tDecl}"`;
    const idx = attrs.match(INDEX_ATTR)?.[1]?.trim().toLowerCase();
    const isIndex =
      idx !== undefined
        ? ['y', 'yes', '1', 'true'].includes(idx)
        : useAttr && isMultiple(parseFloat(attrs.match(ELEV_ATTR)![1]!), interval * 5);
    if (isIndex) {
      indexCount++;
      nextAttrs = /\sclass=/.test(nextAttrs)
        ? nextAttrs.replace(/\sclass=(["'])/, ' class=$1is-index ')
        : `${nextAttrs} class="is-index"`;
    }
    return `<${tag}${nextAttrs}${selfClose}>`;
  });

  // Drop ids nothing references (mapshaper writes layer ids, duplicates invalid when thumbnail and full crop of same layer share page)
  const referenced = new Set([...s.matchAll(/(?:url\(#|href=["']#)([^)"']+)/g)].map((m) => m[1]));
  s = s.replace(/\sid\s*=\s*(["'])([^"']*)\1/g, (m, _q: string, id: string) => (referenced.has(id) ? m : ''));

  return {
    svg: roundPathNumbers(s.trim(), 1),
    viewBox,
    shapes: count,
    elevationSource: useAttr ? 'data-attribute' : 'document-order',
    indexCount,
  };
}
