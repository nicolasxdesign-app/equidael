// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import { site } from './src/site.config.ts';
import { checkSiteConfig } from './src/lib/check-config.ts';

// site.config.ts checked before every build: a wrong phone link, domain or form key stops here (src/lib/check-config.ts).
const starter = JSON.parse(readFileSync('package.json', 'utf8')).name === 'vexio-starter';
const { errors, notes } = checkSiteConfig(site, { starter });
for (const note of notes) console.warn(`site.config.ts: ${note}`);
if (errors.length) throw new Error(`site.config.ts:\n- ${errors.join('\n- ')}`);

// Languages (site.config.ts → languages). The first one has no prefix in the URL, the others get /fr/, /en/ ….
// One language = no i18n routing at all, so a Dutch-only site works exactly as before.
const [defaultLocale] = site.languages;
const multilingual = site.languages.length > 1;
const htmlLang = { nl: 'nl-BE', fr: 'fr-BE', en: 'en', de: 'de' };

export default defineConfig({
  // Canonical address from site.config.ts: used for canonical links, Open Graph URLs, robots.txt and the sitemap.
  // In demo mode the site lives on pages.dev, not yet on the client's domain (see site.config.ts → demoUrl).
  site: site.demo ? site.demoUrl : site.url,
  // Pages build as privacy.html instead of privacy/index.html, so /privacy loads directly on
  // Cloudflare Pages instead of redirecting to /privacy/ first.
  build: { format: 'file' },
  trailingSlash: 'never',
  // Page transitions (CLAUDE.md, "Paginaovergangen"): a link fetches its page as soon as the mouse is on it or it has
  // keyboard focus, so the click shows the next page at once. Phones: Base.astro on touchstart, menu.ts on a tap.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // Dev and preview port: 4321, unless the preview tooling hands out another one via PORT because another session
  // already uses it (see autoPort in .claude/launch.json).
  server: { port: Number(process.env.PORT) || 4321 },
  ...(multilingual && {
    i18n: { locales: [...site.languages], defaultLocale, routing: { prefixDefaultLocale: false } },
  }),
  vite: {
    plugins: [tailwindcss()],
  },
  // /voorstel is the demo-only proposal page (see site.config.ts → demo), /beweging the motion proof sheet (npm run
  // motion): never in the sitemap.
  // With more languages the sitemap also lists every page's translations (hreflang), as Google recommends.
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/voorstel') && !page.includes('/beweging'),
      ...(multilingual && {
        i18n: { defaultLocale, locales: Object.fromEntries(site.languages.map((locale) => [locale, htmlLang[locale]])) },
      }),
    }),
  ],
});
