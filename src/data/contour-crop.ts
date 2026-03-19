/**
 * Crop adjustments for real contours (`npm run contours`), shared by places (`crop:` in src/data/places.ts), projects (`contourCrop:` frontmatter) and scripts/crop-contours.ts.
 * W/o adjustments, crop centered on dataset's bounding box (in dataset's projected CRS) at zoom 1: Largest window of output's aspect ratio (16:9 full, 16:10 thumb) that fits entirely inside that box
 */
export interface ContourCrop {
  /** Absolute crop center (EPSG:4326), default = dataset bbox center */
  lat?: number;
  lon?: number;
  /** Nudge, as fraction of window width (+0.1 = move right 10%) */
  x?: number;
  /** Nudge, as fraction of window height (+0.1 = move up 10%) */
  y?: number;
  /** Divides default (fit) window width, 2 = twice as close, default 1 */
  zoom?: number;
  /** Drop lines shorter than this many output px (at thumb scale), default 2 */
  minLen?: number;
}

export const DEFAULT_MIN_LEN = 2;

/** [minX, minY, maxX, maxY] in projected meters */
export type BBox = [number, number, number, number];

export interface CropWindow {
  cx: number;
  cy: number;
  width: number;
  height: number;
  bbox: BBox;
}

/** Width of largest window w/ height = width * aspect that fits inside `bbox` */
export function fitWidth(bbox: BBox, aspect: number): number {
  const w = bbox[2] - bbox[0];
  const h = bbox[3] - bbox[1];
  return Math.min(w, h / aspect);
}

/**
 * Crop window in projected meters. `center` is projected crop.lat/lon when given, otherwise
 * bbox center. `aspect` = height / width (9/16 or 10/16)
 */
export function cropWindow(data: BBox, aspect: number, crop: ContourCrop = {}, center?: [number, number]): CropWindow {
  const zoom = crop.zoom ?? 1;
  const width = fitWidth(data, aspect) / zoom;
  const height = width * aspect;
  const [c0x, c0y] = center ?? [(data[0] + data[2]) / 2, (data[1] + data[3]) / 2];
  const cx = c0x + (crop.x ?? 0) * width;
  const cy = c0y + (crop.y ?? 0) * height;
  return { cx, cy, width, height, bbox: [cx - width / 2, cy - height / 2, cx + width / 2, cy + height / 2] };
}

/** Fraction (0..1) of `win` inside `data`. */
export function coverage(win: BBox, data: BBox): number {
  const w = Math.max(0, Math.min(win[2], data[2]) - Math.max(win[0], data[0]));
  const h = Math.max(0, Math.min(win[3], data[3]) - Math.max(win[1], data[1]));
  return (w * h) / ((win[2] - win[0]) * (win[3] - win[1]));
}
