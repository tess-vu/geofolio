# Tess Vu Astro Geospatial Portfolio

Static Astro site on GitHub Pages, plain Astro w/o frameworks. JS on content pages with small inline script (~3.5 KB) that applies theme, palette, and fonts before plus Translatable toggle where Vietnamese text appears.

## Development

Node 24 LTS (`.nvmrc`). Node 22.18+ also works for `npm run verify`.

```
npm install
npm run verify          # Offline Checks: Contrast, contour determinism, labels, contour assets
npm run check           # Astro check (types + templates)
npm run dev             # http://localhost:4321/
npm run build           # -> dist/
npm run preview
npm run format          # prettier --write . (config in .prettierrc.json, skips src/content/)
npm run format:check

npm run contours        # Crop real contours from src/data/spatial/ (manual, see Contours)
npm run media           # Download Framer images into public/media/ (see Media)
```

| Route                                   | What                                                                                                    |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `/`                                     | Hero (name, bilingual role, graticule, SLC contours) + six recent works                                 |
| `/works/`                               | Canton-tile grid of all `projects` w/ skills filter                                                    |
| `/works/<slug>/`                        | Project Page: Contours, facts (date, team, client, skills, keywords, links), body, figures, other works |
| `/categories/<skill>/`                  | Works filtered by skill                                                                                 |
| `/reflections/`, `/reflections/<slug>/` | Reading list                                                                                            |
| `/about/`                               | About, education, professional, places (contour tiles)                                                  |
| `/404`                                  | Not Found                                                                                               |
| `/style/`                               | Design-System Bench (noindex)                                                                           |
| `/palettes.css`                         | Generated Palette Stylesheet (Prerendered Endpoint)                                                     |

`/works/grid`, `/works/list` and `/categories/<skill>/grid|list` redirect to single grid.

## Reflections

Reflection entries live in `src/content/reflections/`. Set `category` to `Book`, `Article`, `Essay`, or `Paper`; essays and papers are original writing, while books and articles are sources read. Write the entry in Markdown and add visuals with `media`. To offer a PDF download, put the file under `public/media/` and set its site path as `pdf`, for example `pdf: "/media/reflections/flood-tax.pdf"`.

## Color Tokens

```
src/styles/palettes.ts    15 palettes (data) -> role values per palette, theme and flip
src/pages/palettes.css.ts Emits them as CSS custom properties (render-blocking <link>)
src/styles/tokens.css     Derived tokens (--paper, --rule...), type, space, motion
src/lib/color.ts          OKLCH conversion, gamut clamp, WCAG contrast, oklch mixing
src/lib/bootstrap.ts      Inline <head> Script: Applies prefs before paint, wires toggle
```

Switching is attribute-driven on `<html>`: `data-palette`, `data-theme="daylight|uv"`, `data-flip="true|false"`, plus `--tint` (0 = palette color paper, 1 = near-neutral). Prefs persist in `localStorage["tv:prefs"]`. W/o a stored theme, OS setting decides (dark -> UV) and keeps following it. Default is `cobalt-quad` at tint 0.5. No-JS visitors get daylight, or UV for default palette if their OS prefers dark.

Roles: `--paper-pure` and `--paper-neutral` mix into `--paper`; `--ink`; `--accent`, `--accent-2`; `--accent-text` (accent if it passes AA, else ink, used for links); `--line-lo`, `--line-hi`; `--rule`; `--focus`.

### Contrast

`--ink` and `--accent-text` are checked at tint 0, .25, .5, .75 and 1. If a palette's own ink fails anywhere it falls back to near-black/near-white (or pure black/white if needed). `--focus` must reach 3:1. `npm run verify` fails if any palette, theme and flip combination regresses; `/style` shows the table and a live readout.

### UV Theme

Paper is the source hue at OKLCH L 0.2 (chroma capped). Text is the other palette color lifted to L 0.93+, low chroma. Lines are palette colors pushed to neon, past sRGB on purpose so P3 screens show them more vivid. Flip in UV swaps which hue tints the paper and reverses the line gradient.

## Fonts

`/style` has separate text, display and mono selectors. Choices save to `localStorage["tv:prefs"]` and apply site-wide. Space Grotesk and JetBrains Mono are defaults; the WOFF2 faces in `src/assets/fonts/` (Barber, Danhda, Finesse, Patriot, Westgate, incl. named variants) are also there. Some decorative faces don't cover Vietnamese, so check the samples on `/style`.

## Contours

### Generated

`src/lib/contours.ts` exports `generateContours({ seed, width, height, levels, frequency, octaves, warp, indexEvery })`. Seeded noise, marching-squares isolines on an oversampled grid, simplified and smoothed into one spline per level (see top of that file for why). Same seed and options give identical path data; cards seed from the project slug.

`<Contour seed="..." peak />` renders inline SVG at build time, no client JS. Every `indexEvery` level is an index contour; `peak` adds a peak marker and fake elevation at the high point. Each path gets `--t` (0..1) and strokes with `color-mix(in oklch, var(--line-lo), var(--line-hi) calc(var(--t) * 100%))` (`src/styles/contours.css`).

### Real Contours (GeoJSON in `src/data/spatial/`)

Source data lives in `src/data/spatial/` (git-ignored): one GeoJSON per dataset in EPSG:4326, plus its QGIS `.qmd`. Site never imports it; only cropped SVGs in `src/assets/contours/` are committed, so site builds w/o the folder.

```
npm run contours                        # Every place + every project w/ contourSource:
npm run contours -- --only=peci,dc_2ft  # Place ids / project slugs
npm run contours -- --force             # Redo even if up to date
npm run contours -- --dry-run           # Print mapshaper commands, write nothing
npm run contours -- --centers           # Dataset centers (4326 + projected) and default window sizes
npm run contours -- --preview           # contours-src/<source>-overview.svg: Full extent + each window
```

Cropping is manual, nothing runs at `dev`/`build`. Outputs whose header already matches current settings are skipped. Large sources (Philadelphia 290 MB, Chicago 220 MB) take ~30 s each.

Per-source settings (CRS, elevation field, thinning, simplify tolerance) are documented on the `ContourSource` fields in `src/data/contour-sources.ts`.

Each dataset is reprojected to its CRS and the crop is centered on its projected bounding box, at the largest 16:9 (full) or 16:10 (thumb) window that fits. Places' `lat`/`lon` in `src/data/places.ts` are these centers (from `--centers`) so card coordinates match. Projects keep their own `lat`/`lon` for display, but their crop also defaults to the dataset center, so projects on the same source share one crop.

To adjust a crop (same fields for both, see `src/data/contour-crop.ts`):

```ts
// src/data/places.ts
{ id: 'dc_2ft', ..., crop: { zoom: 2, x: 0.1 } }   // 2x as close, 10% of width to right
```

```yaml
# Project frontmatter
contourCrop: { lat: 39.9317, lon: -75.2121, zoom: 3 }
```

`lat`/`lon` set an absolute center; `x`/`y` nudge by a fraction of the window (+y = up); `zoom` divides the default width; `minLen` drops lines shorter than this many px (thumb scale, default 2). Then `npm run contours -- --only=<id>`.

Each place/project gets `<id>.svg` (16:9, 3840 x 2160, project pages) and `<id>-thumb.svg` (16:10, 960 x 600, cards). Lines at the same elevation merge into one `<path data-elev>`, so `--t` (stroke color) and index contours come from real elevation. Each file starts w/ a header recording source, CRS, center, window, crop and thinning settings. Budgets are 600 KB (full) and 300 KB (thumb); the script warns above them and `npm run verify` fails.

If an adjusted window is less than 75% inside the dataset, or ends up w/ fewer than 3 contour levels, no SVG is written (stale ones are deleted) and the reason goes in `src/assets/contours/fallbacks.json`. That tile then uses generated contours.

`npm run verify` checks every job has both outputs (or a recorded fallback), that they match current settings and budgets, and that every shape has `data-elev`. SVGs over 2 MB are never inlined (`src/lib/contour-files.ts`). `src/assets/contours/archive/` is ignored.

### Any Other File

Drop a `.svg` or `.png` into `src/assets/contours/` and set `contours: file.svg` in a project's frontmatter (wins over `contourSource`). SVGs get hard-coded fill/stroke, scripts and full-canvas background rects stripped, then follow the theme. `data-elev="1234"` on each line gives true elevation coloring, otherwise `--t` follows document order. PNGs should be lines on a transparent background (or white on black w/ `contoursMask: luminance`), drawn as a CSS mask over a `--line-lo` to `--line-hi` gradient.

## Media

Covers and gallery images live under `public/media/` (`projects/<slug>/` and `reflections/<slug>/`); PDFs and essay figures sit at the `public/media/` root and in `public/media/figures/`. `npm run media` fetches Framer images and rewrites frontmatter to local paths. Empty `media` `alt`s fall back to `<title>, figure N` on works and `<title>, image N` on reflections; reflection covers are decorative (`alt=""`).

## Bilingual Labels

`<BiLabel label="project" />` or `<BiLabel en="Height" vi="Chiều Cao" layout="stacked" order="vi-first" uppercase />`.
Pairs live in `src/i18n/labels.ts`.

## Deploy (GitHub Pages)

`astro.config.mjs` sets `SITE` to https://tessavu.com and `BASE` to `'/'`; `public/CNAME` holds the domain. Repo Settings > Pages > Source: GitHub Actions, then push to `main`; `.github/workflows/deploy.yml` uses `withastro/action@v5.1.0`. Internal links go through `withBase()`, so switching to a project-site `BASE` later only needs the config change.

## Future Todo List

- Update media and alt text.
- Update versions of dependencies (Astro, Node, etc.)
