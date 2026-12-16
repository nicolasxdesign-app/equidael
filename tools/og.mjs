// The link preview image (Open Graph) for WhatsApp, Messenger, iMessage, Facebook, LinkedIn, Slack, mail …:
// renders og/og-image.html at 1200×630 in headless Chrome and writes public/og-image.png, or public/og-image.jpg when
// a PNG would be too heavy. Base.astro links whichever exists, as the image for every page without its own `image`.
//
// Why these limits: WhatsApp skips previews of about 300 kB and more, and every platform crops to its own shape
// (Facebook and LinkedIn 1.91:1, WhatsApp sometimes a square from the middle, iMessage a little off the edges).
// So: 1200×630, under 280 kB, and the name and the sentence well inside the edges.
//
// In demo mode (site.config.ts → demo: true) the template shows the label "Voorstel van Vexio"; once the business
// signs and demo is false, run this again and the label is gone.
//
// Usage, from the project root:
//   npm run og               render og/og-image.html to public/og-image.(png|jpg)
//   npm run og -- --out=/tmp try it out without touching public/
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { launchChrome, sleep } from './lib/browser.mjs';

const args = process.argv.slice(2);
const out = args.find((arg) => arg.startsWith('--out='))?.slice('--out='.length) ?? 'public';
const LIMIT = 280 * 1024;

const demo = /^\s*demo:\s*true\b/m.test(readFileSync('src/site.config.ts', 'utf8'));
const url = `${pathToFileURL(resolve('og/og-image.html')).href}${demo ? '?demo' : ''}`;

// The template reads theme.css and the photo from the project: file access between local files must be allowed.
const browser = await launchChrome(['--allow-file-access-from-files']);
let shot;
let overflow = [];
let headingLines = 0;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await sleep(300);
  // Text that runs past the edges, or is cut off by its own box, would be lost in every preview.
  overflow = await page.evaluate(() =>
    [...document.querySelectorAll('h1, p, .pill')]
      .filter((element) => getComputedStyle(element).display !== 'none')
      .filter((element) => {
        const box = element.getBoundingClientRect();
        return box.left < 24 || box.top < 24 || box.right > 1176 || box.bottom > 606 || element.scrollWidth > element.clientWidth + 1;
      })
      .map((element) => element.textContent.trim().slice(0, 40)),
  );
  headingLines = await page.evaluate(() => {
    const heading = document.querySelector('h1');
    return heading ? Math.round(heading.getBoundingClientRect().height / parseFloat(getComputedStyle(heading).lineHeight)) : 0;
  });
  shot = Buffer.from(await page.screenshot({ type: 'png' }));
} finally {
  await browser.close();
}

// A PNG keeps text crisp; with a photo it is often too heavy, then a JPEG.
let file = join(out, 'og-image.png');
let image = await sharp(shot).png({ palette: true, quality: 90, effort: 10 }).toBuffer();
if (image.length > LIMIT) {
  file = join(out, 'og-image.jpg');
  for (const quality of [88, 82, 76, 70]) {
    image = await sharp(shot).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (image.length <= LIMIT) break;
  }
}
mkdirSync(out, { recursive: true });
rmSync(join(out, 'og-image.png'), { force: true });
rmSync(join(out, 'og-image.jpg'), { force: true });
// The encoded bytes as they are: sharp(image).toFile() would encode the palette PNG again, without the palette.
writeFileSync(file, image);

const kb = Math.round(statSync(file).size / 1024);
console.log(`✓ og/og-image.html → ${file}  1200×630, ${kb} kB${demo ? ', with the demo label' : ''}`);
if (kb * 1024 > LIMIT) console.warn(`! ${kb} kB is above 280 kB: WhatsApp may skip the preview. Use a calmer photo.`);
for (const text of overflow) console.warn(`! text too close to the edge or cut off: "${text}…": shorten it or make it smaller`);
if (headingLines > 3) console.warn(`! the name runs over ${headingLines} lines: in a small preview it no longer reads. Use the short name.`);
if (overflow.length) process.exitCode = 1;
