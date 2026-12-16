// The style sheet of this client (src/pages/huisstijl.astro): the chosen colours with their contrast, the type per
// role, the buttons and labels, links, arrows, icons, shape and motion on one page, for the design gate (CLAUDE.md,
// "Huisstijlblad"). Puts the page (tools/huisstijl-page.astro) in src/pages for one build into werk/huisstijl/dist and
// removes it again (the real dist/ and the site stay as they are), saves
// werk/huisstijl/huisstijl-desktop.png and huisstijl-mobiel.png (the whole page), and serves it so you can hover the
// buttons and links. Stop with Ctrl+C.
//
// Usage, from a client repo or the starter:
//   npm run huisstijl               build, two images, serve and open the page
//   npm run huisstijl -- --no-serve build and images only
//   npm run huisstijl -- --variant=a  images as huisstijl-a-desktop.png …, to keep the sheet of one of the two styles
//                                     at the design gate while the tokens of the other go in (vexio-ontwerp, 4b)
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { launchChrome, serveDist, sleep, VIEWPORTS } from './lib/browser.mjs';

const serve = !process.argv.includes('--no-serve');
const variant = process.argv.find((arg) => arg.startsWith('--variant='))?.slice(10).replace(/[^a-z0-9-]/gi, '');
const out = join('werk', 'huisstijl');
const dist = join(out, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

console.log('Building the site with the style sheet …');
const route = join('src', 'pages', 'huisstijl.astro');
copyFileSync(join('tools', 'huisstijl-page.astro'), route);
try {
  execFileSync('npx', ['astro', 'build', '--outDir', dist], { stdio: ['ignore', 'ignore', 'inherit'] });
} finally {
  rmSync(route, { force: true });
}

const server = await serveDist(dist);
const browser = await launchChrome();
const page = await browser.newPage();
for (const [name, viewport] of [['desktop', VIEWPORTS.desktop], ['mobiel', VIEWPORTS.mobile]]) {
  await page.setViewport(viewport);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`${server.url}/huisstijl`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await sleep(400);
  const file = join(out, `huisstijl-${variant ? `${variant}-` : ''}${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  console.log(`✓ ${file}`);
}
// Contrast below 4.5:1, as the sheet measured it.
const low = await page.evaluate(() => [...document.querySelectorAll('[data-pair]')].filter((el) => el.querySelector('[data-ratio]').textContent.includes('✗')).map((el) => `${el.dataset.pair.replace('|', ' op ')}: ${el.querySelector('[data-ratio]').textContent.replace(' ✗', '')}`));
if (low.length) console.log(`! contrast below 4.5:1: ${low.join('; ')} (fine for a colour that never carries text on that ground)`);
await browser.close();

if (!serve) {
  server.close?.();
  process.exit(0);
}
const url = `${server.url}/huisstijl`;
console.log(`✓ ${url}: hover the buttons and links. Stop with Ctrl+C.`);
try {
  execFileSync('open', [url]);
} catch {}
