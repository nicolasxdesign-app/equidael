// Contact sheet of a photo folder: every image as a thumbnail with its name, in one JPEG, to choose photos at a
// glance (twenty stock photos, the old site's images) instead of opening them one by one.
//
// Usage, from the project root:
//   npm run sheet -- <folder> [<out.jpg>] [--cols=4] [--size=360]
//   npm run sheet -- src/assets/stock          → qa/sheet-stock.jpg
import { mkdirSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const option = (name, fallback) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const [folder, outArg] = args.filter((arg) => !arg.startsWith('--'));
if (!folder) {
  console.error('Usage: npm run sheet -- <folder> [<out.jpg>] [--cols=4] [--size=360]');
  process.exit(1);
}
const out = outArg ?? join('qa', `sheet-${basename(folder)}.jpg`);
const cols = Number(option('cols', 4));
const cell = Number(option('size', 360));
const height = Math.round(cell * 0.75);
const label = 28;

const files = readdirSync(folder)
  .filter((name) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(name))
  .sort();
if (files.length === 0) {
  console.error(`No images in ${folder}.`);
  process.exit(1);
}

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const layers = [];
for (const [i, name] of files.entries()) {
  const left = (i % cols) * cell;
  const top = Math.floor(i / cols) * (height + label);
  const thumb = await sharp(join(folder, name)).rotate().resize(cell, height, { fit: 'contain', background: '#222' }).toBuffer();
  const meta = await sharp(join(folder, name)).metadata();
  const caption = `${name.replace(/\.[^.]+$/, '')} · ${meta.width}×${meta.height}`;
  layers.push({ input: thumb, left, top });
  layers.push({
    input: Buffer.from(
      `<svg width="${cell}" height="${label}"><rect width="100%" height="100%" fill="#fff"/>` +
        `<text x="6" y="19" font-family="Helvetica, Arial" font-size="13" fill="#111">${escape(caption)}</text></svg>`,
    ),
    left,
    top: top + height,
  });
}

mkdirSync(dirname(out), { recursive: true });
const rows = Math.ceil(files.length / cols);
await sharp({ create: { width: cols * cell, height: rows * (height + label), channels: 3, background: '#fff' } })
  .composite(layers)
  .jpeg({ quality: 82 })
  .toFile(out);
console.log(`✓ ${files.length} photos → ${out}`);
