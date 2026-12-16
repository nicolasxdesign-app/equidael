// Trying fonts before choosing one (CLAUDE.md, "Lettertype"), for npm run font -- --specimen and --try:
// - specimen: every candidate on one sheet, with the site's own h1, a heading with its italic emphasis, a paragraph and
//   the phone number from the built home page (dist/index.html), plus ’ “ ” € é ë ï and figures, in the site's colours,
//   and a button and labels in capitals with letter spacing (the 'caps' voice, src/lib/ui-voice.ts);
// - try: the home page in each candidate, desktop and phone, next to the current font. Each candidate is installed and
//   built in a temporary copy of the project (node_modules linked, not copied), so the project itself never changes.
// Both write to werk/lettertype/ (not in git).
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import sharp from 'sharp';
import { launchChrome } from './browser.mjs';

const OUT = join('werk', 'lettertype');
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const theme = () => readFileSync('src/styles/theme.css', 'utf8');
const token = (name, fallback) => theme().match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1].trim() ?? fallback;

/** The current fonts, as in theme.css: "Satoshi", or "Inter + Fraunces" with a heading font. */
function currentFonts() {
  const first = (name) => token(name, '').match(/^["']([^"']+)["']/)?.[1];
  return [first('font-sans'), first('font-display')].filter(Boolean).join(' + ') || 'current font';
}

/** The home page's own words, from dist/index.html when the site is built; otherwise a neutral sample. */
function siteTexts() {
  const html = existsSync('dist/index.html') ? readFileSync('dist/index.html', 'utf8') : '';
  // Headings stay HTML (entities and all), with <em> (the emphasis) as the only tag; the rest becomes plain text.
  const strip = (fragment) =>
    fragment.replace(/<(?!\/?em\b)[^>]*>/g, ' ').replace(/<em\b[^>]*>/g, '<em>').replace(/\s+/g, ' ').replace(/ (<\/em>)/g, '$1').trim();
  const plain = (fragment) =>
    strip(fragment)
      .replace(/<\/?em>/g, '')
      .replace(/&nbsp;|&#160;|\u00A0/g, ' ')
      .replace(/&#39;|&#x27;/g, '’')
      .replace(/&quot;/g, '"')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1];
  const h2s = [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((match) => match[1]);
  const h2 = h2s.find((heading) => /<em\b/.test(heading)) ?? h2s[0];
  const paragraph = [...html.matchAll(/<p\b[^>]*>([^<]{80,400})<\/p>/g)].map((match) => plain(match[1]))[0];
  const phone = [...html.matchAll(/href="tel:[^"]*"[^>]*>([\s\S]*?)<\/a>/g)].map((match) => plain(match[1])).find((label) => /^\D{0,12}\d[\d ]{7,}$/.test(label));
  const first = h1 ? strip(h1) : 'Vakwerk uit <em>uw eigen streek</em>';
  let second = h2 ? strip(h2) : 'Wat we <em>voor u</em> doen';
  // The sheet must show the italic: without an emphasis in either heading, the last two words of the second get one.
  if (!/<em>/.test(first + second)) second = second.replace(/(\S+\s+\S+)$/, '<em>$1</em>');
  return {
    built: Boolean(html),
    h1: first,
    h2: second,
    paragraph: paragraph ?? 'Bel ons gerust: we bekijken samen wat u nodig hebt, en u krijgt binnen twee werkdagen een prijs op papier.',
    phone: phone ?? 'Bel 056 12 34 56',
  };
}

/** A specimen sheet of the candidates: werk/lettertype/proefblad.png. */
export async function specimen(candidates, { resolve: find }) {
  const texts = siteTexts();
  if (!texts.built) console.log('  (no dist/index.html: run npm run build first to see the site’s own headings; using a sample)');
  const colour = (name, fallback) => token(`color-${name}`, fallback);
  const faces = [];
  const rows = [];
  for (const [index, candidate] of candidates.entries()) {
    const text = await find(candidate.text);
    const heading = candidate.display ? await find(candidate.display) : text;
    if (!text || !heading) {
      console.log(`✗ ${candidate.label}: not found`);
      continue;
    }
    for (const [alias, font] of [[`T${index}`, text], [`H${index}`, heading]]) {
      for (const face of font.faces) {
        faces.push(`@font-face{font-family:"${alias}";src:url(data:font/woff2;base64,${face.data.toString('base64')}) format("woff2");font-weight:${face.weight};font-style:${face.style}}`);
      }
    }
    const kb = Math.round([...new Set([text, heading])].flatMap((font) => font.faces).reduce((sum, face) => sum + face.data.length, 0) / 1024);
    const italic = heading.faces.some((face) => face.style === 'italic');
    const sources = [...new Set([text.source, heading.source])].join(' + ');
    rows.push(`<section style="font-family:'T${index}';--head:'H${index}'">
      <div class="label">${escape(candidate.label)} · ${escape(sources)} · ${kb} kB · ${italic ? 'cursief' : 'GEEN cursief'}</div>
      <h1>${texts.h1}</h1><h2>${texts.h2}</h2>
      <p class="body">${escape(texts.paragraph)}</p>
      <p class="chars">’s avonds · “zo” · € 45,50 · één, reeën, geïnformeerd · 0123456789</p>
      <span class="button">${escape(texts.phone)}</span><span class="small">${escape(texts.paragraph.slice(0, 60).replace(/\s+\S*$/, ''))} …</span>
      <p class="caps"><span class="button">Bespreek uw website</span><span class="small">Openingsuren · Adres · Contact</span></p>
    </section>`);
  }
  if (!rows.length) return;
  const html = `<!doctype html><meta charset="utf-8"><style>${faces.join('\n')}
    body{margin:0;display:grid;grid-template-columns:1fr 1fr;background:${colour('canvas', '#F4F4F2')};color:${colour('ink', '#1A1A1A')}}
    section{padding:28px 36px 34px;border:solid ${colour('surface-strong', '#DDD')};border-width:0 1px 1px 0}
    .label{font:600 13px/1.3 -apple-system,Helvetica,Arial;color:#A13D3D;margin-bottom:12px}
    h1,h2{font-family:var(--head);font-weight:700;margin:0}
    h1{font-size:64px;line-height:1;letter-spacing:${token('tracking-display', '-0.02em')}}
    h2{margin-top:18px;font-size:40px;line-height:1.1;letter-spacing:${token('tracking-heading-lg', '-0.01em')}}
    em{font-style:italic;font-weight:600;color:${colour('accent', '#333')};padding-right:.04em}
    .body{margin:16px 0 0;font-size:16px;line-height:1.6;max-width:36em}
    .chars{margin:6px 0 14px;font-size:16px;line-height:1.6;color:${colour('ink-muted', '#555')}}
    .button{display:inline-flex;align-items:center;height:48px;padding:0 22px;border-radius:999px;background:${colour('accent', '#333')};color:${colour('on-accent', '#FFF')};font-size:18px;font-weight:700}
    .small{margin-left:14px;font-size:14px;font-weight:500;color:${colour('ink-muted', '#555')}}
    .caps{margin:14px 0 0}
    .caps .button,.caps .small{font-size:14px;font-weight:500;letter-spacing:.1em;text-transform:uppercase}
  </style>${rows.join('')}`;
  mkdirSync(OUT, { recursive: true });
  const file = join(OUT, 'proefblad.png');
  const browser = await launchChrome();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1640, height: 200 }); // the sheet is as tall as its rows
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file, fullPage: true });
  } finally {
    await browser.close();
  }
  console.log(`✓ ${rows.length} candidate${rows.length === 1 ? '' : 's'} → ${file}`);
}

const SKIP = new Set(['node_modules', 'dist', '.astro', 'qa', 'werk', '.git']);

function makeCopy() {
  const dir = mkdtempSync(join(tmpdir(), 'font-try-'));
  cpSync('.', dir, { recursive: true, filter: (from) => !SKIP.has(relative('.', from).split(sep)[0]) });
  symlinkSync(resolve('node_modules'), join(dir, 'node_modules'), 'dir');
  return dir;
}

function removeCopy(dir) {
  unlinkSync(join(dir, 'node_modules')); // the link only, never the packages behind it
  rmSync(dir, { recursive: true, force: true });
}

const lastLines = (result, count = 8) => `${result.stderr ?? ''}${result.stdout ?? ''}`.trim().split('\n').slice(-count).join('\n');

/** The home page in the current font and in each candidate, desktop and phone, with two comparison sheets. */
export async function tryFonts(candidates, { source } = {}) {
  if (!existsSync('src/styles/theme.css')) throw new Error('Run npm run font -- --try from the project root.');
  mkdirSync(OUT, { recursive: true });
  const runs = [{ label: `Nu: ${currentFonts()}`, slug: 'nu' }, ...candidates.map((candidate) => ({ ...candidate, slug: slug(candidate.label) }))];
  const done = [];
  for (const run of runs) {
    console.log(`… ${run.label}`);
    const copy = makeCopy();
    try {
      if (run.text) {
        const install = spawnSync(
          process.execPath,
          ['tools/font.mjs', run.text, ...(run.display ? ['--display', run.display] : []), ...(source ? ['--source', source] : [])],
          { cwd: copy, encoding: 'utf8' },
        );
        if (install.status !== 0) {
          console.log(`✗ ${run.label}:\n${lastLines(install, 3)}`);
          continue;
        }
        console.log(install.stdout.split('\n').filter((line) => /^(✓|  !)/.test(line)).join('\n'));
      }
      const build = spawnSync('npm', ['run', 'build'], { cwd: copy, encoding: 'utf8' });
      if (build.status !== 0) {
        console.log(`✗ ${run.label}: the build failed\n${lastLines(build)}`);
        continue;
      }
      let shot;
      for (const [view, flags] of [['desktop', ['--desktop']], ['gsm', []]]) {
        shot = spawnSync(process.execPath, ['tools/shot.mjs', '/', resolve(OUT, `${run.slug}-${view}.jpg`), ...flags, '--hide=[data-demo-badge]'], {
          cwd: copy,
          encoding: 'utf8',
        });
        if (shot.status !== 0) break;
      }
      if (shot.status !== 0) {
        console.log(`✗ ${run.label}: the screenshot failed\n${lastLines(shot, 3)}`);
        continue;
      }
      done.push(run);
    } finally {
      removeCopy(copy);
    }
  }
  if (!done.length) return;
  await sheet(done, 'desktop', { width: 1200, height: 750, columns: 2 });
  await sheet(done, 'gsm', { width: 585, height: 1266, columns: done.length });
  const tried = done.filter((run) => run.slug !== 'nu').length;
  console.log(`✓ ${tried} candidate${tried === 1 ? '' : 's'} → ${OUT}/<font>-desktop.jpg and -gsm.jpg, compared in vergelijking-desktop.jpg and -gsm.jpg`);
}

/** One comparison sheet: every run's screenshot with its name above it. */
async function sheet(runs, view, { width, height, columns }) {
  const label = 44;
  const gap = 20;
  const layers = [];
  for (const [index, run] of runs.entries()) {
    const left = (index % columns) * (width + gap);
    const top = Math.floor(index / columns) * (height + label + gap);
    layers.push({ input: await sharp(join(OUT, `${run.slug}-${view}.jpg`)).resize(width, height).toBuffer(), left, top: top + label });
    layers.push({
      input: Buffer.from(`<svg width="${width}" height="${label}"><text x="4" y="32" font-family="Helvetica, Arial" font-size="26" font-weight="700" fill="#111">${escape(run.label)}</text></svg>`),
      left,
      top,
    });
  }
  const rows = Math.ceil(runs.length / columns);
  await sharp({ create: { width: columns * width + (columns - 1) * gap, height: rows * (height + label) + (rows - 1) * gap, channels: 3, background: '#fff' } })
    .composite(layers)
    .jpeg({ quality: 84 })
    .toFile(join(OUT, `vergelijking-${view}.jpg`));
}
