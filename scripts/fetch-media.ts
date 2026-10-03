/**
 * Download every remote image in project/reflection frontmatter (`cover:` and `media:`) into public/media/<collection>/<slug>/ and rewrite frontmatter to local paths.
 * Re-running skips files already downloaded
 *
 *   npm run media              # download + rewrite
 *   npm run media -- --dry-run # list what would be downloaded
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const dryRun = process.argv.includes('--dry-run');
const collections = ['projects', 'reflections'];
let downloaded = 0;
let skipped = 0;

for (const col of collections) {
  const dir = join('src', 'content', col);
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const slug = f.replace(/\.md$/, '');
    const path = join(dir, f);
    let text = readFileSync(path, 'utf8');
    const urls = [
      ...new Set([...text.matchAll(/https:\/\/framerusercontent\.com\/images\/[^\s"')]+/g)].map((m) => m[0])),
    ];
    if (!urls.length) continue;
    const outDir = join('public', 'media', col, slug);
    if (!dryRun) mkdirSync(outDir, { recursive: true });
    for (const [i, url] of urls.entries()) {
      const ext = extname(new URL(url).pathname) || '.png';
      const name = `${String(i + 1).padStart(2, '0')}${ext}`;
      const local = `/media/${col}/${slug}/${name}`;
      const file = join(outDir, name);
      if (dryRun) {
        console.log(`${url}\n  -> public${local}`);
        continue;
      }
      if (!existsSync(file)) {
        const res = await fetch(url);
        if (!res.ok) {
          console.warn(`! ${res.status} ${url} (${f})`);
          continue;
        }
        writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        downloaded++;
      } else skipped++;
      text = text.replaceAll(url, local);
    }
    if (!dryRun) writeFileSync(path, text);
    console.log(`${col}/${slug}: ${urls.length} image(s)`);
  }
}
console.log(dryRun ? 'Dry run, nothing written.' : `Downloaded ${downloaded}, already present ${skipped}.`);
