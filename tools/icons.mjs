// Favicons and app icons from the logo, every size browsers, phones and Google ask for, all in public/:
//   favicon.svg                        the mark on a rounded square (modern browsers; scales sharp)
//   favicon.ico                        16, 32 and 48 px (old browsers, and crawlers that ask for /favicon.ico)
//   favicon-96x96.png                  Google Search shows the site icon next to results; it wants a multiple of 48 px
//   apple-touch-icon.png               180×180 on a full square: iOS rounds the corners itself
//   web-app-manifest-192x192.png       Android home screen, listed in /site.webmanifest (src/pages/site.webmanifest.ts)
//   web-app-manifest-512x512.png       the same, large; the mark stays inside the safe zone, so it also works as a
//                                      maskable icon
// Base.astro links each file once it exists. Colours are tokens from src/styles/theme.css, so the icon follows the
// palette.
//
// The mark is src/assets/logo/mark.svg (the symbol), else logo.svg. Black parts drawn in currentColor take the
// foreground colour; a second colour written as var(--logo-accent, #hex) takes the value of --logo-accent in theme.css,
// and its fallback only when theme.css does not define it. A wide wordmark makes a
// poor icon: use the symbol. No logo yet? --letter makes an icon from a letter in the site's own font (rendered in
// Chrome, so no favicon.svg then: an SVG with text would fall back to the visitor's fonts).
//
// Usage, from the project root:
//   npm run icons -- [<file.svg>] [--bg=<token or CSS colour>] [--fg=<token or CSS colour>] [--out=<folder>]
//   npm run icons                                  the mark in canvas on ink
//   npm run icons -- --bg=accent --fg=on-accent    the mark in white on the accent colour
//   npm run icons -- --letter=J                    the letter J in the site font (bold), canvas on ink
//   npm run icons -- --out=/tmp/icons              try it out without touching public/
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const args = process.argv.slice(2);
const option = (name, fallback) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const letter = option('letter', '');
const out = option('out', 'public');

// Tokens from theme.css, e.g. --color-ink: #1A1A1A → { ink: '#1A1A1A' }.
const theme = readFileSync('src/styles/theme.css', 'utf8');
const tokens = Object.fromEntries([...theme.matchAll(/--color-([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
// Every custom property, for the var(--logo-accent, #hex) colours in a logo: --logo-accent: #F70905 → '#F70905'.
const properties = Object.fromEntries([...theme.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
/** A var() in the logo resolved to its value in theme.css (one level of var() inside it too), else its fallback. */
const resolveVar = (name, fallback) => {
  const value = properties[name]?.replace(/var\((--[\w-]+)(?:,\s*([^)]+))?\)/g, (_, inner, innerFallback) => properties[inner] ?? innerFallback ?? '');
  return value || fallback?.trim() || 'currentColor';
};
const colour = (value) => tokens[value] ?? value;
const bg = colour(option('bg', 'ink'));
const fg = colour(option('fg', 'canvas'));

const S = 1200; // master size; every file is scaled down from it

/** The master icon as a PNG buffer: a full square (radius 0) or rounded, with the mark at `fill` of the side. */
let master;
let source;
if (letter) {
  master = await letterMaster(letter.slice(0, 2));
  source = `the letter ${letter.slice(0, 2)}`;
} else {
  const file =
    args.find((arg) => !arg.startsWith('--')) ??
    ['src/assets/logo/mark.svg', 'src/assets/logo/logo.svg'].find((candidate) => existsSync(candidate));
  if (!file || !existsSync(file)) {
    console.error('No mark found: put it in src/assets/logo/mark.svg (or logo.svg), pass a file, or use --letter=X.');
    console.error('Usage: npm run icons -- [<file.svg>] [--bg=ink] [--fg=canvas] [--letter=X] [--out=public]');
    process.exit(1);
  }
  master = svgMaster(readFileSync(file, 'utf8'), file);
  source = file;
}

mkdirSync(out, { recursive: true });
if (!letter) writeFileSync(join(out, 'favicon.svg'), master.svg(264, 0.72));
else rmSync(join(out, 'favicon.svg'), { force: true }); // a letter icon replaces an old (placeholder) SVG

const png = async (radius, fill, size) => sharp(await master.png(radius, fill)).resize(size, size).png().toBuffer();
// Small sizes: rounded like the SVG, mark a little larger so it stays legible at 16 px.
const small = await master.png(264, 0.78);
const at = (size) => sharp(small).resize(size, size).png().toBuffer();
writeFileSync(join(out, 'favicon.ico'), ico([await at(16), await at(32), await at(48)]));
writeFileSync(join(out, 'favicon-96x96.png'), await at(96));
// Full squares: iOS and Android cut their own shape. 60% keeps the mark inside Android's maskable safe zone.
writeFileSync(join(out, 'apple-touch-icon.png'), await png(0, 0.72, 180));
writeFileSync(join(out, 'web-app-manifest-192x192.png'), await png(0, 0.6, 192));
writeFileSync(join(out, 'web-app-manifest-512x512.png'), await png(0, 0.6, 512));

await master.close?.();

console.log(`✓ ${source} → ${out}/: ${letter ? '' : 'favicon.svg, '}favicon.ico, favicon-96x96.png, apple-touch-icon.png,`);
console.log(`  web-app-manifest-192x192.png, web-app-manifest-512x512.png (${fg} on ${bg})`);

/** An SVG mark: scaled into a square with the background colour. */
function svgMaster(svg, file) {
  const root = svg.match(/<svg\b[^>]*>/i)?.[0];
  if (!root) {
    console.error(`${file} is not an SVG.`);
    process.exit(1);
  }
  const viewBox = root.match(/viewBox="([^"]+)"/i)?.[1].trim().split(/[\s,]+/).map(Number);
  const size = viewBox ?? [0, 0, parseFloat(root.match(/width="([\d.]+)/i)?.[1] ?? 'NaN'), parseFloat(root.match(/height="([\d.]+)/i)?.[1] ?? 'NaN')];
  if (size.some(Number.isNaN)) {
    console.error(`${file} has no viewBox (or width and height): cannot scale it.`);
    process.exit(1);
  }
  // A fill or stroke set on the <svg> element itself (fill="currentColor") would be lost with that element: carry
  // it over on a group around the content.
  const inherited = ['fill', 'stroke']
    .map((attribute) => root.match(new RegExp(`\\s${attribute}="([^"]+)"`))?.[0].trim() ?? '')
    .filter(Boolean)
    .join(' ');
  const content = svg.slice(svg.indexOf(root) + root.length, svg.lastIndexOf('</svg>'));
  const inner = (inherited ? `<g ${inherited}>${content}</g>` : content)
    // var(--logo-accent, #B5B7B4) → the value of --logo-accent in theme.css, or #B5B7B4 when it is not there
    .replace(/var\((--[\w-]+)(?:,\s*([^)]+))?\)/g, (_, name, fallback) => resolveVar(name, fallback))
    .replaceAll('currentColor', fg);
  const [x0, y0, w, h] = size;
  const icon = (radius, fill) => {
    const scale = (S * fill) / Math.max(w, h);
    const tx = (S - w * scale) / 2 - x0 * scale;
    const ty = (S - h * scale) / 2 - y0 * scale;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}">` +
      `<rect width="${S}" height="${S}" rx="${radius}" fill="${bg}"/>` +
      `<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${scale.toFixed(5)})">${inner}</g></svg>`
    );
  };
  return {
    svg: icon,
    png: (radius, fill) => sharp(Buffer.from(icon(radius, fill)), { density: 300 }).png().toBuffer(),
  };
}

/** A letter in the site's own font, rendered in Chrome (sharp has no access to the web font). */
async function letterMaster(text) {
  const { launchChrome } = await import('./lib/browser.mjs');
  const fonts = readFileSync('src/styles/fonts.css', 'utf8').replaceAll(
    /url\(["']?\/([^"')]+)["']?\)/g,
    (_, path) => `url("${pathToFileURL(resolve('public', path)).href}")`,
  );
  // The heading font when the site has one (npm run font --display), else the text font.
  const display = theme.match(/--font-display:\s*([^;]+);/)?.[1].trim();
  const family = (display && !display.startsWith('var(') ? display : theme.match(/--font-sans:\s*([^;]+);/)?.[1]) ?? 'sans-serif';
  const browser = await launchChrome();
  const page = await browser.newPage();
  await page.setViewport({ width: S, height: S });
  const shots = new Map();
  return {
    close: () => browser.close(),
    png: async (radius, fill) => {
      const key = `${radius}/${fill}`;
      if (!shots.has(key)) {
        await page.setContent(
          `<style>${fonts} html,body{margin:0;background:transparent}
           div{width:${S}px;height:${S}px;border-radius:${radius}px;background:${bg};color:${fg};display:grid;place-items:center;
           font:700 ${Math.round(S * fill * 1.05)}px/1 ${family};letter-spacing:-0.02em}</style><div>${text}</div>`,
          { waitUntil: 'load' },
        );
        await page.evaluate(() => document.fonts.ready);
        shots.set(key, Buffer.from(await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: S, height: S } })));
      }
      return shots.get(key);
    },
  };
}

/** An .ico file with PNG images inside (supported by every browser since IE Vista-era). */
function ico(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((image, index) => {
    const size = image.readUInt32BE(16); // PNG width from the IHDR chunk
    const entry = 6 + index * 16;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(image.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  });
  return Buffer.concat([header, ...images]);
}
