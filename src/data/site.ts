/** Site-wide settings */
export const SITE = {
  name: 'Tess Vu',
  /** Shown in footer */
  rights: 'All Rights Reserved.',
  description: 'Tess Vu: GeoAI, computer vision, and spatial analytics for equitable cities.',
  email: 'tessavu@proton.me',
  workEmail: 'tvu@esri.com',
  links: [
    { label: 'Personal GitHub', href: 'https://github.com/tess-vu' },
    { label: 'Work GitHub', href: 'https://github.com/tessa-vu' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/tessa-vu' },
  ],
  repo: 'https://github.com/tess-vu/geofolio',
  /**
   * Contour file shown behind home hero (place id from places.ts, produced by
   * `npm run contours`). Falls back to generated contours until file exists
   */
  heroContour: 'slc_200ft',
} as const;
