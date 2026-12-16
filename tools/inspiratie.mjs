// Inspiration from Nicolas' Eagle library (CLAUDE.md, "Inspiratie"): the sites he collected, on one sheet a session can
// look at before it designs. Only reads: nothing in Eagle changes.
//
// Source: Eagle's local API (http://localhost:41595, while Eagle is open), or else the library folder itself
// (--library=<path to the .library folder>). Left out: anything that is not an image, and screenshots of Vexio's own
// client sites and of vexio.be: a new site must not lean on the earlier ones (CLAUDE.md, "Ontwerp").
//
// What goes in werk/inspiratie/ (outside git):
//   - blad.png: per site the first screen (as on a laptop) and the whole page as a narrow strip (the rhythm of the
//     bands), with its name, address, Eagle folder and Nicolas' own note from Eagle;
//   - inspiratie.md: the same list with links, and per site a line "Neem over:" for what the session takes from it
//     (a grid, a proportion, a use of colour, a detail; never a design, see "Moodboard").
//
// Usage, from the project root:
//   npm run inspiratie                                   the folders and tags in Eagle, with how many sites each has
//   npm run inspiratie -- --zaak=slager                  the sites for this kind of business: its folder in the
//                                                        table of lib/eagle-sectors.mjs, widened to the parent folder
//                                                        and to folders with a rich finish while there are too few
//   npm run inspiratie -- --map=Restaurant,Hotel         the sites in these folders (subfolders included); a whole
//                                                        path works too: --map="Industries/Food & Retail"
//   npm run inspiratie -- --tag=detail:serif-kop         the sites with this tag
//   npm run inspiratie -- --zoek=bakkerij                the sites whose name, note or address contains this
//   … --aantal=12 (default 9), --nieuwste (newest first instead of a mix), --sterren=4 (only sites with at least
//   4 stars in Eagle), --video (only videos), --library=<path>. Sites with stars come first; a video (mp4, mov, webm: a recorded transition
//   or hover) shows three moments of it, taken with ffmpeg.
//   A Vexio demo that never became a client and is offline may serve again: tag it `herbruikbaar` in Eagle, with its
//   repo (github.com/nicolasxdesign-app/<repo>) as its address. The sheet shows it, marked; npm run referentie
//   measures it from the repo (CLAUDE.md, "Bronnen").
//   npm run inspiratie -- --mood=4,2,7                   the references for this client: these numbers of the last
//                                                        sheet go to werk/mood/ (with their address in mood.md); the
//                                                        first is the leading reference, whose composition the site
//                                                        follows (CLAUDE.md, "Inspiratie")
//   npm run inspiratie -- --naast                        after the first build: this site (dist/) next to those
//                                                        references, on werk/inspiratie/naast.png
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { launchChrome, scrollThrough, serveDist, sleep } from './lib/browser.mjs';
import { RICH, SKIP, SECTORS, sectorOf } from './lib/eagle-sectors.mjs';
import { clientFacts } from './lib/foreign-data.mjs';
import { referenceKind } from './lib/resolve-reference.mjs';
import { otherClientSites } from './lib/variety.mjs';

const args = process.argv.slice(2);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const list = (name) => (option(name) ?? '').split(',').map((part) => part.trim()).filter(Boolean);
const API = 'http://localhost:41595';
const out = join('werk', 'inspiratie');
// The sites of the last sheet, numbered as on it; and the ones chosen as this client's references (--mood).
const SHEET = join(out, 'keuze.json');
const CHOSEN = join(out, 'gekozen.json');
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

/** The first screen of a full-page screenshot, as a laptop shows it (1440 × 900, scaled to the image's width). */
async function firstScreen(input, width) {
  const meta = await sharp(input).metadata();
  const height = Math.min(meta.height, Math.round((meta.width * 900) / 1440));
  return sharp(input).extract({ left: 0, top: 0, width: meta.width, height }).resize({ width, height: Math.round((width * 900) / 1440), fit: 'cover', position: 'top' }).toBuffer();
}

/** A white label of a few lines, the first in bold. */
const labelSvg = (lines, width, height, accent = 2) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#fff"/>${lines
      .map((line, index) => `<text x="8" y="${22 + index * 22}" font-family="Helvetica, Arial, sans-serif" font-size="${index ? 14 : 15}" font-weight="${index ? 400 : 700}" fill="${index === accent ? '#7a4a00' : '#222'}">${escape(line)}</text>`)
      .join('')}</svg>`,
  );

// --mood=2,5,7: these sites of the last sheet become the client's references, in the moodboard.
if (option('mood')) {
  if (!existsSync(SHEET)) {
    console.log('No sheet yet: make one first, e.g. npm run inspiratie -- --map=Restaurant');
    process.exit(1);
  }
  const sheet = JSON.parse(readFileSync(SHEET, 'utf8'));
  const chosen = list('mood').map(Number).map((n) => sheet.find((item) => item.n === n)).filter(Boolean);
  if (!chosen.length) {
    console.log(`No such numbers on the last sheet (1 to ${sheet.length}).`);
    process.exit(1);
  }
  const mood = join('werk', 'mood');
  mkdirSync(mood, { recursive: true });
  const notesFile = join(mood, 'mood.md');
  let notes = existsSync(notesFile) ? readFileSync(notesFile, 'utf8') : '# Moodboard\n\nPer beeld: wat neem je eruit over (raster, typografie, kleurgebruik, beeld, details), en wat niet.\n\n';
  for (const [index, item] of chosen.entries()) {
    item.lead = index === 0;
    const file = `${item.lead ? 'leidend' : 'eagle'}-${(hostOf(item.url) || item.id).replace(/[^a-z0-9.-]/gi, '-')}.jpg`;
    await sharp(await firstScreen(item.file, 1440)).jpeg({ quality: 82 }).toFile(join(mood, file));
    // The whole page too for the leading one: its composition (order and rhythm of the sections) is what the site takes.
    if (item.lead) await sharp(item.file).resize({ width: 720 }).jpeg({ quality: 78 }).toFile(join(mood, file.replace(/\.jpg$/, '-pagina.jpg')));
    const note = item.lead ? 'LEIDEND: de compositie (opbouw van de hero, volgorde en ritme van de secties, raster), het lettertype, de maten en de hoofdletters (npm run referentie); neem over: ' : 'neem over: ';
    if (!notes.includes(`- ${file}:`)) notes = `${notes.trimEnd()}\n- ${file}: (${item.url || item.name}) ${note}\n`;
  }
  writeFileSync(notesFile, notes);
  writeFileSync(CHOSEN, JSON.stringify(chosen, null, 2));
  console.log(`✓ leading: ${hostOf(chosen[0].url) || chosen[0].name}; ${chosen.length} references in ${mood}/ (${chosen.map((item) => hostOf(item.url) || item.name).join(', ')}): write what to take from each in ${notesFile}, then npm run mood`);
  // The leading reference's type and sections, measured (CLAUDE.md, "Wat u overneemt").
  // A shot (Dribbble, Behance …) is a picture, not a site to measure; a showcase page (Awwwards, a Framer template)
  // leads npm run referentie to the live site itself (tools/lib/resolve-reference.mjs).
  // A reusable demo's address is its repo: npm run referentie builds and measures it (github:<repo>).
  const links = chosen
    .map((item) => item.url)
    .filter((url) => /^https?:\/\//.test(url ?? '') && referenceKind(url).kind !== 'image')
    .map((url) => url.replace(/^https?:\/\/(www\.)?github\.com\/([^/]+\/[^/?#]+).*$/, 'github:$2'));
  if (links.length) console.log(`  Measure the type and sections: npm run referentie -- ${links.join(' ')}`);
  else console.log('  No site address in Eagle for these: measure the leading site with npm run referentie -- <its link>, or by eye from the shot');
  process.exit(0);
}

// --naast: this site, as built in dist/, next to the chosen references.
if (args.includes('--naast')) {
  if (!existsSync(CHOSEN)) {
    console.log('No references chosen yet: npm run inspiratie -- --map=… and then --mood=2,5,7.');
    process.exit(1);
  }
  if (!existsSync(join('dist', 'index.html'))) {
    console.log('No build: run npm run build first.');
    process.exit(1);
  }
  const chosen = JSON.parse(readFileSync(CHOSEN, 'utf8')).filter((item) => existsSync(item.file));
  const server = await serveDist('dist');
  const browser = await launchChrome();
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(server.url + '/', { waitUntil: 'networkidle2', timeout: 60_000 });
  await scrollThrough(page, { settle: 150 }).catch(() => {});
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await sleep(500);
  const ownScreen = await page.screenshot({ type: 'png', captureBeyondViewport: false });
  const ownPage = await page.screenshot({ type: 'png', fullPage: true });
  await browser.close();
  server.close?.();
  const shot = 520;
  const strip = 96;
  const tall = Math.round((shot * 900) / 1440);
  const label = 64;
  const gap = 16;
  const tile = shot + strip + 8;
  const columns = [{ name: 'Deze site', detail: 'dist/, de homepage', screen: ownScreen, whole: ownPage }];
  for (const item of chosen) columns.push({ name: `${item.lead ? 'LEIDEND · ' : ''}${item.n}. ${item.name}`.slice(0, 60), detail: hostOf(item.url), screen: item.file, whole: item.file });
  const pieces = [];
  for (const [index, column] of columns.entries()) {
    const left = index * (tile + gap);
    pieces.push({ input: await firstScreen(column.screen, shot), left, top: 0 });
    pieces.push({ input: await sharp(column.whole).resize({ width: strip, height: tall, fit: 'contain', background: '#d0d0d0' }).toBuffer(), left: left + shot + 8, top: 0 });
    pieces.push({ input: labelSvg([column.name, column.detail], tile, label), left, top: tall });
  }
  await sharp({ create: { width: columns.length * tile + (columns.length - 1) * gap, height: tall + label, channels: 3, background: '#e6e6e6' } })
    .composite(pieces)
    .png()
    .toFile(join(out, 'naast.png'));
  console.log(`✓ ${join(out, 'naast.png')}: this site next to ${chosen.length} references, the leading one first. Compare the composition with the leading one, name the five biggest differences in finish, and make at least three real changes (CLAUDE.md, "Inspiratie").`);
  process.exit(0);
}
const IMAGE = /^(png|jpe?g|webp)$/i;
const VIDEO = /^(mp4|mov|m4v|webm)$/i;

/** Eagle's folders (with subfolders) and items: from the API while Eagle is open, else from the library on disk. */
async function readEagle() {
  try {
    const get = async (path) => (await (await fetch(`${API}${path}`, { signal: AbortSignal.timeout(3000) })).json()).data;
    const library = (await get('/api/library/info')).library.path;
    const items = [];
    for (let offset = 0; ; offset++) {
      const page = await get(`/api/item/list?limit=1000&offset=${offset}`);
      items.push(...page);
      if (page.length < 1000) break;
    }
    return { library, folders: await get('/api/folder/list'), items };
  } catch {
    const library = option('library') ?? findLibrary();
    if (!library) {
      console.log('Eagle is not open, and no library found: open Eagle, or pass --library=<path to the .library folder>.');
      process.exit(1);
    }
    const meta = JSON.parse(readFileSync(join(library, 'metadata.json'), 'utf8'));
    const items = readdirSync(join(library, 'images'))
      .filter((entry) => entry.endsWith('.info'))
      .map((entry) => JSON.parse(readFileSync(join(library, 'images', entry, 'metadata.json'), 'utf8')))
      .filter((item) => !item.isDeleted);
    return { library, folders: meta.folders, items };
  }
}

/** A .library folder in the usual places (Google Drive, Dropbox, iCloud, Pictures, Documents). */
function findLibrary() {
  const roots = [join(homedir(), 'Pictures'), join(homedir(), 'Documents'), join(homedir(), 'Library', 'Mobile Documents', 'com~apple~CloudDocs')];
  const cloud = join(homedir(), 'Library', 'CloudStorage');
  if (existsSync(cloud)) for (const drive of readdirSync(cloud)) roots.push(join(cloud, drive), join(cloud, drive, 'My Drive'));
  for (const root of roots) {
    if (!existsSync(root)) continue;
    const found = readdirSync(root).find((entry) => entry.endsWith('.library'));
    if (found) return join(root, found);
  }
  return null;
}

const eagle = await readEagle();

// Folder id → its name and the names of its parents ("Inspiratie / Hero"), and every folder with its subfolders.
const folderPath = new Map();
const folderTree = new Map();
const walk = (folders, parents = []) => {
  for (const folder of folders) {
    const path = [...parents, folder.name];
    folderPath.set(folder.id, path.join(' / '));
    const ids = [folder.id];
    walk(folder.children ?? [], path);
    for (const child of folder.children ?? []) ids.push(...folderTree.get(child.id));
    folderTree.set(folder.id, ids);
  }
};
walk(eagle.folders);

// Vexio's own sites: every client's domain and pages.dev address, and vexio.be.
const own = new Set(['vexio.be']);
for (const { dir } of otherClientSites('.')) for (const host of clientFacts(dir)?.hosts ?? []) own.add(host);
for (const host of clientFacts('.')?.hosts ?? []) own.add(host);
const isOwn = (item) => [...own].some((host) => hostOf(item.url) === host || hostOf(item.url).endsWith(`.${host}`));
// Folders the tool never shows (lib/eagle-sectors.mjs: Vexio's own work, material that is no website).
const skipped = new Set([...folderPath].filter(([, path]) => path.split(' / ').some((part) => SKIP.includes(part))).map(([id]) => id));
// A demo that was not wanted and is offline, tagged `herbruikbaar` by Nicolas: shown after all (CLAUDE.md, "Bronnen").
const reusable = (item) => (item.tags ?? []).some((tag) => tag.toLowerCase() === 'herbruikbaar');
const usable = eagle.items.filter(
  (item) => (IMAGE.test(item.ext) || VIDEO.test(item.ext)) && (reusable(item) || (!isOwn(item) && !item.folders?.some((id) => skipped.has(id)))),
);

/** The folder ids (subfolders included) for a name ("Restaurants") or a whole path ("Industries/Hospitality"). */
const norm = (path) => path.toLowerCase().split('/').map((part) => part.trim()).join(' / ');
const idsFor = (name) =>
  [...folderPath]
    .filter(([, path]) => (name.includes('/') ? path.toLowerCase() === norm(name) : path.toLowerCase().split(' / ').includes(name.toLowerCase().trim())))
    .flatMap(([id]) => folderTree.get(id));

const business = option('zaak');
const folders = list('map');
const tags = list('tag');
const search = option('zoek')?.toLowerCase();

// Without a choice: what there is to choose from.
if (!business && !folders.length && !tags.length && !search && !args.includes('--video') && !option('sterren')) {
  const count = (id) => usable.filter((item) => item.folders?.some((folder) => folderTree.get(id).includes(folder))).length;
  console.log(`Eagle: ${usable.length} sites (${eagle.items.length - usable.length} left out: not an image, or a Vexio site), ${eagle.library}\n`);
  for (const [id, path] of folderPath) console.log(`  ${String(count(id)).padStart(4)}  ${path}`);
  const tagCount = new Map();
  for (const item of usable) for (const tag of item.tags ?? []) tagCount.set(tag, (tagCount.get(tag) ?? 0) + 1);
  console.log(`\nTags: ${[...tagCount].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([tag, n]) => `${tag} (${n})`).join(', ')}`);
  console.log(`  ${usable.filter((item) => !item.folders?.length).length} sites are in no folder; ${usable.filter((item) => item.star).length} have stars; ${usable.filter((item) => VIDEO.test(item.ext)).length} are videos.`);
  console.log('\nChoose: npm run inspiratie -- --zaak=slager  (or --map=…, --tag=…, --zoek=…)');
  process.exit(0);
}

// The choice, in tiers: --zaak is its sector's folder, then that folder's parent, then the folders with a rich
// finish, each tier used only while the sheet is not full; --map is one tier. Within a tier a mix by default, so the
// same few do not come back each time.
const aantal = Number(option('aantal') ?? 9);
const tiers = [];
const used = [];
if (business) {
  const sector = sectorOf(business);
  if (sector) {
    const parts = sector.map.split('/');
    for (let depth = parts.length; depth >= 2; depth--) tiers.push({ name: parts.slice(0, depth).join('/'), ids: new Set(idsFor(parts.slice(0, depth).join('/'))) });
    console.log(`${business} → ${sector.map}`);
  } else {
    console.log(`${business}: not in the table of tools/lib/eagle-sectors.mjs (${SECTORS.length} sectors); only folders with a rich finish. Add the word to the table when this comes back.`);
  }
  for (const name of RICH) tiers.push({ name, ids: new Set(idsFor(name)) });
} else if (folders.length) {
  const ids = new Set(folders.flatMap(idsFor));
  if (!ids.size) {
    console.log(`No Eagle folder called ${folders.join(', ')}: run npm run inspiratie for the list.`);
    process.exit(1);
  }
  tiers.push({ name: folders.join(', '), ids });
} else {
  tiers.push({ name: '', ids: null });
}
const matches = (item, ids) =>
  (!ids || item.folders?.some((folder) => ids.has(folder))) &&
    (!tags.length || tags.every((tag) => (item.tags ?? []).some((itemTag) => itemTag.toLowerCase() === tag.toLowerCase()))) &&
    (!search || [item.name, item.annotation, item.url].join(' ').toLowerCase().includes(search)) &&
    (item.star ?? 0) >= Number(option('sterren') ?? 0) &&
    (!args.includes('--video') || VIDEO.test(item.ext));
// One page per site and one site per template maker first (a template's five pages are one idea, and so are one
// maker's templates), then the rest if there are too few.
// On a gallery (Dribbble, Behance …) every shot is its own work: there the whole address counts.
const GALLERY = /(^|\.)(dribbble\.com|behance\.net|awwwards\.com|godly\.website|siteinspire\.com|land-book\.com|onepagelove\.com|pinterest\.[a-z.]+)$/;
const siteKey = (item) => (GALLERY.test(hostOf(item.url)) ? item.url : hostOf(item.url) || item.id);
// The maker of a template (a tag such as "Ty hughey" next to "template"): one per maker first as well, since one
// maker's templates share their look. Platforms, section names, prefixed tags and addresses are no maker.
const GENERIC = /^(template|free template|no template|webflow|framer|wix|squarespace|wordpress|web-inspiratie|bento|blog|contact|projects?|project detail|about|services|team|footer|careers|pricing|faq|cta|hero|navbar|.*section|.*:.*|.*\..*)$/i;
const makerOf = (item) => ((item.tags ?? []).some((tag) => /template/i.test(tag)) ? (item.tags ?? []).find((tag) => !GENERIC.test(tag.trim())) : undefined);
const order = (items) => {
  const mixed = args.includes('--nieuwste') ? items.sort((a, b) => b.btime - a.btime) : items.sort(() => Math.random() - 0.5);
  // Nicolas' favourites (stars in Eagle) first; the order above holds within the same number of stars.
  return mixed.sort((a, b) => (b.star ?? 0) - (a.star ?? 0));
};
let picked = [];
const seen = new Set();
const rest = [];
for (const tier of tiers) {
  if (picked.length >= aantal) break;
  const fresh = order(usable.filter((item) => !picked.includes(item) && !rest.includes(item) && matches(item, tier.ids)));
  const before = picked.length;
  for (const item of fresh) {
    if (picked.length >= aantal) break;
    const maker = makerOf(item);
    if (seen.has(siteKey(item)) || (maker && seen.has(`maker:${maker}`))) rest.push(item);
    else {
      seen.add(siteKey(item));
      if (maker) seen.add(`maker:${maker}`);
      picked.push(item);
    }
  }
  if (tier.name) used.push(`${tier.name} (${picked.length - before})`);
}
picked = [...picked, ...rest].slice(0, aantal);
if (!picked.length) {
  console.log('No sites match: run npm run inspiratie for the folders and tags.');
  process.exit(1);
}
if (business) console.log(`  from ${used.join(', ')}`);

// The images: the first screen as a laptop shows it (1440 × 900 scaled to the screenshot's width), and the whole
// page as a strip.
mkdirSync(out, { recursive: true });
rmSync(join(out, 'blad.png'), { force: true });
const fileOf = (item) => join(eagle.library, 'images', `${item.id}.info`, `${item.name}.${item.ext}`);
const shot = 560;
const strip = 110;
const tall = Math.round((shot * 900) / 1440);
const label = 86;
const gap = 16;
/** Three moments of a video (at 15, 50 and 85 % of it) as images in werk/inspiratie/frames/; [] without ffmpeg. */
function videoFrames(item, file) {
  const dir = join(out, 'frames');
  mkdirSync(dir, { recursive: true });
  let duration = Number(item.duration);
  try {
    if (!duration) duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
    return [0.15, 0.5, 0.85].map((share, index) => {
      const frame = join(dir, `${item.id}-${index + 1}.png`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(duration * share), '-i', file, '-frames:v', '1', frame]);
      return frame;
    });
  } catch {
    return [];
  }
}

const tiles = [];
for (const item of picked) {
  let file = fileOf(item);
  if (!existsSync(file)) continue;
  let first;
  let whole;
  if (VIDEO.test(item.ext)) {
    // A video: its first moment large, and the three moments stacked as the strip, so the motion reads at a glance.
    const frames = videoFrames(item, file);
    if (!frames.length) continue;
    file = frames[1];
    first = await sharp(frames[0]).resize({ width: shot, height: tall, fit: 'cover' }).toBuffer();
    const piece = Math.floor(tall / 3);
    const parts = await Promise.all(frames.map((frame) => sharp(frame).resize({ width: strip, height: piece, fit: 'cover' }).toBuffer()));
    whole = await sharp({ create: { width: strip, height: tall, channels: 3, background: '#d0d0d0' } })
      .composite(parts.map((input, index) => ({ input, left: 0, top: index * piece })))
      .png()
      .toBuffer();
  } else {
    const meta = await sharp(file).metadata();
    const screen = Math.min(meta.height, Math.round((meta.width * 900) / 1440));
    first = await sharp(file).extract({ left: 0, top: 0, width: meta.width, height: screen }).resize({ width: shot, height: tall, fit: 'cover', position: 'top' }).toBuffer();
    whole = await sharp(file).resize({ width: strip, height: tall, fit: 'contain', background: '#d0d0d0' }).toBuffer();
  }
  const folder = (item.folders ?? []).map((id) => folderPath.get(id)).filter(Boolean).join(', ');
  const marks = [item.star ? '★'.repeat(item.star) : '', VIDEO.test(item.ext) ? 'video' : '', reusable(item) ? 'Vexio-demo, herbruikbaar' : ''].filter(Boolean).join(' ');
  const lines = [`${tiles.length + 1}. ${item.name}`.slice(0, 70), [marks, hostOf(item.url), folder].filter(Boolean).join(' · ').slice(0, 80), (item.annotation || '').slice(0, 90)];
  const text = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${shot + strip + 8}" height="${label}"><rect width="100%" height="100%" fill="#fff"/>${lines
      .map((line, index) => `<text x="8" y="${22 + index * 22}" font-family="Helvetica, Arial, sans-serif" font-size="${index ? 14 : 15}" font-weight="${index ? 400 : 700}" fill="${index === 2 ? '#7a4a00' : '#222'}">${escape(line)}</text>`)
      .join('')}</svg>`,
  );
  tiles.push({ item, first, whole, text, folder, file });
}
const columns = 2;
const width = shot + strip + 8;
const rows = Math.ceil(tiles.length / columns);
const pieces = tiles.flatMap(({ first, whole, text }, index) => {
  const left = (index % columns) * (width + gap);
  const top = Math.floor(index / columns) * (tall + label + gap);
  return [
    { input: first, left, top },
    { input: whole, left: left + shot + 8, top },
    { input: text, left, top: top + tall },
  ];
});
await sharp({ create: { width: columns * width + (columns - 1) * gap, height: rows * (tall + label + gap), channels: 3, background: '#e6e6e6' } })
  .composite(pieces)
  .png()
  .toFile(join(out, 'blad.png'));

writeFileSync(
  SHEET,
  JSON.stringify(tiles.map(({ item, folder, file }, index) => ({ n: index + 1, id: item.id, name: item.name, url: item.url, folder, annotation: item.annotation, file })), null, 2),
);
const choice = [business && `zaak ${business}: ${used.join(', ')}`, folders.length && `map ${folders.join(', ')}`, tags.length && `tag ${tags.join(', ')}`, search && `zoek “${search}”`, option('sterren') && `${option('sterren')}+ sterren`, args.includes('--video') && 'video'].filter(Boolean).join(', ');
writeFileSync(
  join(out, 'inspiratie.md'),
  `# Inspiratie uit Eagle (${choice})\n\nPer site: wat neemt deze klant eruit over (een raster, een verhouding, een kleurgebruik, een detail)? Een idee, nooit een ontwerp.\n\n${tiles
    .map(({ item, folder }, index) => `## ${index + 1}. ${item.name}\n\n- ${item.url || 'geen adres'}${folder ? ` (${folder})` : ''}${item.annotation ? `\n- Notitie in Eagle: ${item.annotation}` : ''}\n- Neem over: \n`)
    .join('\n')}`,
);
console.log(`✓ ${join(out, 'blad.png')}: ${tiles.length} sites (${choice}). Choose this client's references: npm run inspiratie -- --mood=<numbers>`);
