// Measures a reference site, so its typography and its sections can be taken over as measured, not by eye
// (CLAUDE.md, "Wat u overneemt"). For the leading reference, and for any other site whose sections may be used.
// Opens the site on a laptop (1440×900) and a phone (390×844), scrolls through it (lazy images, scroll animations),
// and reads with getComputedStyle per role (h1, h2, h3, running text, nav links, buttons, small labels): the font,
// size, weight, letter spacing, line height and capitals. Lists the sections from top to bottom with their heading,
// background, height, columns and images. Checks every font with npm run font -- --check, and proposes a free
// look-alike for a commercial one (tools/lib/font-alternatives.mjs). Proposes the tokens for theme.css and
// src/design.ts.
// Writes werk/referentie/<host>.md, <host>-desktop.jpg (first screen), <host>-mobiel.jpg and <host>-pagina.jpg (the
// whole page, narrow). Read-only: the project does not change.
//
// Usage, from a client repo or the starter:
//   npm run referentie -- https://www.voorbeeld.com                  one site
//   npm run referentie -- https://a.com https://b.com                 several (the first is the leading one)
//   npm run referentie -- https://a.com --hide='.cookie-banner'       hide a cookie bar or pop-up first
//   npm run referentie -- github:vg-vastgoed                         a Vexio demo that was not wanted and is offline:
//                                                                     built from its repo and measured
//                                                                     (tools/lib/demo-repo.mjs); also gives
//                                                                     <repo>-volledig.jpg to put in Eagle
//   npm run referentie -- https://www.framer.com/templates/…          a template or showcase page (Framer, Webflow,
//                                                                     Awwwards …): the live site behind it is measured;
//                                                                     a Dribbble or Behance shot is a picture, skipped
//                                                                     (tools/lib/resolve-reference.mjs)
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { alternativesFor } from './lib/font-alternatives.mjs';
import { resolveReference } from './lib/resolve-reference.mjs';
import { demoRepo, serveDemo } from './lib/demo-repo.mjs';
import { launchChrome, scrollThrough, sleep, VIEWPORTS } from './lib/browser.mjs';

const args = process.argv.slice(2);
const urls = args.filter((arg) => !arg.startsWith('--')).map((url) => (/^(https?:\/\/|github:)/.test(url) ? url : `https://${url}`));
const hide = args.find((arg) => arg.startsWith('--hide='))?.slice(7);
if (!urls.length) {
  console.error('Usage: npm run referentie -- https://www.voorbeeld.com [https://…] [--hide=".cookie-banner"]');
  process.exit(1);
}
const OUT = join('werk', 'referentie');
mkdirSync(OUT, { recursive: true });

// In the page: the style of every role, the sections, and the fonts that loaded.
function measure({ sections }) {
  const visible = (el) => {
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0.05;
  };
  const text = (el) => (el.innerText || '').trim().replace(/\s+/g, ' ');
  // innerText applies text-transform, so this catches capitals set in CSS and capitals typed as such.
  const capitals = (value) => /[A-Za-zÀ-ÿ]{2}/.test(value) && value === value.toUpperCase();
  // The size as drawn: a heading scaled up with a transform (a Framer fit-text or ticker) has a small font-size.
  const drawn = (el) => {
    const scale = el.offsetHeight ? el.getBoundingClientRect().height / el.offsetHeight : 1;
    return parseFloat(getComputedStyle(el).fontSize) * (scale > 1.05 ? scale : 1);
  };
  const read = (el) => {
    const style = getComputedStyle(el);
    const size = drawn(el);
    // Spacing and leading are relative to the font-size itself, before a transform scales both.
    const base = parseFloat(style.fontSize);
    const value = text(el);
    return {
      family: style.fontFamily,
      size: Math.round(size * 10) / 10,
      weight: Number(style.fontWeight),
      tracking: style.letterSpacing === 'normal' ? 0 : Math.round((parseFloat(style.letterSpacing) / base) * 1000) / 1000,
      leading: style.lineHeight === 'normal' ? null : Math.round((parseFloat(style.lineHeight) / base) * 100) / 100,
      transform: style.textTransform,
      caps: capitals(value),
      italic: style.fontStyle === 'italic',
      sample: value.slice(0, 48),
    };
  };
  // The most common style among the elements, weighted by their text: what a reader sees most.
  const common = (elements) => {
    const groups = new Map();
    for (const el of elements) {
      const style = read(el);
      if (!style.sample) continue;
      const key = [style.family, style.size, style.weight, style.caps].join('|');
      const group = groups.get(key) ?? { style, weight: 0, count: 0 };
      // Each element counts once, so a few long intros do not outweigh the many paragraphs of running text.
      group.weight += 1 + Math.min(text(el).length, 200) / 1000;
      group.count += 1;
      groups.set(key, group);
    }
    const best = [...groups.values()].sort((a, b) => b.weight - a.weight)[0];
    return best ? { ...best.style, count: best.count } : null;
  };
  const all = (selector) => [...document.querySelectorAll(selector)].filter(visible);
  const inChrome = (el) => el.closest('header, nav, [role="navigation"], footer');
  // Cookie bars and consent dialogs are not the site's design.
  // Template badges ("Remix for free", "Made in Webflow") are not the site's design either.
  const inConsent = (el) =>
    el.closest('[id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i], [class*="gdpr" i], [id*="onetrust" i], [id*="framer-badge" i], [class*="framer-badge" i], .w-webflow-badge, a[href*="framer.com"], a[href*="framer.link"], a[href*="webflow.com"]');
  const solid = (colour) => {
    const match = colour.match(/rgba?\(([^)]+)\)/);
    if (!match) return false;
    const parts = match[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return parts.length < 4 || parts[3] > 0.5;
  };
  const isButton = (el) => {
    const style = getComputedStyle(el);
    const value = text(el);
    if (value.length < 2 || value.length > 40 || el.getBoundingClientRect().height < 28) return false;
    return solid(style.backgroundColor) || parseFloat(style.borderTopWidth) >= 1 || parseFloat(style.borderBottomWidth) >= 1 && parseFloat(style.paddingLeft) >= 8;
  };

  const buttons = all('a, button').filter((el) => isButton(el) && !inConsent(el) && !/cookie|accept|akkoord|consent|weiger/i.test(text(el)));
  // A button's label can sit in a span with its own type: read the element with the most text inside it.
  const labelOf = (el) => [el, ...el.querySelectorAll('*')].filter((node) => visible(node) && text(node) === text(el)).pop() ?? el;
  // The shape from the main button: the largest one in the first screen outside the nav, else the first one.
  const firstScreen = buttons.filter((el) => !inChrome(el) && el.getBoundingClientRect().top < window.innerHeight);
  const first = firstScreen.sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0] ?? buttons[0];
  let shape = null;
  if (first) {
    const box = first.getBoundingClientRect();
    const style = getComputedStyle(first);
    const radius = parseFloat(style.borderTopLeftRadius) || 0;
    const icon = first.querySelector('svg, img, i');
    const iconBox = icon?.getBoundingClientRect();
    shape = {
      height: Math.round(box.height),
      radius: Math.round(radius),
      pill: radius >= box.height / 2 - 1,
      icon: Boolean(icon),
      iconInDisc: Boolean(icon && iconBox && icon.parentElement !== first && parseFloat(getComputedStyle(icon.parentElement).borderTopLeftRadius) >= iconBox.height / 2),
      fill: solid(style.backgroundColor),
      border: parseFloat(style.borderTopWidth) >= 1,
      sample: text(first).slice(0, 40),
    };
  }

  // Without an h1 (headings as divs): the largest text in the first screen.
  const largest = () =>
    all('body *')
      .filter((el) => el.children.length === 0 && text(el).length > 2 && !inChrome(el) && !inConsent(el) && el.getBoundingClientRect().top < window.innerHeight)
      .sort((a, b) => drawn(b) - drawn(a))
      .slice(0, 1);
  const content = (selector) => all(selector).filter((el) => !inChrome(el) && !inConsent(el));
  const roles = {
    // The h1, unless the first screen shows a much larger text (a template whose h1 is the small name above it).
    h1: (() => {
      const h1 = common(content('h1').slice(0, 1));
      const big = common(largest());
      return !h1 || (big && big.size > h1.size * 1.5) ? big : h1;
    })(),
    h2: common(content('h2')),
    h3: common(content('h3')),
    // Real paragraphs: short lines are captions, list rows or text inside an app screenshot.
    body: common(content('p').filter((el) => text(el).length > 80)) ?? common(content('p, li').filter((el) => text(el).length > 40)),
    nav: common(all('header a, nav a').filter((el) => !isButton(el) && el.getBoundingClientRect().top < 200 && text(el).length < 30)),
    button: common(buttons.map(labelOf)),
    label: common(
      all('span, p, div, small, dt, h4, h5, h6, li')
        .filter((el) => el.children.length === 0 && !inChrome(el) && !inConsent(el) && !el.closest('a, button'))
        .filter((el) => { const value = text(el); return value.length > 1 && value.length < 40 && parseFloat(getComputedStyle(el).fontSize) <= 15 && capitals(value); }),
    ),
  };

  const fonts = [...new Set([...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family.replace(/["']/g, '')))];
  if (!sections) return { roles, shape, fonts };

  // Sections: the blocks of the page from top to bottom. Descend through wrappers that hold one big block.
  const blocksOf = (el) => [...el.children].filter((child) => visible(child) && child.getBoundingClientRect().height > 80 && !['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(child.tagName));
  let root = document.querySelector('main') ?? document.body;
  for (let i = 0; i < 6 && blocksOf(root).length === 1; i++) root = blocksOf(root)[0];
  const blocks = [...(root !== document.body && document.querySelector('header') ? [document.querySelector('header')] : []), ...blocksOf(root), ...(root !== document.body && document.querySelector('footer') ? [document.querySelector('footer')] : [])];
  const background = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const colour = getComputedStyle(node).backgroundColor;
      if (solid(colour)) return colour;
    }
    return 'rgb(255, 255, 255)';
  };
  // Columns: the most items side by side in one row, among the descendants a few levels down.
  const columns = (el) => {
    let best = 1;
    const width = el.getBoundingClientRect().width;
    const walk = (node, depth) => {
      if (depth > 5) return;
      const kids = [...node.children].filter((kid) => visible(kid) && kid.getBoundingClientRect().width > width * 0.12);
      const rows = new Map();
      for (const kid of kids) {
        const top = Math.round(kid.getBoundingClientRect().top / 8);
        rows.set(top, (rows.get(top) ?? 0) + 1);
      }
      best = Math.max(best, ...rows.values());
      kids.forEach((kid) => walk(kid, depth + 1));
    };
    walk(el, 0);
    return best;
  };
  const list = blocks.map((el) => {
    const box = el.getBoundingClientRect();
    const heading = el.querySelector('h1, h2, h3');
    const style = getComputedStyle(el);
    return {
      tag: el.tagName.toLowerCase(),
      top: Math.round(box.top + window.scrollY),
      height: Math.round(box.height),
      background: background(el),
      fixed: ['fixed', 'sticky'].includes(style.position),
      heading: heading ? text(heading).slice(0, 70) : '',
      columns: columns(el),
      images: el.querySelectorAll('img, picture, svg image').length,
      video: el.querySelectorAll('video, iframe[src*="vimeo"], iframe[src*="youtube"]').length,
      form: Boolean(el.querySelector('form, input, textarea')),
      words: text(el).split(' ').length,
    };
  });
  return { roles, shape, fonts, sections: list, height: document.documentElement.scrollHeight };
}

// "__Inter_a1b2c3", "'Neue Montreal', sans-serif", "Inter Fallback", "Inter Placeholder" (Framer) → "Inter", "Neue Montreal".
const familyName = (stack) =>
  (stack ?? '')
    .split(',')[0]
    .replace(/["']/g, '')
    .replace(/^__/, '')
    .replace(/_[a-f0-9]{5,}$/i, '')
    .replace(/\s*(Fallback|Placeholder)$/i, '')
    .replace(/\s+(Variable|VF|Web|Webfont)$/i, '')
    .replace(/_/g, ' ')
    .trim();
const generic = (stack) => (/monospace|mono/i.test(stack) ? 'mono' : /\bserif\b/i.test(stack) && !/sans-serif/i.test(stack) ? 'serif' : 'sans');

/** Whether npm run font can install a family, and from where. */
function availability(name) {
  try {
    const out = execFileSync('node', ['tools/font.mjs', '--check', name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
    if (out.includes('✗')) return null;
    const source = out.split('\n')[1]?.trim().split(' · ')[0];
    return out.includes('NOT a licence') ? null : (source ?? 'ok');
  } catch {
    return null;
  }
}

const px = (value) => `${Math.round(value * 10) / 10}px`;
/** A fluid size between the phone (390) and the laptop (1440). */
function clampOf(mobile, desktop) {
  if (!mobile || !desktop || Math.abs(desktop - mobile) < 1) return px(desktop ?? mobile);
  const slope = (desktop - mobile) / (1440 - 390);
  const base = mobile - slope * 390;
  return `clamp(${px(Math.min(mobile, desktop))}, ${px(base)} + ${Math.round(slope * 10000) / 100}vw, ${px(Math.max(mobile, desktop))})`;
}
const hex = (colour) => {
  const parts = colour.match(/[\d.]+/g)?.map(Number) ?? [255, 255, 255];
  return `#${parts.slice(0, 3).map((part) => Math.round(part).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};
const em = (value) => `${value ?? 0}em`;

const ROLE_NAMES = { h1: 'h1 (hero)', h2: 'h2 (sectiekop)', h3: 'h3', body: 'lopende tekst', nav: 'navlinks', button: 'knoppen', label: 'labels' };

const browser = await launchChrome();
const reports = [];
try {
  for (const [index, given] of urls.entries()) {
    // A reusable demo from its repo, else a link (a showcase page leads to the live site).
    const repo = demoRepo(given);
    let demo = null;
    if (repo) {
      console.log(`Building the demo ${repo.repo} from its repo …`);
      demo = await serveDemo(repo, OUT).catch((error) => ({ error: error.message }));
      if (demo.error) {
        console.log(`✗ ${given}: ${demo.error}`);
        continue;
      }
    }
    const resolved = demo ? { url: demo.url, kind: 'site', via: 'repo' } : await resolveReference(browser, given);
    if (resolved.error || resolved.kind === 'image') {
      console.log(`✗ ${given}: ${resolved.error ?? `a ${resolved.via} shot is a picture, not a site: nothing to measure (npm run mood keeps it as a detail)`}`);
      continue;
    }
    const url = resolved.url;
    const host = demo ? demo.name : new URL(url).hostname.replace(/^www\./, '');
    console.log(`${index === 0 ? 'Leading' : 'Reference'}: ${url}${resolved.via ? ` (via ${resolved.via})` : ''} …`);
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36');
    const visit = async (viewport) => {
      await page.setViewport(viewport);
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {});
      if (hide) await page.addStyleTag({ content: `${hide} { display: none !important; }` }).catch(() => {});
      // A demo's own labels are no part of its design: the floating demo badge and "Voorbeeld · samen met u in te vullen".
      if (demo) {
        await page.addStyleTag({ content: '[data-demo-badge] { display: none !important; }' }).catch(() => {});
        await page.evaluate(() => document.querySelectorAll('p, span').forEach((el) => /^voorbeeld\s*·/i.test(el.textContent.trim()) && el.remove())).catch(() => {});
      }
      await sleep(1200);
      await scrollThrough(page, { settle: 350 });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.evaluate(() => document.fonts.ready);
      await sleep(800);
    };

    await visit(VIEWPORTS.desktop);
    const desktop = await page.evaluate(measure, { sections: true });
    await page.screenshot({ path: join(OUT, `${host}-desktop.jpg`), type: 'jpeg', quality: 80 });
    const full = await page.screenshot({ fullPage: true, type: 'png', captureBeyondViewport: true }).catch(() => null);
    if (full) await sharp(full, { limitInputPixels: false }).resize({ width: 480 }).jpeg({ quality: 75 }).toFile(join(OUT, `${host}-pagina.jpg`));
    // A demo from its repo is nowhere online: the whole page at full width, to drag into Eagle (tag herbruikbaar).
    // A margin in the page's own colour all round: viewers (Eagle, the app) round the corners of a picture, and the nav
    // sits right against the top edge.
    if (full && demo) {
      const [r, g, b] = (await sharp(full, { limitInputPixels: false }).extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer()).toJSON().data;
      await sharp(full, { limitInputPixels: false })
        .extend({ top: 48, bottom: 48, left: 48, right: 48, background: { r, g, b } })
        .jpeg({ quality: 82 })
        .toFile(join(OUT, `${host}-volledig.jpg`));
    }

    await visit(VIEWPORTS.mobile);
    const mobile = await page.evaluate(measure, { sections: false });
    await page.screenshot({ path: join(OUT, `${host}-mobiel.jpg`), type: 'jpeg', quality: 80 });
    await page.close();
    reports.push({ url: demo ? given : url, host, desktop, mobile, leading: index === 0, via: resolved.via && !demo ? given : null });
    demo?.close();
  }
} finally {
  await browser.close();
}

for (const { url, host, desktop, mobile, leading, via } of reports) {
  const roles = desktop.roles;
  // Fonts: per family the roles it plays, whether it can be self-hosted, and a look-alike when it cannot.
  const families = new Map();
  // A role in a generic family (sans-serif, system-ui: the site set no font there) takes the text font's family.
  const SYSTEM = /^(system-ui|-apple-system|blinkmacsystemfont|ui-sans-serif|ui-serif|ui-monospace|sans-serif|serif|monospace|arial|helvetica|times|times new roman|georgia)$/i;
  const bodyFamily = roles.body && familyName(roles.body.family);
  for (const style of Object.values(roles)) if (style && SYSTEM.test(familyName(style.family)) && bodyFamily && !SYSTEM.test(bodyFamily)) style.family = roles.body.family;
  for (const [role, style] of Object.entries(roles)) {
    if (!style) continue;
    const name = familyName(style.family);
    const entry = families.get(name) ?? { name, roles: [], kind: generic(style.family) };
    entry.roles.push(ROLE_NAMES[role]);
    families.set(name, entry);
  }
  for (const entry of families.values()) {
    entry.source = SYSTEM.test(entry.name) ? null : availability(entry.name);
    entry.alternatives = entry.source ? [] : alternativesFor(entry.name);
  }
  const pick = (role) => {
    const entry = roles[role] && families.get(familyName(roles[role].family));
    return entry ? (entry.source ? entry.name : (entry.alternatives[0] ?? `<een vrije letter als ${entry.name}>`)) : undefined;
  };
  const text = pick('body');
  const display = pick('h1') ?? pick('h2');
  const buttonFont = roles.button && families.get(familyName(roles.button.family));
  const monoButtons = buttonFont?.kind === 'mono';
  const fontCommand = `npm run font -- "${text ?? display}"${display && display !== text ? ` --display "${display}"` : ''}${monoButtons ? ` --mono "${pick('button')}"` : ''}`;

  // The voice of the buttons and labels, and the shape (src/lib/ui-voice.ts).
  const button = roles.button;
  const voice = !button ? 'sentence' : monoButtons ? 'mono' : button.caps ? 'caps' : button.size <= 16.5 ? 'compact' : 'sentence';
  const shape = desktop.shape;
  const shapeName = !shape ? 'plain' : shape.pill && shape.iconInDisc ? 'pill-icon' : shape.pill ? 'pill' : 'plain';

  const size = (role, viewport) => viewport.roles[role]?.size;
  // The smallest small text: 12px in capitals (they read larger), 14px in sentence case (CLAUDE.md, "Knoppen en labels").
  const floor = (style) => (style.caps ? 12 : 14);
  const tokens = [
    roles.h1 && `--text-display: ${clampOf(size('h1', mobile), size('h1', desktop))};`,
    roles.h1 && `--tracking-display: ${em(roles.h1.tracking)};`,
    roles.h1?.leading && `--leading-display: ${roles.h1.leading};`,
    roles.h2 && `--text-heading-lg: ${px(size('h2', desktop))};`,
    roles.h2 && mobile.roles.h2 && `--text-heading-lg-mobile: ${px(size('h2', mobile))};`,
    roles.h2 && `--tracking-heading-lg: ${em(roles.h2.tracking)};`,
    roles.h2 && `--font-weight-heading: ${roles.h2.weight};`,
    roles.h3 && `--text-heading-sm: ${px(size('h3', desktop))};`,
    // Paragraphs above 19px are intros on our scale (--text-lead); running text stays 16 to 19px.
    roles.body && roles.body.size > 19 && `--text-lead: ${clampOf(Math.max(14, size('body', mobile) ?? 16), size('body', desktop))}; /* the reference's paragraphs; --text-body stays 16px */`,
    roles.body && roles.body.size <= 19 && `--text-body: ${px(Math.max(14, roles.body.size))};${roles.body.size < 14 ? ` /* ${px(roles.body.size)} on the reference: never below 14px */` : ''}`,
    roles.body?.leading && `--leading-body: ${roles.body.leading};`,
    shape && `--radius-small: ${shape.pill ? '999px' : px(shape.radius)};`,
  ].filter(Boolean);
  const uiTokens = [
    button && `--ui-button-size: ${px(Math.min(18, Math.max(floor(button), button.size)))};${button.size < floor(button) || button.size > 18 ? ` /* ${px(button.size)} on the reference: ${floor(button)} to 18px */` : ''}`,
    button && `--ui-button-weight: ${button.weight};`,
    button && `--ui-button-tracking: ${em(button.tracking)};`,
    roles.nav && `--ui-label-size: ${px(Math.max(floor(roles.nav), roles.nav.size))};${roles.nav.size < floor(roles.nav) ? ` /* ${px(roles.nav.size)} on the reference */` : ''}`,
    roles.nav && `--ui-label-weight: ${roles.nav.weight};`,
    roles.nav && `--ui-label-tracking: ${em(roles.nav.tracking)};`,
  ].filter(Boolean);

  const row = (role) => {
    const d = desktop.roles[role];
    if (!d) return `| ${ROLE_NAMES[role]} | niet gevonden | | | | | | | |`;
    const m = mobile.roles[role];
    return `| ${ROLE_NAMES[role]} | ${familyName(d.family)} | ${px(d.size)} | ${m ? px(m.size) : '-'} | ${d.weight}${d.italic ? ' cursief' : ''} | ${em(d.tracking)} | ${d.leading ?? 'normal'} | ${d.caps ? 'ja' : 'nee'} | ${d.sample.replace(/\|/g, '/')} |`;
  };

  const sections = desktop.sections.map((section, n) => {
    const facts = [
      `${section.height}px hoog`,
      `achtergrond ${hex(section.background)}`,
      section.columns > 1 && `${section.columns} naast elkaar`,
      section.images && `${section.images} beeld${section.images === 1 ? '' : 'en'}`,
      section.video && 'video',
      section.form && 'formulier',
      section.fixed && 'vast of sticky',
      `${section.words} woorden`,
    ].filter(Boolean);
    return `${n + 1}. ${section.heading ? `“${section.heading}”` : `<${section.tag}> zonder kop`}: ${facts.join(', ')}`;
  });

  const md = [
    `# Referentie: ${host}${leading ? ' (leidend)' : ''}`,
    '',
    `${url}${via ? ` (gevonden via ${via})` : ''}, gemeten op ${new Date().toLocaleDateString('sv-SE')} met npm run referentie (laptop 1440×900, gsm 390×844).`,
    `Beelden: ${host}-desktop.jpg (eerste scherm), ${host}-mobiel.jpg, ${host}-pagina.jpg (de hele pagina).`,
    '',
    leading
      ? 'Van de leidende referentie neemt u het lettertype (of de vrije letter die er het dichtst bij ligt), de maten, het gewicht, de letterafstand, de hoofdletters en grotendeels de secties over, vertaald naar de inhoud van de zaak. Nooit hun teksten, foto\'s, logo of kleuren (CLAUDE.md, "Wat u overneemt").'
      : 'Een extra referentie: secties mogen hieruit komen als Nicolas ze meegaf om uit te kiezen; met een detail erbij enkel dat detail.',
    '',
    '## Lettertypes',
    '',
    '| Familie op de site | Rol | Vrij te installeren | Voorstel |',
    '|---|---|---|---|',
    ...[...families.values()].map((entry) => `| ${entry.name} (${entry.kind}) | ${entry.roles.join(', ')} | ${entry.source ?? 'nee'} | ${entry.source ? entry.name : entry.alternatives.length ? entry.alternatives.join(', ') : 'zoek een vrije letter met npm run font -- --search'} |`),
    '',
    `Geladen op de pagina: ${desktop.fonts.join(', ') || 'geen webfonts'}.`,
    '',
    'Installeren (kijk de alternatieven eerst na met `npm run font -- --specimen "<a>" "<b>"` naast een screenshot van de referentie):',
    '',
    '```',
    fontCommand,
    '```',
    '',
    '## Tekst per rol',
    '',
    '| Rol | Lettertype | Laptop | Gsm | Gewicht | Letterafstand | Regelafstand | Hoofdletters | Voorbeeld |',
    '|---|---|---|---|---|---|---|---|---|',
    ...Object.keys(ROLE_NAMES).map(row),
    '',
    '## Voorstel',
    '',
    `src/design.ts: \`ui: '${voice}'\`, \`shape: '${shapeName}'\`${!button ? ' (geen knoppen gevonden: kies stem en vorm op het oog, naar het eerste scherm)' : ''}${shape ? ` (eerste knop “${shape.sample}”: ${shape.height}px hoog, hoeken ${shape.radius}px${shape.icon ? ', met icoon' : ''}${shape.fill ? ', gevuld' : ''}${shape.border ? ', met rand' : ''})` : ''}.`,
    '',
    'src/styles/theme.css (in `@theme`):',
    '',
    '```css',
    ...tokens,
    '```',
    '',
    'src/styles/theme.css (in `:root`, de fijnregeling van de stem):',
    '',
    '```css',
    ...uiTokens,
    '```',
    '',
    'Kijk na het bouwen de hero en een sectiekop naast de referentie na: de maten zijn gemeten, maar de letterafstand verschilt per lettertype (een vrije letter vraagt soms een andere).',
    '',
    '## Secties (laptop, van boven naar onder)',
    '',
    `De pagina is ${desktop.height}px hoog.`,
    '',
    ...sections,
    '',
  ].join('\n');
  writeFileSync(join(OUT, `${host}.md`), md);
  console.log(`✓ ${join(OUT, `${host}.md`)}: ${families.size} font${families.size === 1 ? '' : 's'}, ${desktop.sections.length} sections · ${fontCommand}`);
}
