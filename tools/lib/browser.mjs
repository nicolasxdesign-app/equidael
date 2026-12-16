// Shared helpers for tools/qa.mjs and tools/shot.mjs: the local Chrome through puppeteer-core, the two test
// viewports, a static server that serves dist/ the way Cloudflare Pages does, and scrolling that lets scroll
// animations play.
//
// Why headless Chrome and not the Browser pane: a hidden pane slows animations down to a few frames per second, so
// GSAP and entrance animations never finish, and headless Chrome with --window-size renders wider than a phone.
// setViewport gives an exact 390 px.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import puppeteer from 'puppeteer-core';

export const VIEWPORTS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1 },
  mobile: { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
};

export const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

const CHROME_PATHS = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

export function launchChrome(args = []) {
  const executablePath = CHROME_PATHS.find((path) => existsSync(path));
  if (!executablePath) throw new Error('No Chrome found: install Google Chrome or set CHROME_PATH.');
  return puppeteer.launch({ executablePath, headless: true, args: ['--hide-scrollbars', ...args] });
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
};

/** Serves dist/ like Cloudflare Pages: / → index.html, /privacy → privacy.html, anything else → 404.html with
 *  status 404. Own server instead of `astro preview`, which runs as a background service in agent sessions. */
export function serveDist(dir = 'dist') {
  const root = resolve(dir);
  if (!existsSync(join(root, 'index.html'))) throw new Error(`${dir}/index.html not found: run npm run build first.`);
  const server = createServer((request, response) => {
    let path;
    try {
      path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    } catch {
      path = '/';
    }
    const candidates = path.endsWith('/') ? [`${path}index.html`] : [path, `${path}.html`, `${path}/index.html`];
    for (const candidate of candidates) {
      const file = normalize(join(root, candidate));
      if (!file.startsWith(root + sep)) continue;
      if (existsSync(file) && statSync(file).isFile()) {
        response.writeHead(200, { 'Content-Type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' });
        createReadStream(file).pipe(response);
        return;
      }
    }
    const notFound = join(root, '404.html');
    response.writeHead(404, { 'Content-Type': TYPES['.html'] });
    if (existsSync(notFound)) createReadStream(notFound).pipe(response);
    else response.end('Not found');
  });
  return new Promise((ready) => {
    server.listen(0, '127.0.0.1', () => {
      ready({
        url: `http://127.0.0.1:${server.address().port}`,
        close: () => {
          server.closeAllConnections();
          return new Promise((closed) => server.close(closed));
        },
      });
    });
  });
}

/** Scrolls from top to bottom in steps of 85% of the viewport, so scroll-triggered animations and lazy images
 *  load, and calls onStep after each step has settled. The height is read again at every step, because pinned
 *  sections make the page longer while it scrolls. 'instant' bypasses scroll-behavior: smooth. */
export async function scrollThrough(page, { settle = 600, onStep } = {}) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await sleep(settle);
  for (let step = 0; step < 200; step++) {
    if (onStep) await onStep(step);
    const atEnd = await page.evaluate(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= max - 2) return true;
      window.scrollTo({ top: Math.min(window.scrollY + Math.round(window.innerHeight * 0.85), max), behavior: 'instant' });
      return false;
    });
    if (atEnd) return;
    await sleep(settle);
  }
}
