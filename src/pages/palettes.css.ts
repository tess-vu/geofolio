import type { APIRoute } from 'astro';
import { buildPaletteCss } from '../styles/palettes.ts';

/** Prerendered to dist/palettes.css, every palette x theme x flip as custom-property blocks */
export const GET: APIRoute = () =>
  new Response(buildPaletteCss(), {
    headers: { 'Content-Type': 'text/css; charset=utf-8' },
  });
