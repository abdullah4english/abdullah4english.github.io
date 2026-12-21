import type { Catalog, Goal, Level, Resource, Story, StoryFile } from './types';

/** Data files live in the site root (they are shared with the main site). */
const ROOT = '/';
let catalog: Catalog | null = null;
const storyCache = new Map<string, Story[]>();

async function getJSON<T>(path: string): Promise<T> {
  const r = await fetch(ROOT + path.replace(/^\//, ''), { cache: 'no-cache' });
  if (!r.ok) throw new Error(`Failed to load ${path} (${r.status})`);
  return (await r.json()) as T;
}

export async function loadCatalog(): Promise<Catalog> {
  if (!catalog) catalog = await getJSON<Catalog>('library.json');
  return catalog;
}

export async function loadStories(res: Resource): Promise<Story[]> {
  if (!res.data) return [];
  const hit = storyCache.get(res.data);
  if (hit) return hit;
  const file = await getJSON<StoryFile>(res.data);
  storyCache.set(res.data, file.stories || []);
  return file.stories || [];
}

export const findGoal = (c: Catalog, id?: string): Goal | undefined => c.goals.find((g) => g.id === id);
export const findLevel = (g: Goal, id?: string): Level | undefined => g.levels.find((l) => l.id === id);
export const findResource = (l: Level, id?: string): Resource | undefined => l.resources.find((r) => r.id === id);

/** Absolute URL for a media path stored in the data files. */
export const media = (p?: string): string => (p ? (/^(https?:)?\//.test(p) ? p : ROOT + p) : '');
