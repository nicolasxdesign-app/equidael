// SEO and GEO checks for tools/qa.mjs (CLAUDE.md, "SEO en GEO"): per page what Google, link previews and AI
// assistants read in the head, and for the whole site the files they ask for.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

/** Runs in the page: the facts the checks below need. */
export function headFacts() {
  const meta = (selector) => document.querySelector(selector)?.getAttribute('content') ?? '';
  return {
    title: document.title,
    description: meta('meta[name="description"]'),
    robots: meta('meta[name="robots"]'),
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
    ogImage: meta('meta[property="og:image"]'),
    lang: document.documentElement.lang,
    headings: [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')]
      .filter((heading) => heading.getClientRects().length)
      .map((heading) => ({ level: Number(heading.tagName[1]), text: heading.textContent.trim().slice(0, 50) })),
    jsonLd: [...document.querySelectorAll('script[type="application/ld+json"]')].map((script) => script.textContent),
  };
}

/** Per page. `add(level, message)` records a finding. */
export function checkPageSeo(facts, add) {
  const noindex = /noindex/.test(facts.robots);

  if (!facts.title.trim()) add('errors', 'no <title>');
  else if (facts.title.length > 60) add('warnings', `title of ${facts.title.length} characters (max 60): "${facts.title}"`);
  if (!facts.description.trim()) add('warnings', 'no meta description');
  else if (!noindex && (facts.description.length < 70 || facts.description.length > 160)) {
    add('warnings', `meta description of ${facts.description.length} characters (70 to 160 reads best in Google)`);
  }
  if (!facts.lang) add('errors', 'no lang on <html>');
  if (!noindex && !facts.canonical) add('errors', 'no canonical link');

  const h1 = facts.headings.filter((heading) => heading.level === 1);
  if (h1.length !== 1) add('errors', `${h1.length} visible h1's (exactly one per page)`);
  for (let index = 1; index < facts.headings.length; index++) {
    const [before, heading] = [facts.headings[index - 1], facts.headings[index]];
    if (heading.level > before.level + 1) {
      add('warnings', `heading jumps from h${before.level} to h${heading.level} at "${heading.text}"`);
      break;
    }
  }

  const nodes = [];
  for (const text of facts.jsonLd) {
    try {
      const data = JSON.parse(text);
      nodes.push(...(data['@graph'] ?? [data]));
    } catch (error) {
      add('errors', `structured data is not valid JSON: ${error.message}`);
    }
  }
  if (!noindex && !nodes.length) add('errors', 'no structured data (Base.astro writes it on every indexable page)');
  const business = nodes.find((node) => String(node['@id'] ?? '').endsWith('#business'));
  if (nodes.length && !business) add('errors', 'structured data without the business (#business)');
  if (business) {
    const missing = ['name', 'address', 'url'].filter((field) => !business[field]);
    // The phone number may be left out (phone('') in site.config.ts), but there must be a way to reach the business.
    if (!business.telephone && !business.email) missing.push('telephone or email');
    if (missing.length) add('errors', `business in structured data misses ${missing.join(', ')}`);
  }
}

/** Once for the site: the entity facts Google and AI assistants use to recognise the business (site.config.ts). */
export function checkEntity(byPage, add) {
  for (const facts of byPage.values()) {
    for (const text of facts.jsonLd) {
      let nodes;
      try {
        const data = JSON.parse(text);
        nodes = data['@graph'] ?? [data];
      } catch {
        continue;
      }
      const business = nodes.find((node) => String(node['@id'] ?? '').endsWith('#business'));
      if (!business) continue;
      if (!business.sameAs) add('warnings', 'no sameAs: add the Google Business Profile and social profiles to site.config.ts');
      if (!business.areaServed) add('warnings', 'no areaServed: add the municipalities the business works in to site.config.ts');
      if (!business.geo) add('warnings', 'no geo: add the coordinates of the address to site.config.ts');
      return;
    }
  }
}

/** Titles and descriptions that more than one page shares. */
export function checkDuplicates(byPage, add) {
  for (const field of ['title', 'description']) {
    const seen = new Map();
    for (const [path, facts] of byPage) {
      const value = facts[field].trim();
      if (!value) continue;
      if (!seen.has(value)) seen.set(value, []);
      seen.get(value).push(path);
    }
    for (const [value, paths] of seen) {
      if (paths.length > 1) add('warnings', `same ${field} on ${paths.join(', ')}: "${value.slice(0, 60)}"`);
    }
  }
}

// The starter's placeholder favicon: a grey square. Replace it with npm run icons.
const PLACEHOLDER_FAVICON = '49f33ecd726af6b6e44fdc6074de443f';

/** The files outside the pages that browsers, Google and AI assistants ask for. */
export function checkSiteFiles(dist, add) {
  const read = (file) => (existsSync(join(dist, file)) ? readFileSync(join(dist, file), 'utf8') : null);
  const md5 = (file) => createHash('md5').update(readFileSync(join(dist, file))).digest('hex');

  if (!existsSync(join(dist, 'favicon.ico'))) add('warnings', 'no favicon.ico, no PNG icons, no app icons: run npm run icons');
  if (existsSync(join(dist, 'favicon.svg')) && md5('favicon.svg') === PLACEHOLDER_FAVICON) {
    add('warnings', "favicon.svg is still the starter's placeholder: run npm run icons");
  }
  if (!['og-image.png', 'og-image.jpg'].some((file) => existsSync(join(dist, file)))) {
    add('warnings', 'no og-image: shared links show no picture (npm run og)');
  }
  // Until go-live, link previews point to the pages.dev address (site.config.ts → previewUrl): right while the domain
  // still serves the old site, wrong once it serves this one.
  const home = read('index.html') ?? '';
  const canonical = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const shared = home.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
  if (canonical && shared && new URL(canonical).host !== new URL(shared).host) {
    add('warnings', `link previews point to ${new URL(shared).host}, not ${new URL(canonical).host}: empty previewUrl in site.config.ts at go-live`);
  }
  const robots = read('robots.txt');
  if (!robots) add('errors', 'no robots.txt');
  else if (!/Sitemap:/.test(robots)) add('errors', 'robots.txt names no sitemap');
  if (!read('sitemap-index.xml')) add('errors', 'no sitemap-index.xml');
  const llms = read('llms.txt');
  if (!llms) add('warnings', 'no llms.txt (src/pages/llms.txt.ts)');
  else if (/TODO|voorbeeld\.be/.test(llms)) add('warnings', 'llms.txt still holds placeholder facts: fill in site.config.ts');
  const manifest = read('site.webmanifest');
  if (manifest && !JSON.parse(manifest).icons?.length) add('warnings', 'site.webmanifest has no icons: run npm run icons');
}
