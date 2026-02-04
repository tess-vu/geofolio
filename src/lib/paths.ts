/** Prefix internal path w/ configured `base` (astro.config.mjs), works for '/' and '/repo' */
export function withBase(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.replace(/^\/+/, '');
  return `${base}/${clean}`;
}
