// The motion proof sheet: every button, link and arrow motion of global.css side by side, in this site's colours and
// fonts (src/pages/beweging.astro), to choose one combination for src/design.ts (CLAUDE.md, "Beweging van knoppen en
// links"). Builds the site with the sheet into werk/beweging/dist (the real dist/ stays as it is), saves
// werk/beweging/proefblad.png (each row at rest, halfway through the hover of its first element, and at its end),
// and serves the page so you can hover and Tab through it yourself. Stop with Ctrl+C.
//
// Usage, from the project root:
//   npm run motion               build, sheet, serve and open the page
//   npm run motion -- --no-serve build and sheet only
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { launchChrome, serveDist, sleep } from './lib/browser.mjs';

const serve = !process.argv.includes('--no-serve');
const out = join('werk', 'beweging');
const dist = join(out, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

console.log('Building the site with the proof sheet …');
execFileSync('npx', ['astro', 'build', '--outDir', dist], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, VEXIO_MOTION: '1' } });

const server = await serveDist(dist);
const browser = await launchChrome();
const page = await browser.newPage();
// The site's Content-Security-Policy blocks the <style> this tool adds: bypass it here only (qa.mjs keeps it).
await page.setBypassCSP(true);
await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
await page.goto(`${server.url}/beweging`, { waitUntil: 'load' });
await sleep(500);
// The proof sheet shows the hover itself: no entrance animation in the way.
await page.addStyleTag({ content: '[data-entrance]{opacity:1!important;transform:none!important}' });

const rows = await page.$$('[data-row]');
const tiles = [];
for (const row of rows) {
  const name = await row.evaluate((element) => element.dataset.row);
  await page.mouse.move(0, 0);
  await sleep(700);
  const rest = await row.screenshot();
  // A row with nothing to hover (the icon weights) gets one tile: hovering it would show the same picture three times.
  const target = await row.$('a, button');
  if (!target) {
    tiles.push({ name, shots: [rest] });
    continue;
  }
  await target.hover();
  await sleep(160);
  const midway = await row.screenshot();
  await sleep(700);
  const hover = await row.screenshot();
  tiles.push({ name, shots: [rest, midway, hover] });
}
await browser.close();

// One sheet: per row at rest, halfway through the motion, and at its end, and a single tile for a row that has
// nothing to hover. Several motions end the same (a full button), so the middle column is where they differ; the
// page itself shows them moving.
const column = 640;
const width = column * 3 + 40;
const pieces = [];
let top = 0;
for (const { shots } of tiles) {
  const images = await Promise.all(shots.map((buffer) => sharp(buffer).resize({ width: column }).toBuffer({ resolveWithObject: true })));
  images.forEach((image, index) => pieces.push({ input: image.data, left: index * (column + 20), top }));
  top += Math.max(...images.map((image) => image.info.height)) + 16;
}
const sheet = join(out, 'proefblad.png');
await sharp({ create: { width, height: top, channels: 3, background: '#ffffff' } }).composite(pieces).png().toFile(sheet);
console.log(`✓ ${sheet}: ${tiles.length} rows, at rest, halfway and hovered`);

if (!serve) {
  server.close?.();
  process.exit(0);
}
const url = `${server.url}/beweging`;
console.log(`✓ ${url}: hover and Tab through it, then set your choice in src/design.ts. Stop with Ctrl+C.`);
try {
  execFileSync('open', [url]);
} catch {}
