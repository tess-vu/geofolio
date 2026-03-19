/**
 * Contour source datasets for `npm run contours` (scripts/crop-contours.ts) and content schema (`contourSource:` in project frontmatter).
 * Data in src/data/spatial/ (git-ignored): GeoJSON truth in EPSG:4326.
 * Each crop reprojected on fly to source's metric CRS, only generated SVGs in src/assets/contours/ committed.
 * Polygon datasets (filled bands, e.g. Utah) converted to lines along band boundaries, each boundary takes lower band's elevation
 */
export interface ContourSource {
  /** Display name */
  label: string;
  /** GeoJSON file name in src/data/spatial/ */
  file: string;
  /** Metric projected CRS for cropping (window math in its meters) */
  epsg: number;
  /** Full proj string, overrides epsg if mapshaper doesn't know code */
  proj?: string;
  /** Elevation attribute */
  field: string;
  /** mapshaper -each expression that makes number (for text fields) */
  elevExpr?: string;
  /** Units of elevation values */
  units: 'm' | 'ft';
  /** Keep only contours at multiples of this (source units) in full crop, 0 = keep all */
  every: number;
  /** Same as `every` for card thumbnail */
  thumbEvery: number;
  /** Keep offset + k * every instead (NYC data has no multiples of 10 ft) */
  everyOffset?: number;
  /**
   * Simplification tolerance in output px (3840 wide), converted per job to meters as
   * windowWidthM / outputWidthPx * px
   */
  simplifyPx: number;
  /** Same as `simplifyPx` for thumb (960 wide) */
  thumbSimplifyPx: number;
  /** Default for crop.minLen: Drop lines shorter than this (thumb px, default 2) */
  minLenPx?: number;
}

const sources = {
  philadelphia: {
    label: 'Philadelphia 2 ft',
    file: 'philly_2ft.geojson',
    epsg: 32129,
    field: 'ELEVATION',
    units: 'ft',
    every: 6,
    thumbEvery: 4,
    simplifyPx: 1.3,
    thumbSimplifyPx: 1.15,
  },
  boston: {
    label: 'Boston (Roslindale & Mattapan) 3 m',
    file: 'boston_3m.geojson',
    epsg: 26986,
    field: 'ELEV_M',
    units: 'm',
    every: 0,
    thumbEvery: 2,
    simplifyPx: 0.8,
    thumbSimplifyPx: 0.3,
  },
  dc: {
    label: 'Washington DC 2 ft',
    file: 'dc_2ft.geojson',
    epsg: 26985,
    field: 'ELEVATION',
    units: 'ft',
    every: 3,
    thumbEvery: 3,
    simplifyPx: 0.88,
    thumbSimplifyPx: 0.85,
  },
  utah: {
    label: 'Salt Lake Valley 200 ft (bands)',
    file: 'slc_200ft.geojson',
    epsg: 32143,
    field: 'ContourEle',
    units: 'ft',
    every: 3,
    thumbEvery: 3,
    simplifyPx: 0.05,
    thumbSimplifyPx: 0.3,
  },
  hcmc: {
    label: 'Ho Chi Minh City 3 m',
    file: 'hcmc_3m.geojson',
    epsg: 32648,
    field: 'level',
    units: 'm',
    every: 2,
    thumbEvery: 2,
    simplifyPx: 0.05,
    thumbSimplifyPx: 0.8,
  },
  nyc: {
    label: 'Brooklyn 2 ft',
    file: 'nyc_2ft.geojson',
    epsg: 32118,
    field: 'ELEVATION',
    elevExpr: 'parseFloat(String(ELEVATION))',
    units: 'ft',
    every: 6,
    thumbEvery: 3,
    simplifyPx: 1.16,
    thumbSimplifyPx: 0.7,
  },
  chicago: {
    label: 'Chicago Loop 2 ft',
    file: 'chicago_2ft.geojson',
    epsg: 26971,
    field: 'Elev',
    units: 'ft',
    every: 5,
    thumbEvery: 3,
    simplifyPx: 0.8,
    thumbSimplifyPx: 0.88,
  },
  la: {
    label: 'Los Angeles 10 ft',
    file: 'la_10ft.geojson',
    epsg: 32118,
    field: 'Elevation',
    units: 'ft',
    every: 3,
    thumbEvery: 3,
    simplifyPx: 0.6,
    thumbSimplifyPx: 0.55,
  },
} satisfies Record<string, ContourSource>;

export type ContourSourceId = keyof typeof sources;
export const CONTOUR_SOURCES: Record<ContourSourceId, ContourSource> = sources;
export const CONTOUR_SOURCE_IDS = Object.keys(CONTOUR_SOURCES) as [ContourSourceId, ...ContourSourceId[]];
