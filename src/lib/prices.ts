// The price list from src/content/prijzen.yaml, in the order of the file (Astro sorts a collection by id). For a price
// section, structured data (Base.astro) and llms.txt. An empty file is skipped without asking Astro, so the build does
// not warn about an empty collection on every page.
import { readFileSync } from 'node:fs';
import { getCollection } from 'astro:content';
import type { Price } from './structured-data';

const FILE = 'src/content/prijzen.yaml';

export async function getPrices(): Promise<(Price & { id: string; groep: string })[]> {
  const order = [...readFileSync(FILE, 'utf8').matchAll(/^- id:\s*['"]?([^'"\s#]+)/gm)].map((match) => match[1]);
  if (!order.length) return [];
  const entries = await getCollection('prijzen');
  return entries
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
    .map((entry) => ({ id: entry.id, ...entry.data }));
}
