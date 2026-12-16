// Imports photos into src/assets: strips all metadata (EXIF, GPS, XMP), applies the EXIF rotation, shrinks to at most
// 2400 px on the longest side and gives each file a descriptive name. It prints each photo's capture date first,
// because that date is gone once the metadata is stripped.
//
// Why: phone photos carry GPS coordinates. Astro strips metadata from the images it publishes, but the originals in
// src/assets end up in the repo, and for a gardener or a contractor those coordinates are their clients' homes.
// `sips -Z` keeps them.
//
// Usage, from the project root:
//   npm run photos -- <source>[=<new-name>] ... --out <folder> [--force]
//   npm run photos -- ~/Downloads/IMG_4021.HEIC=gazon-voor ~/Downloads/IMG_4060.HEIC=gazon-na --out src/assets/realisaties
//   npm run photos -- oude-site/*.jpg --out src/assets/oude-site
// <new-name> goes without extension; without it the source name is used, lowercased, without spaces or accents.
// Photos become .jpg (quality 90), images with transparency .png. HEIC works on macOS (converted with sips first,
// since sharp cannot read it). An existing file is only replaced with --force.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join } from 'node:path';
import exifReader from 'exif-reader';
import sharp from 'sharp';

const MAX_SIDE = 2400;

const sources = [];
let outDir = '';
let force = false;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') outDir = args[++i] ?? '';
  else if (args[i].startsWith('--out=')) outDir = args[i].slice('--out='.length);
  else if (args[i] === '--force') force = true;
  else sources.push(args[i]);
}
if (!outDir || sources.length === 0) {
  console.error('Usage: npm run photos -- <source>[=<new-name>] ... --out <folder> [--force]');
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

/** 'Tuin Zomer (2)' → 'tuin-zomer-2' */
function slug(name) {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The capture time as the camera recorded it (local time, no time zone), e.g. '2026-05-14 09:27'. */
function captureDate(exif) {
  const date = exif?.Photo?.DateTimeOriginal ?? exif?.Image?.DateTime;
  return date instanceof Date && !Number.isNaN(date.getTime()) ? date.toISOString().slice(0, 16).replace('T', ' ') : '';
}

let failed = 0;
for (const entry of sources) {
  // "path=name" renames; split on the last "=" only when the left part is an existing file.
  const eq = entry.lastIndexOf('=');
  const renamed = eq > 0 && !entry.slice(eq + 1).includes('/') && existsSync(entry.slice(0, eq));
  const source = renamed ? entry.slice(0, eq) : entry;
  const name = slug(renamed ? entry.slice(eq + 1) : basename(source, extname(source)));
  let temp = '';
  try {
    if (!existsSync(source)) throw new Error('not found');
    let input = source;
    if (/\.hei[cf]$/i.test(source)) {
      if (process.platform !== 'darwin') throw new Error('HEIC needs macOS (sips): convert it to JPEG first');
      temp = join(tmpdir(), `photos-${process.pid}-${Date.now()}.jpg`);
      execFileSync('sips', ['-s', 'format', 'jpeg', source, '--out', temp], { stdio: 'ignore' });
      input = temp;
    }

    const meta = await sharp(input).metadata();
    let exif;
    try {
      exif = meta.exif ? exifReader(meta.exif) : undefined;
    } catch {
      exif = undefined; // unreadable EXIF: the date stays unknown, the stripping below still happens
    }
    const hadGps = Boolean(exif?.GPSInfo?.GPSLatitude || exif?.GPSInfo?.GPSLongitude);

    const target = join(outDir, `${name}${meta.hasAlpha ? '.png' : '.jpg'}`);
    if (existsSync(target) && !force) throw new Error(`${target} already exists (add --force to replace it)`);

    // sharp writes no metadata unless asked to; rotate() first applies the EXIF orientation to the pixels.
    const resized = sharp(input)
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true });
    const info = await (meta.hasAlpha
      ? resized.png({ compressionLevel: 9 })
      : resized.jpeg({ quality: 90, mozjpeg: true })
    ).toFile(target);

    const check = await sharp(target).metadata();
    if (check.exif || check.xmp || check.iptc) throw new Error(`${target} still contains metadata`);

    const date = captureDate(exif) || 'unknown';
    console.log(`✓ ${source} → ${target}  ${info.width}×${info.height}  shot: ${date}${hadGps ? '  (GPS removed)' : ''}`);
  } catch (error) {
    console.error(`✗ ${source}: ${error.message}`);
    failed++;
  } finally {
    if (temp) rmSync(temp, { force: true });
  }
}
process.exitCode = failed ? 1 : 0;
