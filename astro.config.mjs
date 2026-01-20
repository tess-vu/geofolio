// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages w/ custom domain (public/CNAME). Internal links go through withBase() (src/lib/paths.ts)
const SITE = 'https://tessavu.com';
const BASE = '/';

export default defineConfig({
  site: SITE,
  base: BASE,
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
});
