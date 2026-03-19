import { getCollection, type CollectionEntry } from 'astro:content';
import { withBase } from './paths.ts';
import type { SkillId } from '../data/skills.ts';

/** Published projects, newest first (drafts visible in dev) */
export async function getProjects(): Promise<CollectionEntry<'projects'>[]> {
  const all = await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.date.localeCompare(a.data.date) || b.data.index - a.data.index);
}

/** Projects per skill, for skill filter */
export function skillCounts(projects: CollectionEntry<'projects'>[]): Partial<Record<SkillId, number>> {
  const counts: Partial<Record<SkillId, number>> = {};
  for (const p of projects) for (const s of p.data.skills) counts[s] = (counts[s] ?? 0) + 1;
  return counts;
}

export async function getReflections(): Promise<CollectionEntry<'reflections'>[]> {
  const all = await getCollection('reflections', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.started.localeCompare(a.data.started));
}

/** Remote URLs pass through, "/media/..." (after `npm run media`) gets base path */
export function mediaSrc(src: string): string {
  return /^https?:\/\//.test(src) ? src : withBase(src);
}
