import type { ContourSourceId } from './contour-sources.ts';
import type { ContourCrop } from './contour-crop.ts';

/**
 * Places: one per contour dataset, shown in "Places" section on /about.
 * `npm run contours` writes "<id>.svg" (16:9, 3840 x 2160) and "<id>-thumb.svg" (16:10, 960 x 600,
 * for cards) for each. `about: false` keeps crop w/o listing place
 *
 * lat / lon: dataset's bounding-box center (in its projected CRS, inverse-projected to 4326),
 * so card coordinates match default crop, `npm run contours -- --centers` prints them.
 * crop: optional adjustment of default window (see src/data/contour-crop.ts), e.g.
 * `crop: { zoom: 2, x: 0.1 }`, then `npm run contours -- --only=<id>`
 */
export interface Place {
  id: string;
  name: string;
  nameVi?: string;
  region: string;
  code: string;
  lat: number;
  lon: number;
  source: ContourSourceId;
  about: boolean;
  crop?: ContourCrop;
}

export const PLACES: Place[] = [
  {
    id: 'boston_3m',
    name: 'Boston',
    region: 'Boston, Massachusetts',
    code: 'BOS',
    lat: 42.2779,
    lon: -71.1239,
    source: 'boston',
    about: true,
  },
  {
    id: 'philly_2ft',
    name: 'Philadelphia',
    region: 'Pennsylvania, United States',
    code: 'PHL',
    lat: 39.9567,
    lon: -75.1817,
    source: 'philadelphia',
    about: true,
  },
  {
    id: 'slc_200ft',
    name: 'Salt Lake City',
    region: 'Utah, United States',
    code: 'SLC',
    lat: 40.4855,
    lon: -111.2647,
    source: 'utah',
    about: true,
  },
  {
    id: 'dc_2ft',
    name: 'Washington, DC',
    region: 'District of Columbia, United States',
    code: 'DC',
    lat: 38.936255848635696,
    lon: -77.05898476147233,
    source: 'dc',
    about: true,
    crop: { zoom: 1.5 },
  },
  {
    id: 'hcmc_3m',
    name: 'Hồ Chí Minh City',
    nameVi: 'Thành Phố Hồ Chí Minh',
    region: 'Vietnam',
    code: 'HCM',
    lat: 10.801,
    lon: 106.7042,
    source: 'hcmc',
    about: false,
  },
  {
    id: 'nyc_2ft',
    name: 'New York City',
    region: 'Brooklyn, New York, United States',
    code: 'NYC',
    lat: 40.66045319198772,
    lon: -73.96591740060798,
    source: 'nyc',
    about: false,
  },
  {
    id: 'chicago_2ft',
    name: 'Chicago',
    region: 'Illinois, United States',
    code: 'CHI',
    lat: 41.886430472494595,
    lon: -87.6376645253998,
    source: 'chicago',
    about: false,
  },
  {
    id: 'la_10ft',
    name: 'Los Angeles',
    region: 'California, United States',
    code: 'LAX',
    lat: 34.10640979073965,
    lon: -118.34932524681612,
    source: 'la',
    about: false,
  },
];
