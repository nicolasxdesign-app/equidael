// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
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
  // Content-Security-Policy (QA 16-12-2026): Astro hashes its own scripts and styles at every build and writes them in a
  // <meta http-equiv="content-security-policy">. No 'unsafe-inline' for scripts. The is:inline blocks in the <head>
  // (Base.astro, PageTransitions.astro) Astro does not hash: their hashes are below, and cspCheck() stops the build
  // when one changed (new hash in the message). style-src-attr 'unsafe-inline': the style="--i: …" attributes of the
  // entrances and buttons. frame-ancestors cannot go in a meta: X-Frame-Options in public/_headers does that.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://forms.vexio.be",
        "frame-src https://challenges.cloudflare.com",
        "form-action 'self' https://forms.vexio.be",
        "base-uri 'self'",
        "object-src 'none'",
      ],
      scriptDirective: {
        resources: ["'self'", 'https://challenges.cloudflare.com'],
        hashes: [
          'sha256-/x7W7R75k8Roq0WaVRQX9blP4OufE5xbAdzklGxsgpw=', // Base.astro: html.js
          'sha256-V9oT23upAEtIuYTSaDkk7jE/71mYq6hmv/WkLcyoLn4=', // PageTransitions.astro (with page/hero from design.ts)
        ],
      },
      styleDirective: {
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
        hashes: ['sha256-BvDSBHtKFWWeH4etWSW1KtNVT2b2OZHLq4QCwYUG7vY='], // PageTransitions.astro: @view-transition
      },
    },
  },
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
    cspCheck(),
    sitemap({
      filter: (page) => !page.includes('/voorstel') && !page.includes('/beweging'),
      ...(multilingual && {
        i18n: { defaultLocale, locales: Object.fromEntries(site.languages.map((locale) => [locale, htmlLang[locale]])) },
      }),
    }),
  ],
});

/** After the build: every inline <script> and <style> in dist/ must have its hash in the page's CSP, or the browser
 *  blocks it on the live site. Stops the build with the missing hash, to add in security.csp above. */
function cspCheck() {
  return {
    name: 'csp-check',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = dir.pathname;
        const missing = new Set();
        const pages = readdirSync(root, { recursive: true }).filter((file) => String(file).endsWith('.html'));
        for (const file of pages) {
          const html = readFileSync(root + file, 'utf8');
          const policy = html.match(/<meta http-equiv="content-security-policy" content="([^"]*)"/i)?.[1];
          if (!policy) continue; // a redirect stub
          for (const [, tag, attrs, body] of html.matchAll(/<(script|style)([^>]*)>([\s\S]*?)<\/\1>/g)) {
            if (/\bsrc=|application\/ld\+json/.test(attrs) || !body) continue;
            const hash = `sha256-${createHash('sha256').update(body).digest('base64')}`;
            if (!policy.includes(`'${hash}'`)) missing.add(`${tag} in ${file}: '${hash}'`);
          }
        }
        if (missing.size) throw new Error(`CSP: inline code without a hash in security.csp (astro.config.mjs):\n- ${[...missing].join('\n- ')}`);
      },
    },
  };
}
