import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { SKILL_IDS } from './data/skills.ts';
import { CONTOUR_SOURCE_IDS } from './data/contour-sources.ts';
import type { ContourCrop } from './data/contour-crop.ts';

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'use "YYYY-MM"');
const media = z.object({ src: z.string(), alt: z.string().default('') });

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    titleVi: z.string().optional(),
    /** Place code for tile header (PHL, HCM, NYC) */
    code: z.string().regex(/^[A-Z]{2,3}$/, 'code must be 2-3 uppercase letters'),
    /** Chronological sequence number shown on tile */
    index: z.number().int().min(0).max(999),
    date: yearMonth,
    /** Role on project */
    role: z.string().optional(),
    team: z.array(z.object({ name: z.string(), role: z.string().optional() })).default([]),
    client: z.string().optional(),
    skills: z.array(z.enum(SKILL_IDS)).default([]),
    keywords: z.array(z.string()).default([]),
    links: z.array(z.object({ label: z.string(), href: z.string().url() })).default([]),
    /** Study-area center, shown as tile coordinates (does not move contour crop) */
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
    /**
     * Crop real contours from dataset (`npm run contours`). Default crop centered on
     * Dataset itself (zoom 1), not on lat/lon, adjust with `contourCrop`
     */
    contourSource: z.enum(CONTOUR_SOURCE_IDS).optional(),
    /** Adjust default crop (see src/data/contour-crop.ts), rerun `npm run contours -- --only=<slug>` */
    contourCrop: z
      .object({
        lat: z.number().min(-90).max(90).optional(),
        lon: z.number().min(-180).max(180).optional(),
        x: z.number().optional(),
        y: z.number().optional(),
        zoom: z.number().positive().optional(),
        minLen: z.number().min(0).optional(),
      })
      .strict()
      .optional() satisfies z.ZodType<ContourCrop | undefined>,
    /** or: Any file in src/assets/contours/ (.svg or .png); wins over contourSource */
    contours: z
      .string()
      .regex(/\.(svg|png)$/i, 'contours must point to a .svg or .png in src/assets/contours/')
      .optional(),
    contoursMask: z.enum(['alpha', 'luminance']).default('alpha'),
    summary: z.string(),
    summaryVi: z.string().optional(),
    wip: z.boolean().default(false),
    cover: z.string().optional(),
    media: z.array(media).default([]),
    draft: z.boolean().default(false),
  }),
});

const reflections = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/reflections' }),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    started: yearMonth,
    finished: yearMonth.optional(),
    status: z.enum(['reading', 'finished', 'paused']).default('reading'),
    category: z.enum(['Book', 'Article', 'Essay', 'Paper']).default('Book'),
    link: z.string().url().optional(),
    source: z.string().optional(),
    pdf: z.string().optional(),
    cover: z.string().optional(),
    media: z.array(media).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, reflections };
