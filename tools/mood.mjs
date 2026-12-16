// An optional moodboard for a client (CLAUDE.md, "Moodboard"): the images that set the tone, on one sheet that a
// session can look at in one go. Nothing here is required: without a moodboard the design direction is enough.
//
// What goes in werk/mood/ (outside git):
//   - screenshots of sites you like for this client: pass their addresses and this tool makes them (the first screen
//     and one screen further down, on a laptop);
//   - photos from the client's own world: their shop front, packaging, interior, work clothes, signage. Often the most
//     distinctive source, because it is theirs;
//   - werk/mood/mood.md: one line per image with what to take from it, e.g. "- zaak-gevel.jpg: het groen en de
//     koperen letters" or "- voorbeeld-1.jpg: het raster en de witruimte, niet de kleuren". The tool adds a line for
//     every new image; you fill in the words.
// The sheet: werk/mood/blad.png, every image with its note.
//
// Usage, from the project root:
//   npm run mood                                   the sheet of what is in werk/mood/
//   npm run mood -- https://example.com https://…  add screenshots of these sites, then the sheet
//   A template or showcase page (Framer, Webflow, Awwwards …) becomes a screenshot of the live site behind it; a
//   Dribbble or Behance shot is saved as its picture (tools/lib/resolve-reference.mjs).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { launchChrome, scrollThrough, sleep } from './lib/browser.mjs';
import { resolveReference } from './lib/resolve-reference.mjs';

const dir = join('werk', 'mood');
mkdirSync(dir, { recursive: true });
const urls = process.argv.slice(2).filter((arg) => /^https?:\/\//.test(arg));

// Screenshots of the given sites: the first screen, and one further down where the content starts.
if (urls.length) {
  const browser = await launchChrome();
  for (const given of urls) {
    const resolved = await resolveReference(browser, given).catch((error) => ({ url: given, kind: 'site', error: error.message }));
    if (resolved.error) {
      console.log(`✗ ${given}: ${resolved.error}`);
      continue;
    }
    // A shot: its picture, as it is (a detail, nothing to scroll through).
    if (resolved.kind === 'image') {
      const name = `${resolved.via.toLowerCase()}-${new URL(given).pathname.split('/').filter(Boolean).pop()?.slice(0, 40) ?? 'shot'}`.replace(/[^a-z0-9.-]/gi, '-');
      try {
        const response = await fetch(resolved.image);
        await sharp(Buffer.from(await response.arrayBuffer())).jpeg({ quality: 85 }).toFile(join(dir, `${name}.jpg`));
        console.log(`✓ ${given} → ${name}.jpg (the picture of the ${resolved.via} shot)`);
      } catch (error) {
        console.log(`✗ ${given}: ${error.message.split('\n')[0]}`);
      }
      continue;
    }
    const url = resolved.url;
    if (resolved.via) console.log(`  ${given} → ${url} (via ${resolved.via})`);
    const name = new URL(url).hostname.replace(/^www\./, '').replace(/[^a-z0-9.-]/gi, '-');
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    try {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 45_000 });
      await scrollThrough(page, { settle: 200 }).catch(() => {});
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await sleep(600);
      await page.screenshot({ path: join(dir, `${name}-1.jpg`), quality: 82, captureBeyondViewport: false });
      await page.evaluate(() => scrollTo({ top: innerHeight * 1.2, behavior: 'instant' }));
      await sleep(600);
      await page.screenshot({ path: join(dir, `${name}-2.jpg`), quality: 82, captureBeyondViewport: false });
      console.log(`✓ ${url} → ${name}-1.jpg, ${name}-2.jpg`);
    } catch (error) {
      console.log(`✗ ${url}: ${error.message.split('\n')[0]}`);
    }
    await page.close();
  }
  await browser.close();
}

const images = readdirSync(dir)
  .filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file) && file !== 'blad.png')
  .sort();
if (!images.length) {
  console.log(`No images in ${dir}/ yet. Put screenshots or the client's own photos there, or pass site addresses. Optional: without a moodboard the design direction is enough.`);
  process.exit(0);
}

// mood.md: keep what is written, add a line for every new image.
const notesFile = join(dir, 'mood.md');
const existing = existsSync(notesFile) ? readFileSync(notesFile, 'utf8') : '# Moodboard\n\nPer beeld: wat neem je eruit over (raster, typografie, kleurgebruik, beeld, details), en wat niet.\n\n';
const notes = new Map([...existing.matchAll(/^- ([^:\n]+):[ \t]*(.*)$/gm)].map(([, file, note]) => [file.trim(), note.trim()]));
const missing = images.filter((file) => !notes.has(file));
if (missing.length) writeFileSync(notesFile, `${existing.trimEnd()}\n${missing.map((file) => `- ${file}: `).join('\n')}\n`);

// The sheet: three columns, every image at 600 px wide with its name and note under it.
const column = 600;
const label = 70;
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wrap = (text, width = 70) => text.split(/\s+/).reduce((lines, word) => {
  const last = lines.at(-1) ?? '';
  if ((last + ' ' + word).trim().length > width) lines.push(word);
  else lines[lines.length - 1] = `${last} ${word}`.trim();
  return lines;
}, ['']);
const tiles = await Promise.all(
  images.map(async (file) => {
    const image = await sharp(join(dir, file)).rotate().resize({ width: column, height: 420, fit: 'cover', position: 'top' }).toBuffer();
    const note = notes.get(file) || '(nog geen notitie in mood.md)';
    const lines = [file, ...wrap(note).slice(0, 2)];
    const text = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${column}" height="${label}"><rect width="100%" height="100%" fill="#fff"/>${lines
        .map((line, index) => `<text x="8" y="${20 + index * 20}" font-family="Helvetica, Arial, sans-serif" font-size="${index ? 14 : 15}" font-weight="${index ? 400 : 700}" fill="#222">${escape(line)}</text>`)
        .join('')}</svg>`,
    );
    return { image, text };
  }),
);
const columns = 3;
const gap = 16;
const rows = Math.ceil(tiles.length / columns);
const pieces = tiles.flatMap(({ image, text }, index) => {
  const left = (index % columns) * (column + gap);
  const top = Math.floor(index / columns) * (420 + label + gap);
  return [{ input: image, left, top }, { input: text, left, top: top + 420 }];
});
await sharp({ create: { width: columns * column + (columns - 1) * gap, height: rows * (420 + label + gap), channels: 3, background: '#e6e6e6' } })
  .composite(pieces)
  .png()
  .toFile(join(dir, 'blad.png'));
console.log(`✓ ${join(dir, 'blad.png')}: ${images.length} images${missing.length ? `; write what to take from each in ${notesFile}` : ''}`);
