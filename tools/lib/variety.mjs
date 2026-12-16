// Keeps client sites from looking alike (CLAUDE.md, "Navigatie" and "Lettertype"): reads which BYQ component the nav
// comes from and which fonts theme.css uses, and compares them with the other client sites next to this one. Source
// files only, no browser.
//
// The origin is the first BYQ id in the header comment of src/components/Nav.astro, in parentheses or right after
// "BYQ", e.g. `// Structure adapted from BYQ "Fixed Navbar" (cultureexchange-navigation-1)`. The mode comes from the
// `**Modus:**` line in DESIGN.md.
import { existsSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join, resolve } from 'node:path';

/** The starter's own nav: fine in Basis mode, never the nav of a Next level site. */
export const BASIS_NAV = 'hollow-navigation-bar-1';

const NAV_FILE = join('src', 'components', 'Nav.astro');

/** The first BYQ id in the nav's header comment, or '' when it names none. */
export function navOrigin(dir) {
  const file = join(dir, NAV_FILE);
  if (!existsSync(file)) return null;
  const header = readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => line.trimStart().startsWith('//'))
    .slice(0, 30)
    .join('\n');
  return header.match(/(?:\(|BYQ\s+)([a-z0-9]+(?:-[a-z0-9]+)*-\d+)/)?.[1] ?? '';
}

/** 'Next level', 'Basis' or '' (not filled in yet). */
export function designMode(dir) {
  const file = join(dir, 'DESIGN.md');
  if (!existsSync(file)) return '';
  const mode = readFileSync(file, 'utf8').match(/\*\*Modus:\*\*\s*`?(Next level|Basis)/i)?.[1] ?? '';
  return /next/i.test(mode) ? 'Next level' : mode ? 'Basis' : '';
}

/** Sibling client sites: the folders next to this one, and ~/Documents/Vexio/klanten. */
function otherSites(dir) {
  const self = realpathSync(dir);
  const roots = new Set([resolve(dir, '..'), join(homedir(), 'Documents', 'Vexio', 'klanten')]);
  const sites = new Map();
  for (const root of roots) {
    if (!existsSync(root)) continue;
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const path = realpathSync(join(root, entry.name));
      if (path !== self && existsSync(join(path, NAV_FILE))) sites.set(path, basename(path));
    }
  }
  return sites;
}

/** The other client sites as { dir, name } (for the design direction, lib/direction.mjs). */
export function otherClientSites(dir = '.') {
  return [...otherSites(dir)].map(([path, name]) => ({ dir: path, name }));
}

/** Warnings about the nav of the site in `dir`. */
export function checkNavVariety(dir = '.') {
  const origin = navOrigin(dir);
  if (origin === null) return [];
  const mode = designMode(dir);
  const warnings = [];
  if (!origin) {
    warnings.push(`${NAV_FILE} names no BYQ origin in its header, e.g. BYQ "…" (some-navigation-1): add it, so QA can compare navs`);
    return warnings;
  }
  if (origin === BASIS_NAV) {
    if (mode === 'Next level') {
      warnings.push(`Next level site with the starter's Basis nav (${BASIS_NAV}): choose this client's own nav from BYQ (CLAUDE.md, "Navigatie")`);
    }
    return warnings; // Basis sites share the Basis nav on purpose.
  }
  const same = [...otherSites(dir)].filter(([path]) => navOrigin(path) === origin).map(([, name]) => name);
  if (same.length) {
    warnings.push(`same nav as ${same.join(', ')} (${origin}): choose another, or note in DESIGN.md why this one`);
  }
  return warnings;
}

/** The starter's own font: fine in Basis mode, never the only font of a Next level site (CLAUDE.md, "Lettertype"). */
export const BASIS_FONT = 'Satoshi';

/** The site's font families from theme.css: the text font, and the heading font when it differs. */
export function fontFamilies(dir) {
  const file = join(dir, 'src', 'styles', 'theme.css');
  if (!existsSync(file)) return [];
  const theme = readFileSync(file, 'utf8');
  const first = (token) => theme.match(new RegExp(`--font-${token}:\\s*["']([^"']+)["']`))?.[1];
  return [...new Set([first('sans'), first('display')].filter(Boolean))];
}

/** The fonts of the other client sites: family → the sites that use it (for npm run font -- --check). */
export function fontsInUse(dir = '.') {
  const users = new Map();
  for (const [path, name] of otherSites(dir)) {
    for (const family of fontFamilies(path)) users.set(family, [...(users.get(family) ?? []), name]);
  }
  return users;
}

/** Warnings about the fonts of the site in `dir`. */
export function checkFontVariety(dir = '.') {
  const fonts = fontFamilies(dir);
  if (!fonts.length) return [];
  const warnings = [];
  if (designMode(dir) === 'Next level' && fonts.length === 1 && fonts[0] === BASIS_FONT) {
    warnings.push(`Next level site with the starter's font (${BASIS_FONT}) only: choose this client's own font with npm run font (CLAUDE.md, "Lettertype")`);
  }
  if (fonts.length === 1 && fonts[0] === BASIS_FONT) return warnings; // Basis sites share Satoshi on purpose.
  const key = [...fonts].sort().join(' + ');
  const same = [...otherSites(dir)].filter(([path]) => [...fontFamilies(path)].sort().join(' + ') === key).map(([, name]) => name);
  if (same.length) warnings.push(`same fonts as ${same.join(', ')} (${key}): choose another, or note in DESIGN.md why these`);
  return warnings;
}

/** The starter's quiet states: fine in Basis mode, never on a Next level site (CLAUDE.md, "Beweging van knoppen en links"). */
export const BASIS_MOTION = { button: 'basis', link: 'thicken', arrow: 'nudge' };
/** What every Next level site had before the choice existed: .btn-roll, .link-draw, .arrow-shoot. */
const LEGACY_MOTION = { button: 'roll', link: 'draw', arrow: 'shoot' };

/** Every file under src/ with one of these extensions, as text (small sites: a few hundred files). */
function sourceText(dir) {
  const walk = (folder) =>
    !existsSync(folder)
      ? []
      : readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
          const path = join(folder, entry.name);
          if (entry.isDirectory()) return walk(path);
          return /\.(astro|css|ts)$/.test(entry.name) ? [readFileSync(path, 'utf8')] : [];
        });
  return walk(join(dir, 'src')).join('\n');
}

/**
 * The hover motion of a site: its choice in src/design.ts (sites on the new system), the old roll + draw + shoot when
 * it still uses .btn-roll, or null for an older site with hovers of its own (not compared).
 */
export function motionOf(dir) {
  const design = join(dir, 'src', 'design.ts');
  const button = join(dir, 'src', 'components', 'ui', 'Button.astro');
  if (existsSync(design) && existsSync(button) && readFileSync(button, 'utf8').includes('btn-motion')) {
    const code = readFileSync(design, 'utf8');
    const pick = (name) => code.match(new RegExp(`^\\s+${name}:\\s*'([a-z]+)'`, 'm'))?.[1];
    const motion = { button: pick('button'), link: pick('link'), arrow: pick('arrow') };
    if (motion.button && motion.link && motion.arrow) return motion;
  }
  return /\bbtn-roll\b/.test(sourceText(dir).replace(/^\s*(\/\/|\*|\/\*).*$/gm, '')) ? LEGACY_MOTION : null;
}

const key = (motion) => `${motion.button} + ${motion.link} + ${motion.arrow}`;

/** Warnings about the button, link and arrow motion of the site in `dir`. */
export function checkMotionVariety(dir = '.') {
  const motion = motionOf(dir);
  if (!motion) return [];
  const warnings = [];
  const basis = key(motion) === key(BASIS_MOTION);
  if (designMode(dir) === 'Next level') {
    if (basis) {
      warnings.push(`Next level site with the starter's quiet hovers (${key(motion)}): choose this client's own in src/design.ts (npm run motion)`);
    } else if (key(motion) === key(LEGACY_MOTION)) {
      warnings.push(`the hovers every earlier site has (${key(motion)}): choose another combination in src/design.ts (npm run motion)`);
    }
  }
  if (basis) return warnings; // Basis sites share the quiet states on purpose.
  const same = [...otherSites(dir)].filter(([path]) => { const other = motionOf(path); return other && key(other) === key(motion); }).map(([, name]) => name);
  if (same.length) warnings.push(`same hovers as ${same.join(', ')} (${key(motion)}): choose another combination in src/design.ts (npm run motion), or note in DESIGN.md why`);
  return warnings;
}

/**
 * The voice of the buttons, nav and labels and the shape of the buttons (src/design.ts, src/lib/ui-voice.ts), or null
 * for an older site without the choice (not compared). A design.ts without them has the starter's own.
 */
export function uiOf(dir) {
  const design = join(dir, 'src', 'design.ts');
  if (!existsSync(design) || !existsSync(join(dir, 'src', 'lib', 'ui-voice.ts'))) return null;
  const code = readFileSync(design, 'utf8');
  const pick = (name) => code.match(new RegExp(`^\\s+${name}:\\s*'([a-z-]+)'`, 'm'))?.[1];
  return { ui: pick('ui') ?? 'sentence', shape: pick('shape') ?? 'plain' };
}

/** The monospace installed for the 'mono' voice (--font-mono in theme.css), if any. */
function monoFont(dir) {
  const file = join(dir, 'src', 'styles', 'theme.css');
  return existsSync(file) ? readFileSync(file, 'utf8').match(/--font-mono:\s*["']([^"']+)["']/)?.[1] : undefined;
}

/** Warnings about the voice and button shape of the site in `dir` (CLAUDE.md, "Knoppen en labels"). */
export function checkUiVariety(dir = '.') {
  const ui = uiOf(dir);
  if (!ui) return [];
  const warnings = [];
  const mono = monoFont(dir);
  if (ui.ui === 'mono' && !mono) warnings.push(`the 'mono' voice without a monospace of its own: npm run font -- "<text font>" --mono "<family>"`);
  if (ui.ui !== 'mono' && mono) warnings.push(`${mono} is installed as --font-mono, but only the 'mono' voice uses it: choose 'mono' in src/design.ts, or remove it (npm run font -- … --mono none)`);
  if (designMode(dir) !== 'Next level') return warnings; // Basis sites share the starter's buttons on purpose.
  if (ui.ui === 'sentence') {
    warnings.push(`Next level site with the starter's 18px bold buttons and labels ('sentence'): choose 'compact', 'caps' or 'mono' in src/design.ts (npm run motion), or note in DESIGN.md why`);
  }
  const key = (path, own) => `${fontFamilies(path).sort().join(' + ')} · ${own.ui} + ${own.shape}`;
  const mine = key(dir, ui);
  const same = [...otherSites(dir)].filter(([path]) => { const other = uiOf(path); return other && key(path, other) === mine; }).map(([, name]) => name);
  if (same.length) warnings.push(`same fonts, voice and button shape as ${same.join(', ')} (${mine}): change one of them, or note in DESIGN.md why`);
  return warnings;
}

/**
 * Gems that do a job anyone may need and look the same wherever they are (a photo viewer, filter chips, tabs): free
 * to use on every site. Every other gem is a recognisable piece of design (CLAUDE.md, "Modus").
 */
export const FUNCTIONAL_GEMS = new Set(['image-lightbox-viewer-01', 'filter-chips-01', 'tab-underline-01']);

/** The BYQ gems a site uses: every gem id (name-01) in its source, as the header comments of its sections name them. */
export function gemsOf(dir) {
  const code = sourceText(dir);
  return [...new Set(code.match(/\b[a-z]+(?:-[a-z0-9]+)+-0[1-9]\b/g) ?? [])].sort();
}

/** Warnings about gems that other client sites already use (functional gems excepted). */
export function checkGemVariety(dir = '.') {
  const mine = gemsOf(dir).filter((gem) => !FUNCTIONAL_GEMS.has(gem));
  if (!mine.length) return [];
  const others = [...otherSites(dir)].map(([path, name]) => ({ name, gems: new Set(gemsOf(path)) }));
  return mine.flatMap((gem) => {
    const same = others.filter((site) => site.gems.has(gem)).map((site) => site.name);
    return same.length
      ? [`gem ${gem} is also on ${same.join(', ')}: choose another, or build the leading reference's own motion (npm run gems; CLAUDE.md, "Modus")`]
      : [];
  });
}

/**
 * The starter's shared sections and the BYQ component each one comes from. A site that still shows one in that form
 * looks like every other site that does (CLAUDE.md, "Ontwerp"): Next level gives it the form of the leading
 * reference's section.
 */
export const STARTER_SECTIONS = {
  'Process.astro': 'kelvin-process-1',
  'FaqAccordion.astro': 'kelvin-faq-1',
  'Faq.astro': 'evermind-faq-1',
  'Contact.astro': 'consult-craft-contact-1',
  'Practical.astro': 'for-human-contact-1',
};

/** The starter sections a site still shows in the starter's form: the file names the starter's BYQ id in its header
 *  and a page uses it (not /voorstel or the proof sheet, which are Vexio's own). */
export function starterSectionsOf(dir) {
  const sections = join(dir, 'src', 'components', 'sections');
  const pagesDir = join(dir, 'src', 'pages');
  const pages = (folder) =>
    !existsSync(folder)
      ? []
      : readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
          const path = join(folder, entry.name);
          if (entry.isDirectory()) return pages(path);
          return entry.name.endsWith('.astro') && !['voorstel.astro', 'beweging.astro'].includes(entry.name) ? [readFileSync(path, 'utf8')] : [];
        });
  const pageCode = pages(pagesDir).join('\n');
  return Object.entries(STARTER_SECTIONS).flatMap(([file, id]) => {
    const path = join(sections, file);
    if (!existsSync(path)) return [];
    const header = readFileSync(path, 'utf8').split('\n').slice(0, 12).join('\n');
    const used = new RegExp(`sections/${file.replace('.', '\\.')}['"]`).test(pageCode);
    return header.includes(id) && used ? [{ file, id }] : [];
  });
}

/** Warnings about starter sections a Next level site still shows in the starter's form, as other clients do. */
export function checkSectionVariety(dir = '.') {
  if (designMode(dir) !== 'Next level') return []; // Basis sites keep the starter's sections on purpose.
  const mine = starterSectionsOf(dir);
  if (!mine.length) return [];
  const others = [...otherSites(dir)].map(([path, name]) => ({ name, ids: new Set(starterSectionsOf(path).map((section) => section.id)) }));
  return mine.flatMap(({ file, id }) => {
    const same = others.filter((site) => site.ids.has(id)).map((site) => site.name);
    return same.length
      ? [`${file} still has the starter's form (${id}), as on ${same.join(', ')}: give it the form of a section of the leading reference, or another BYQ component (CLAUDE.md, "Ontwerp")`]
      : [];
  });
}
