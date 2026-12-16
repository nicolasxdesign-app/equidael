// The site's typeface, chosen per client (CLAUDE.md, "Lettertype"), self-hosted in one command: downloads the WOFF2
// files into public/fonts, writes src/styles/fonts.css and the --font-sans / --font-display / --font-mono tokens in theme.css,
// lists the licences in public/fonts/LICENSES.md and removes font files nothing uses any more.
// Base.astro (preload), og/og-image.html and npm run icons read fonts.css, so nothing else needs changing.
//
// Sources: Fontshare for its own families (ITF Free Font License); Fontsource (the Google Fonts library and more, OFL
// or Apache) for everything else, also for the Google families Fontshare mirrors: Fontsource serves only the latin
// characters, often half the weight (Asap: 89 instead of 118 kB); then the Google Fonts API itself. The files always
// end up on the site's own server: a page that loads fonts from fonts.googleapis.com sends every visitor's IP address
// to Google, which the privacy policy rules out. Only licences that allow commercial web use pass (ITF FFL, OFL,
// Apache 2.0, UFL).
//
// Usage, from the project root:
//   npm run font -- "General Sans"                       one family for everything (Basis: keep it to one)
//   npm run font -- "Inter" --display "Fraunces"         a second family for headings (Next level only)
//   npm run font -- "Inter" --mono "JetBrains Mono"      a monospace for buttons, nav and labels only (--font-mono, the
//                                                        'mono' voice in src/design.ts); upright only. It stays when you
//                                                        run the tool again without --mono; --mono none removes it
//   npm run font -- --search "grotesk"                   find candidates in both libraries
//   npm run font -- "Lora" --source google               take a family from one source only (fontshare, fontsource, google)
// Choosing a shortlist (CLAUDE.md, "Lettertype"); "Inter+Fraunces" is a text font with a heading font:
//   npm run font -- --check "Asap" "Inter+Fraunces"      source, licence, italic, weights, kB, and which client has it
//   npm run font -- --specimen "Asap" "Libre Franklin"   a specimen sheet with the site's own headings and text
//   npm run font -- --try "Asap" "Libre Franklin"        the home page in each font, desktop and phone, next to the
//                                                        current one; in a temporary copy, the project stays as it is
// The sheet and the screenshots go to werk/lettertype/ (not in git).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
};
const search = option('search');
const onlySource = option('source');
const displayName = option('display');
const positional = args.filter((arg, index) => !arg.startsWith('--') && !['--display', '--search', '--source', '--mono'].includes(args[index - 1]));
const textName = positional[0];
// --check, --specimen or --try: every name is a candidate, "Text+Heading" for a pair.
const mode = ['check', 'specimen', 'try'].find((name) => args.includes(`--${name}`));
const candidates = positional.map((entry) => {
  const [text, display] = entry.split('+').map((part) => part.trim());
  return { text, display, label: display ? `${text} + ${display}` : text };
});

const FONTS = 'public/fonts';
const ALLOWED = /^(itf[_ ]ffl|(sil[_ ])?ofl|ofl-1\.1|apache|apache-2\.0|ufl|ufl-1\.0)$/i;
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fileBase = (name) => name.replace(/[^A-Za-z0-9]+/g, '');

async function json(url) {
  const response = await fetch(url);
  if (!response.ok) return null;
  return response.json();
}

let fontshareList;
async function fontshareFonts() {
  fontshareList ??= (await json('https://api.fontshare.com/v2/fonts?limit=500'))?.fonts ?? [];
  return fontshareList;
}

if (search) {
  const query = search.toLowerCase();
  const fontshare = (await fontshareFonts()).filter(
    (font) => font.name.toLowerCase().includes(query) || String(font.category).toLowerCase().includes(query),
  );
  const fontsource = ((await json('https://api.fontsource.org/v1/fonts')) ?? []).filter(
    (font) => font.family.toLowerCase().includes(query) || font.category.toLowerCase().includes(query),
  );
  for (const font of fontshare) console.log(`fontshare   ${font.name.padEnd(28)} ${font.category} · ${font.license_type}`);
  for (const font of fontsource.slice(0, 60)) {
    console.log(`fontsource  ${font.family.padEnd(28)} ${font.category} · ${font.license}${font.variable ? ' · variable' : ''}${font.styles.includes('italic') ? ' · italic' : ''}`);
  }
  if (!fontshare.length && !fontsource.length) console.log(`Nothing found for "${search}".`);
  process.exit(0);
}

if (!textName) {
  console.error('Usage: npm run font -- "<family>" [--display "<family>"]   or   npm run font -- --search "<word>"');
  console.error('       npm run font -- --check | --specimen | --try "<family>" "<family>+<heading family>" …');
  process.exit(1);
}

if (mode === 'check') {
  const { fontsInUse } = await import('./lib/variety.mjs');
  const inUse = fontsInUse();
  for (const candidate of candidates) {
    for (const [role, name] of [['text', candidate.text], ['headings', candidate.display]]) {
      if (!name) continue;
      // One family that cannot be fetched is reported, the rest of the shortlist still gets checked.
      const font = await resolve(name).catch((error) => {
        console.log(`✗ ${name}: ${error.message}\n`);
        return undefined;
      });
      if (font === undefined) continue;
      if (!font) {
        console.log(`✗ ${name}: not on Fontshare, Fontsource or Google Fonts\n`);
        continue;
      }
      const styles = ['normal', 'italic'].map((style) => {
        const weights = font.faces.filter((face) => face.style === style).map((face) => face.weight.replace(' ', '–'));
        return weights.length ? `${style === 'normal' ? 'upright' : 'italic'} ${weights.join(', ')}` : '';
      });
      const kb = Math.round(font.faces.reduce((sum, face) => sum + face.data.length, 0) / 1024);
      const users = inUse.get(font.family);
      // Static italics only in a light weight: the browser fakes the semibold italic of the emphasis.
      const italics = font.faces.filter((face) => face.style === 'italic');
      const fakeBold = italics.length && italics.every((face) => !face.weight.includes(' ') && Number(face.weight) < 600);
      console.log(`${font.family}${candidate.display ? ` (${role})` : ''}`);
      console.log(`  ${font.source} · ${font.license}${ALLOWED.test(String(font.licenseId).trim()) ? '' : ' · NOT a licence for commercial web use'} · ${font.category}`);
      console.log(
        `  ${styles.filter(Boolean).join(' · ')}${styles[1] ? '' : ' · NO italic'}${fakeBold ? ' (the semibold emphasis would be faked)' : ''}` +
          ` · ${font.faces.length} file${font.faces.length === 1 ? '' : 's'}, ${kb} kB` +
          `${kb > 150 ? ' (above 150 kB)' : ''} · ${users ? `in use by ${users.join(', ')}` : 'no other client has it'}\n`,
      );
    }
  }
  process.exit(0);
}

if (mode === 'specimen' || mode === 'try') {
  const { specimen, tryFonts } = await import('./lib/font-trial.mjs');
  if (mode === 'specimen') await specimen(candidates, { resolve });
  else await tryFonts(candidates, { source: onlySource });
  process.exit(0);
}

/** Finds a family and returns its faces: { family, category, source, license, url, faces: [{ style, weight, data }] }. */
async function resolve(name) {
  const sources = { fontshare: fromFontshare, fontsource: fromFontsource, google: fromGoogle };
  if (onlySource) return sources[onlySource]?.(name) ?? null;
  // Fontshare's own families come from Fontshare; a Google family it mirrors under the OFL comes from Fontsource first.
  const onFontshare = (await fontshareFonts()).find((font) => font.name.toLowerCase() === name.toLowerCase());
  if (onFontshare?.license_type === 'itf_ffl') return (await fromFontshare(name)) ?? (await fromFontsource(name)) ?? (await fromGoogle(name));
  return (await fromFontsource(name)) ?? (await fromFontshare(name)) ?? (await fromGoogle(name));
}

async function fromFontshare(name) {
  const font = (await fontshareFonts()).find((item) => item.name.toLowerCase() === name.toLowerCase());
  if (!font) return null;
  const variable = font.styles.filter((style) => style.is_variable).map((style) => style.weight.number);
  const ids = variable.length ? variable : font.styles.filter((style) => [400, 500, 700].includes(style.weight.weight)).map((style) => style.weight.number);
  const css = await (await fetch(`https://api.fontshare.com/v2/css?f[]=${font.slug}@${ids.join(',')}&display=swap`)).text();
  const blocks = css.split('@font-face').slice(1).filter((block) => block.includes(`'${font.name}'`));
  const faces = await Promise.all(
    blocks.map(async (block) => ({
      style: /font-style:\s*italic/.test(block) ? 'italic' : 'normal',
      weight: block.match(/font-weight:\s*([\d ]+);/)?.[1].trim() ?? '400',
      data: await download(`https:${block.match(/url\('([^']+\.woff2)'\)/)[1]}`),
    })),
  );
  return { family: font.name, category: font.category, source: 'Fontshare', license: font.license_type === 'itf_ffl' ? 'ITF Free Font License' : 'SIL Open Font License', licenseId: font.license_type, url: `https://www.fontshare.com/fonts/${font.slug}`, faces };
}

async function fromFontsource(name) {
  const id = slug(name);
  const font = await json(`https://api.fontsource.org/v1/fonts/${id}`);
  if (!font?.family) return null;
  const base = 'https://cdn.jsdelivr.net/fontsource/fonts';
  const styles = font.styles.includes('italic') ? ['normal', 'italic'] : ['normal'];
  let faces;
  if (font.variable) {
    // The weight axis when there is one; a family that varies in something else (League Gothic: only width) has its
    // file under that axis instead, at its one weight.
    const allAxes = (await json(`https://api.fontsource.org/v1/variable/${id}`))?.axes ?? {};
    const axis = allAxes.wght ? 'wght' : (Object.keys(allAxes)[0] ?? 'wght');
    const axes = allAxes.wght;
    faces = await Promise.all(
      styles.map(async (style) => ({
        style,
        weight: axes ? `${axes.min} ${axes.max}` : '400',
        data: await download(`${base}/${id}:vf@latest/latin-${axis}-${style}.woff2`),
      })),
    );
  } else {
    const weights = font.weights.filter((weight) => [400, 500, 600, 700].includes(weight));
    faces = await Promise.all(
      (weights.length ? weights : font.weights.slice(0, 3)).flatMap((weight) =>
        styles
          .filter((style) => style === 'normal' || weight === 400)
          .map(async (style) => ({ style, weight: String(weight), data: await download(`${base}/${id}@latest/latin-${weight}-${style}.woff2`) })),
      ),
    );
  }
  const source = font.type === 'google' ? 'Google Fonts (via Fontsource)' : 'Fontsource';
  return { family: font.family, category: font.category, source, license: font.license, licenseId: font.license, url: `https://fontsource.org/fonts/${id}`, faces };
}

async function fromGoogle(name) {
  // A modern browser's user agent, so Google answers with WOFF2; only the latin block is kept.
  const agent = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' };
  const family = encodeURIComponent(name).replace(/%20/g, '+');
  // Fontsource mirrors the Google library: its data gives the kind of letter and the weight range Google expects.
  const meta = await json(`https://api.fontsource.org/v1/fonts/${slug(name)}`);
  const range = meta?.variable ? (await json(`https://api.fontsource.org/v1/variable/${slug(name)}`))?.axes?.wght : null;
  const span = range ? `${range.min}..${range.max}` : '100..900';
  let css = '';
  for (const axis of [`ital,wght@0,${span};1,${span}`, `wght@${span}`, 'ital,wght@0,400;0,700;1,400', 'wght@400;700']) {
    const response = await fetch(`https://fonts.googleapis.com/css2?family=${family}:${axis}&display=swap`, { headers: agent });
    if (response.ok) {
      css = await response.text();
      break;
    }
  }
  if (!css) return null;
  const blocks = css.split('/* ').filter((block) => block.startsWith('latin */'));
  const faces = await Promise.all(
    blocks.map(async (block) => ({
      style: /font-style:\s*italic/.test(block) ? 'italic' : 'normal',
      weight: block.match(/font-weight:\s*([\d ]+);/)?.[1].trim() ?? '400',
      data: await download(block.match(/url\((https:[^)]+\.woff2)\)/)[1]),
    })),
  );
  // Everything in the Google Fonts library is under OFL, Apache 2.0 or UFL.
  return { family: meta?.family ?? name, category: meta?.category ?? 'sans-serif', source: 'Google Fonts', license: 'OFL / Apache 2.0 (Google Fonts library)', licenseId: 'ofl', url: `https://fonts.google.com/specimen/${family}`, faces };
}

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** Fallback stack by kind, so the page reads well while the font loads. */
function fallback(category) {
  const kind = String(category).toLowerCase();
  if (kind.includes('serif') && !kind.includes('sans')) return 'ui-serif, Georgia, "Times New Roman", serif';
  if (kind.includes('mono')) return 'ui-monospace, Menlo, monospace';
  return 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
}

// The monospace for buttons and labels stays when the tool runs again without --mono (it is a separate choice).
const currentMono = readFileSync('src/styles/theme.css', 'utf8').match(/--font-mono:\s*"([^"]+)"/)?.[1];
const monoOption = option('mono');
const monoName = monoOption === 'none' ? undefined : (monoOption ?? currentMono);

const roleName = (role) => ({ text: 'text', display: 'headings', mono: 'buttons and labels' })[role];
const families = [];
for (const [role, name] of [['text', textName], ['display', displayName], ['mono', monoName]]) {
  if (!name) continue;
  const font = await resolve(name);
  if (!font) {
    console.error(`✗ "${name}" not found on Fontshare, Fontsource or Google Fonts. Try npm run font -- --search "<word>".`);
    process.exit(1);
  }
  if (!ALLOWED.test(String(font.licenseId).trim())) {
    console.error(`✗ ${font.family}: licence "${font.license}" is not on the list of licences that allow commercial web use.`);
    process.exit(1);
  }
  if (!font.faces.length) {
    console.error(`✗ ${font.family}: no latin WOFF2 files found.`);
    process.exit(1);
  }
  // Buttons and labels never need an italic, and a static family only its regular and medium.
  if (role === 'mono') {
    font.faces = font.faces.filter((face) => face.style === 'normal');
    const variable = font.faces.some((face) => face.weight.includes(' '));
    if (!variable) font.faces = font.faces.filter((face) => ['400', '500'].includes(String(face.weight)));
    if (!font.faces.length) {
      console.error(`✗ ${font.family}: no upright regular or medium WOFF2 files found.`);
      process.exit(1);
    }
  }
  families.push({ ...font, role });
}
if (families[1]?.role === 'display' && families[0].family === families[1].family) families.splice(1, 1);

// Files: <Family>-Variable.woff2 / -VariableItalic.woff2, or <Family>-<weight>[-Italic].woff2 for static faces.
mkdirSync(FONTS, { recursive: true });
for (const font of families) {
  for (const face of font.faces) {
    const variable = face.weight.includes(' ');
    face.file = `${fileBase(font.family)}-${variable ? 'Variable' : face.weight}${face.style === 'italic' ? (variable ? 'Italic' : '-Italic') : ''}.woff2`;
    writeFileSync(join(FONTS, face.file), face.data);
  }
}

// fonts.css: the text family's upright face is preloaded (Base.astro), and the display family's when there is one:
// both are above the fold. Italics swap in.
const faceCss = (font, face) =>
  `${face.style === 'normal' ? '/* preload */\n' : ''}@font-face {\n  font-family: "${font.family}";\n  src: url("/fonts/${face.file}") format("woff2");\n  font-weight: ${face.weight};\n  font-style: ${face.style};\n  font-display: swap;\n}`;
const firstUpright = (font) => font.faces.findIndex((face) => face.style === 'normal');
const css = [
  `/* Self-hosted fonts, WOFF2 only, written by npm run font (tools/font.mjs): never load them from Google or any other\n   CDN (privacy). ${families.map((font) => `${font.family} (${roleName(font.role)}, ${font.source}, ${font.license})`).join('; ')}.\n   Base.astro preloads the faces marked "preload"; og/og-image.html and npm run icons read this file too. */`,
  ...families.flatMap((font) =>
    font.faces.map((face, index) => (index === firstUpright(font) ? faceCss(font, face) : faceCss(font, face).replace('/* preload */\n', ''))),
  ),
].join('\n\n');
writeFileSync('src/styles/fonts.css', `${css}\n`);

// theme.css tokens: --font-sans for text, --font-display for headings (h1 to h3, global.css).
const text = families.find((font) => font.role === 'text');
const display = families.find((font) => font.role === 'display');
const mono = families.find((font) => font.role === 'mono');
let theme = readFileSync('src/styles/theme.css', 'utf8');
theme = theme.replace(/--font-sans:\s*[^;]+;/, `--font-sans: "${text.family}", ${fallback(text.category)};`);
const displayValue = display ? `"${display.family}", ${fallback(display.category)}` : 'var(--font-sans)';
theme = /--font-display:/.test(theme)
  ? theme.replace(/--font-display:\s*[^;]+;/, `--font-display: ${displayValue};`)
  : theme.replace(/(--font-sans:[^;]+;)/, `$1\n  --font-display: ${displayValue};`);
if (mono) {
  const monoValue = `--font-mono: "${mono.family}", ui-monospace, Menlo, monospace;`;
  theme = /--font-mono:/.test(theme) ? theme.replace(/--font-mono:\s*[^;]+;/, monoValue) : theme.replace(/(--font-display:[^;]+;)/, `$1\n  ${monoValue}`);
} else {
  theme = theme.replace(/\n[ \t]*--font-mono:[^;]+;[^\n]*/, '');
}
writeFileSync('src/styles/theme.css', theme);

// Licences, and font files nothing uses any more.
writeFileSync(
  join(FONTS, 'LICENSES.md'),
  ['# Lettertypes', '', ...families.map((font) => `- **${font.family}**: ${font.source}, ${font.license}. ${font.url}`), ''].join('\n'),
);
const used = new Set(families.flatMap((font) => font.faces.map((face) => face.file)));
const removed = readdirSync(FONTS).filter((file) => file.endsWith('.woff2') && !used.has(file));
for (const file of removed) rmSync(join(FONTS, file));

for (const font of families) {
  const kb = Math.round(font.faces.reduce((sum, face) => sum + face.data.length, 0) / 1024);
  console.log(`✓ ${font.family} (${roleName(font.role)}) from ${font.source}, ${font.license}: ${font.faces.map((face) => face.file).join(', ')} · ${kb} kB`);
  if (kb > 150) console.log(`  ! ${kb} kB: above the 150 kB for one family in CLAUDE.md ("Lettertype")`);
}
if (removed.length) console.log(`  removed: ${removed.join(', ')}`);
if (mono) console.log(`  ${mono.family} is --font-mono: only the 'mono' voice uses it (interaction.ui in src/design.ts).`);
console.log('  Next: npm run build, look at the pages on desktop and phone (’ “ ” € é ë), then npm run og and npm run icons.');
console.log('  Each font wants its own heading tracking (--tracking-display, -display-sm, -heading-lg in theme.css), and');
console.log('  widths in ch follow the width of its zero: see "Na het installeren" in CLAUDE.md.');
if (!existsSync('src/styles/fonts.css')) process.exitCode = 1;
