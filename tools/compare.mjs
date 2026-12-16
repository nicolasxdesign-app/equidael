// All client sites side by side, to see where a new site would look like the others (CLAUDE.md, "Ontwerp").
// For every client in ~/Documents/Vexio/klanten with a build (dist/), and for the site this runs in:
//   - the homepage's first screen on a laptop (1440×900) and on a phone (390×844), and the whole homepage as a strip;
//   - what makes the look: mode, nav, fonts, hovers, buttons (voice and shape), gems, colours, radius, and the rhythm of the
//     homepage (light, dark, photo bands; a panel that fills most of a band counts as the band) read from the built
//     page.
// Writes werk/vergelijk/blad.png (the sheet) and werk/vergelijk/overzicht.md (the facts as a table). Look at both
// before designing a new site, and again before delivering it: it must not read as one of these.
//
// Usage, from a client repo or the starter:
//   npm run compare               every client with a dist/ (build a client first if its row says "no build")
//   npm run compare -- --only=a,b only these clients (folder names), plus this site
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import sharp from 'sharp';
import { launchChrome, scrollThrough, serveDist, sleep } from './lib/browser.mjs';
import { FUNCTIONAL_GEMS, designMode, fontFamilies, gemsOf, motionOf, navOrigin, uiOf } from './lib/variety.mjs';
import { heroFacts, pageMotionOf } from './lib/direction.mjs';

const args = process.argv.slice(2);
const only = args.find((arg) => arg.startsWith('--only='))?.slice(7).split(',').filter(Boolean);
const here = realpathSync('.');
const klanten = join(homedir(), 'Documents', 'Vexio', 'klanten');
const out = join('werk', 'vergelijk');
mkdirSync(out, { recursive: true });

// This site first (unless it is the starter, which has no look of its own yet), then every client.
const isStarter = JSON.parse(readFileSync('package.json', 'utf8')).name === 'vexio-starter';
const sites = [];
if (!isStarter) sites.push({ name: `${basename(here)} (deze site)`, dir: here, self: true });
if (existsSync(klanten)) {
  for (const entry of readdirSync(klanten)) {
    const dir = realpathSync(join(klanten, entry));
    if (dir === here || !statSync(dir).isDirectory() || !existsSync(join(dir, 'src', 'styles', 'theme.css'))) continue;
    if (only && !only.includes(entry)) continue;
    sites.push({ name: entry, dir });
  }
}

/** Colour tokens, radius and the facts from the sources. */
function sourceFacts(dir) {
  const theme = readFileSync(join(dir, 'src', 'styles', 'theme.css'), 'utf8');
  const token = (name) => theme.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim() ?? '';
  const motion = motionOf(dir);
  const ui = uiOf(dir);
  return {
    mode: designMode(dir) || '?',
    nav: navOrigin(dir) ?? '?',
    fonts: fontFamilies(dir).join(' + ') || '?',
    motion: motion ? `${motion.button} + ${motion.link} + ${motion.arrow}` : 'eigen',
    buttons: ui ? `${ui.ui} + ${ui.shape}` : 'eigen',
    gems: gemsOf(dir).filter((gem) => !FUNCTIONAL_GEMS.has(gem)).join(', ') || '-',
    page: pageMotionOf(dir),
    canvas: token('color-canvas'),
    accent: token('color-accent'),
    radius: `${token('radius-cards') || '?'} / ${token('radius-small') || '?'}`,
  };
}

/**
 * Read in the page: the bands of the homepage from top to bottom, and how the headings are emphasised. A panel that
 * fills most of a band counts as the band: a navy block inside the page margins sits in a light section, but reads as
 * a dark band.
 */
function pageFacts() {
  // Any computed colour as sRGB 0–255 and alpha 0–1, by painting it on one pixel: an opacity modifier computes to
  // oklab(… / 0.05) and color-mix to color(srgb …), whose numbers are not 0–255 channels.
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (colour) => {
    pixel.clearRect(0, 0, 1, 1);
    pixel.fillStyle = 'transparent';
    pixel.fillStyle = colour;
    pixel.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  };
  const luminance = (colour) => {
    const { r, g, b } = rgba(colour);
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  };
  // A background that shows as a surface; a faint tint (less than half opaque) lets the colour under it through.
  const filled = (element) => rgba(getComputedStyle(element).backgroundColor).a >= 0.5;
  const backgroundOf = (element) => {
    for (let node = element; node; node = node.parentElement) if (filled(node)) return getComputedStyle(node).backgroundColor;
    return 'rgb(255,255,255)';
  };
  // The colour a visitor sees in the band: that of the innermost filled element covering at least 60% of it, or else
  // the band's own background.
  const surfaceOf = (band, box) => {
    let surface = band;
    for (const node of band.querySelectorAll('*')) {
      const r = node.getBoundingClientRect();
      if (r.width * r.height >= box.width * box.height * 0.6 && filled(node)) surface = node;
    }
    return backgroundOf(surface);
  };
  const main = document.querySelector('main') ?? document.body;
  const bands = [...main.children]
    .filter((element) => element.getBoundingClientRect().height > 120 && getComputedStyle(element).display !== 'none')
    .map((element) => {
      const box = element.getBoundingClientRect();
      const media = [...element.querySelectorAll('img, video, picture')].reduce((area, item) => {
        const r = item.getBoundingClientRect();
        return area + r.width * r.height;
      }, 0);
      const photo = media > box.width * box.height * 0.45;
      const dark = luminance(surfaceOf(element, box)) < 0.35;
      return photo ? 'F' : dark ? 'D' : 'L';
    });
  const headings = [...document.querySelectorAll('h1, h2')];
  // Italic as it shows, read from the computed style like heroFacts (direction.mjs), not from the tags: an <em> set
  // upright in colour is not italic, a <span class="italic"> is. A small line inside a heading does not count: only
  // parts at least 70% of the heading's largest size.
  const italic = (heading) => {
    const parts = [heading, ...heading.querySelectorAll('*')].filter((element) => element.textContent.trim());
    const size = (element) => parseFloat(getComputedStyle(element).fontSize);
    const largest = Math.max(...parts.map(size));
    return parts.some((element) => size(element) >= largest * 0.7 && getComputedStyle(element).fontStyle !== 'normal');
  };
  const emphasised = headings.filter(italic).length;
  const upper = headings.filter((h) => getComputedStyle(h).textTransform === 'uppercase').length;
  const h1 = document.querySelector('h1');
  const h1Box = h1?.getBoundingClientRect();
  return {
    rhythm: bands.join(''),
    emphasis: headings.length ? `${emphasised}/${headings.length} cursief${upper ? `, ${upper} kapitalen` : ''}` : '-',
    h1: h1 ? `${Math.round(parseFloat(getComputedStyle(h1).fontSize))}px, ${h1Box.left + h1Box.width / 2 > innerWidth * 0.4 && h1Box.left > innerWidth * 0.2 ? 'midden' : 'links'}` : '-',
  };
}

const browser = await launchChrome();
const rows = [];
for (const site of sites) {
  const facts = sourceFacts(site.dir);
  if (!existsSync(join(site.dir, 'dist', 'index.html'))) {
    rows.push({ ...site, facts, missing: true });
    console.log(`- ${site.name}: no build (npm run build there first)`);
    continue;
  }
  const server = await serveDist(join(site.dir, 'dist'));
  const shots = {};
  let page = await browser.newPage();
  // The site's Content-Security-Policy blocks the <style> this tool adds: bypass it here only (qa.mjs keeps it).
  await page.setBypassCSP(true);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const hide = '[data-demo-badge]{display:none!important}';
  for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
    await page.goto(`${server.url}/`, { waitUntil: 'load', timeout: 60_000 }).catch(() => {});
    await page.addStyleTag({ content: hide });
    await sleep(600);
    shots[name] = await page.screenshot({ captureBeyondViewport: false });
  }
  // The whole homepage, for its rhythm: scrolled through, so lazy photos are in.
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(`${server.url}/`, { waitUntil: 'load', timeout: 60_000 }).catch(() => {});
  await page.addStyleTag({ content: hide });
  await scrollThrough(page, { settle: 120 }).catch(() => {});
  await page.evaluate(() => scrollTo(0, 0));
  await sleep(400);
  Object.assign(facts, await page.evaluate(pageFacts));
  const hero = await page.evaluate(heroFacts);
  facts.hero = hero ? hero.fingerprint : '-';
  const height = Math.min(await page.evaluate(() => document.documentElement.scrollHeight), 14000);
  shots.strip = await page.screenshot({ clip: { x: 0, y: 0, width: 1440, height }, captureBeyondViewport: true });
  await page.close();
  server.close?.();
  rows.push({ ...site, facts, shots });
  console.log(`✓ ${site.name}`);
}
await browser.close();

// The sheet: per site a label, the laptop screen, the phone screen and the whole page as a narrow strip.
const W = { label: 300, desktop: 720, phone: 200, strip: 130, gap: 16 };
const H = 450;
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const pieces = [];
let top = 0;
for (const row of rows) {
  const f = row.facts;
  const lines = [
    [row.name, 22, 700],
    [`${f.mode} · ${f.fonts}`, 14, 400],
    [`nav ${f.nav}`, 14, 400],
    [`hovers ${f.motion}`, 14, 400],
    [`knoppen ${f.buttons}`, 14, 400],
    [`gems ${f.gems.length > 60 ? `${f.gems.slice(0, 57)}…` : f.gems}`, 14, 400],
    [`overgang ${f.page}`, 14, 400],
    [`kleur ${f.canvas} / ${f.accent}`, 14, 400],
    [`radius ${f.radius}`, 14, 400],
    [`banden ${f.rhythm ?? '-'}`, 14, 400],
    [`hero ${f.hero ?? '-'}`, 14, 400],
    [`koppen ${f.emphasis ?? '-'}; h1 ${f.h1 ?? '-'}`, 14, 400],
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W.label}" height="${H}"><rect width="100%" height="100%" fill="${row.self ? '#fff4d6' : '#ffffff'}"/>${lines
    .map(([text, size, weight], index) => `<text x="12" y="${36 + index * 30}" font-family="Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="#222">${escape(text)}</text>`)
    .join('')}</svg>`;
  pieces.push({ input: Buffer.from(svg), left: 0, top });
  if (!row.missing) {
    const [desktop, phone, strip] = await Promise.all([
      sharp(row.shots.desktop).resize({ width: W.desktop, height: H, fit: 'cover', position: 'top' }).toBuffer(),
      sharp(row.shots.phone).resize({ width: W.phone, height: H, fit: 'cover', position: 'top' }).toBuffer(),
      sharp(row.shots.strip).resize({ width: W.strip, height: H, fit: 'contain', position: 'top', background: '#ffffff' }).toBuffer(),
    ]);
    let left = W.label + W.gap;
    for (const [input, width] of [[desktop, W.desktop], [phone, W.phone], [strip, W.strip]]) {
      pieces.push({ input, left, top });
      left += width + W.gap;
    }
  }
  top += H + W.gap;
}
const width = W.label + W.desktop + W.phone + W.strip + W.gap * 4;
await sharp({ create: { width, height: Math.max(top, 1), channels: 3, background: '#d9d9d9' } }).composite(pieces).png().toFile(join(out, 'blad.png'));

const table = [
  '| Site | Hero | Modus | Lettertype | Nav | Hovers | Knoppen | Gems | Overgang | Kleur (canvas / accent) | Radius | Banden | Koppen | h1 |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...rows.map(({ name, facts: f, missing }) =>
    `| ${name} | ${f.hero ?? '-'} | ${f.mode} | ${f.fonts} | ${f.nav} | ${f.motion} | ${f.buttons} | ${f.gems} | ${f.page} | ${f.canvas} / ${f.accent} | ${f.radius} | ${missing ? 'geen build' : f.rhythm} | ${f.emphasis ?? '-'} | ${f.h1 ?? '-'} |`,
  ),
];
// The page backgrounds at a glance: pure white, off-white (light but not white: cream, bone, warm grey), dark or other.
const luminance = (hex) => {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(match[1].slice(at, at + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const backgrounds = { wit: 0, 'bijna wit': 0, 'crème of warm': 0, donker: 0, anders: 0 };
// Near-white: every channel at F7 or more and hardly any tint (#FAFAFA); cream: light, with a tint (#F3EDE5).
const nearWhite = (hex) => {
  const channels = [0, 2, 4].map((at) => parseInt(hex.trim().replace('#', '').slice(at, at + 2), 16));
  return channels.every((channel) => channel >= 0xf7) && Math.max(...channels) - Math.min(...channels) <= 3;
};
for (const { facts: f } of rows) {
  const value = luminance(f.canvas || '');
  if (value === null) backgrounds.anders++;
  else if (/^#?(fff|ffffff)$/i.test(f.canvas.trim())) backgrounds.wit++;
  else if (nearWhite(f.canvas)) backgrounds['bijna wit']++;
  else if (value > 0.8) backgrounds['crème of warm']++;
  else if (value < 0.1) backgrounds.donker++;
  else backgrounds.anders++;
}
const backgroundLine = `Achtergrond (canvas): ${Object.entries(backgrounds).filter(([, n]) => n).map(([kind, n]) => `${n} ${kind}`).join(', ')}. Wit of bijna wit is normaal, crème geen standaard: de achtergrond volgt de zaak (CLAUDE.md, "Kleur en achtergrond").`;
console.log(backgroundLine);
writeFileSync(
  join(out, 'overzicht.md'),
  `# Vergelijking van de klantsites\n\n${backgroundLine}\n\nBanden: de homepage van boven naar onder, L licht, D donker, F foto of video over de volle band. Een paneel dat het grootste deel van een band vult, telt als de band. Koppen: hoeveel h1 en h2 een cursief deel hebben (zoals het er staat, niet volgens de tag) en hoeveel in kapitalen staan.\n\n${table.join('\n')}\n`,
);
console.log(`\n✓ ${join(out, 'blad.png')} and ${join(out, 'overzicht.md')}: ${rows.length} sites`);
