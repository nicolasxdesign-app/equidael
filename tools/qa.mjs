// Checks the built site (dist/) the way a visitor meets it, on desktop (1440×900) and mobile (390×844):
// - axe-core on every page, after scrolling through (animations finished) and again with prefers-reduced-motion;
// - JavaScript errors and failed requests;
// - horizontal scroll, and the elements that cause it; and at 320, 768, 1024 and 1280 px (the smallest phones,
//   tablets and small laptops, where BYQ's 767/991 breakpoints often squeeze a layout; with reduced motion, so every
//   entrance is at its end state) also text that runs off the screen inside a fixed bar, such as the nav;
// - text that collides with its own layout, with reduced motion, on desktop, mobile and at those four widths: text that
//   runs over the text of the grid or flex item beside it, letters that run out of their own box, and text or a button
//   cut off by a box with overflow hidden or clip (tools/lib/layout.mjs);
// - Tailwind utilities that have no effect, because the site's own CSS outside @layer sets the same property for that
//   element and wins (warning, tools/lib/cascade.mjs), with reduced motion at every width checked;
// - visible text: TODO, lorem ipsum and (on a client site) starter placeholders (errors), em dashes, English
//   leftovers, je/jouw, straight quotes and a phone number without a tel: link (warnings), and text drawn in a
//   system font because the site's font lacks one of its characters (warning, tools/lib/glyphs.mjs);
// - SEO and GEO per page (tools/lib/seo.mjs): title (max 60 characters) and meta description (70 to 160), lang,
//   canonical, og:image, exactly one h1 and no skipped heading levels, structured data that parses and names the
//   business; across pages: shared titles and descriptions; and the site files: favicons (not the placeholder),
//   og-image, link previews still on previewUrl, robots.txt with sitemap, llms.txt, web app manifest;
// - the proposal's Vexio facts (src/data/vexio.ts) still match vexio-website (tools/lib/vexio-sync.mjs);
// - internal links and #anchors, and whether an anchor still lands on its target when a page loads with it
//   (GSAP ScrollTrigger tends to scroll back to the top);
// - no sideways scroll while the page is scrolled through, before a scroll animation has played (an x-offset or
//   spread-out tiles), without reduced motion, at 1440, 390, 320, 768, 1024 and 1280 px;
// - the mobile menu opens, and Escape and a link in it close it again (the page scrolls afterwards);
// - no names, phone numbers, e-mail addresses, domains or company numbers of another client (lib/foreign-data.mjs);
// - the formId exists in vexio-forms and this site's addresses may post to it (lib/forms-sync.mjs);
// - on a site in the Vexio-portaal (portaal.json): labels, rules, the edit script and the frame (lib/portaal.mjs);
// - the page transition 'title' only on a site with a few pages (lib/direction.mjs);
// - with interaction.hero 'still', nothing in the first screen that still comes in after loading (an intro);
// - the credit to Vexio in the footer, a link to https://www.vexio.be (warning: a replaced footer must keep it);
// - the nav and the fonts are this client's own: not the Basis nav or only Satoshi on a Next level site, not the same
//   BYQ nav or fonts as another client (tools/lib/variety.mjs, from the source files); the voice of buttons and labels
//   not the starter's 'sentence' on a Next level site, a 'mono' voice with its own monospace, and not the same fonts,
//   voice and button shape as another client; no gem another client has (functional ones excepted), and on a Next
//   level site no starter section (werkwijze, FAQ, contact) still in the starter's form when other clients have it;
// - page weight on mobile after scrolling through, against a budget;
// - the rules of this site only, when it has them: tools/lib/site.local.mjs (checkSite), never replaced by
//   sync-starter;
// - a screenshot of every scroll step in qa/shots/, to look at.
// Writes qa/report.md and exits with 1 when there are errors; warnings don't fail the run.
//
// Usage: npm run qa   (builds first)
//        node tools/qa.mjs [--no-shots] [--no-sweep] [--only=/,/contact] [--budget=2.5]   (checks the current dist/)
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import axe from 'axe-core';
import { VIEWPORTS, launchChrome, scrollThrough, serveDist, sleep } from './lib/browser.mjs';
import { checkFontVariety, checkGemVariety, checkMotionVariety, checkNavVariety, checkSectionVariety, checkUiVariety, designMode } from './lib/variety.mjs';
import { fallbackText } from './lib/glyphs.mjs';
import { checkDuplicates, checkEntity, checkPageSeo, checkSiteFiles, headFacts } from './lib/seo.mjs';
import { checkVexioData } from './lib/vexio-sync.mjs';
import { checkForeignData } from './lib/foreign-data.mjs';
import { checkFormId } from './lib/forms-sync.mjs';
import { checkPortaal } from './lib/portaal.mjs';
import { checkPageMotion } from './lib/direction.mjs';
import { checkEntrances, checkHeroEntrances, entranceFacts } from './lib/entrance.mjs';
import { textCollisions } from './lib/layout.mjs';
import { deadUtilities } from './lib/cascade.mjs';

const args = process.argv.slice(2);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const takeShots = !args.includes('--no-shots');
const only = option('only')?.split(',').map((path) => path.trim()).filter(Boolean);
const budgetMb = Number(option('budget') ?? 2.5);
const sweep = !args.includes('--no-sweep');
// Widths between and around the two main viewports, checked for overflow only.
const SWEEP_WIDTHS = [320, 768, 1024, 1280];

const OUT = 'qa';
const SHOTS = join(OUT, 'shots');

const TEXT_RULES = [
  { pattern: /\bTODO\b/, message: 'visible TODO', level: 'errors' },
  { pattern: /lorem ipsum/i, message: 'placeholder text (lorem ipsum)', level: 'errors' },
  { pattern: /—/, message: 'em dash in visible text', level: 'warnings' },
  // What the starter ships as an example; a client site that still shows it has a hole (CLAUDE.md, checklist).
  {
    // Not "Naam van de zaak": that is also a real field of a business form. The starter's name is checked in
    // site.config.ts at build time (src/lib/check-config.ts).
    pattern: /voorbeeld\.be|Straat 1, 8500|056 00 00 00/,
    message: 'starter placeholder (voorbeeld.be, Straat 1, 056 00 00 00)',
    level: 'errors',
    notInStarter: true,
  },
  // Vexio addresses visitors with u, never je (CLAUDE.md, "Taal"). A quote may say je: then explain it in DESIGN.md.
  { pattern: /(?<!\p{L})(je|jij|jou|jouw)(?!\p{L})/iu, message: 'je/jij/jouw in Dutch text (write u)', level: 'warnings', lang: 'nl' },
  // Typographic quotes: “ ” and ’ (CLAUDE.md, "Taal").
  { pattern: /"|(?<=\p{L})'(?=\p{L})|(?<=\s)'s(?!\p{L})/u, message: 'straight quote or apostrophe (write “ ” ’)', level: 'warnings' },
  {
    pattern: /\b(Learn more|Read more|Get started|Contact us|Sign up|Subscribe|Submit)\b/,
    message: 'English leftover',
    level: 'warnings',
  },
];

/** The starter itself shows its placeholders on purpose; a client site never. */
const IS_STARTER = JSON.parse(readFileSync('package.json', 'utf8')).name === 'vexio-starter';

/** dist/index.html → /, dist/privacy.html → /privacy, dist/blog/index.html → /blog. Redirect stubs (what
 *  Astro.redirect leaves in a static build, such as /voorstel without demo mode) are not pages. */
function pagesIn(dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '_astro' ? [] : pagesIn(full, base);
    if (!entry.name.endsWith('.html')) return [];
    if (/<meta http-equiv="refresh"/i.test(readFileSync(full, 'utf8').slice(0, 600))) return [];
    const path = relative(base, full).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
    return [`/${path}`];
  });
}

const slug = (path) => (path === '/' ? 'home' : path.slice(1).replace(/\//g, '-'));

// Findings per page: message → the passes it showed up in, so one problem seen on desktop and mobile is listed once.
const report = new Map();
function findingsFor(path) {
  if (!report.has(path)) report.set(path, { errors: new Map(), warnings: new Map(), weight: 0 });
  return report.get(path);
}
function add(findings, level, message, pass) {
  if (!findings[level].has(message)) findings[level].set(message, new Set());
  findings[level].get(message).add(pass);
}

function watch(page, base, findings, pass) {
  page.on('pageerror', (error) => add(findings, 'errors', `JavaScript error: ${error.message}`, pass));
  page.on('console', (message) => {
    // Failed loads are reported with their address by the response handler below. Turnstile's own frame
    // (challenges.cloudflare.com) logs an invisible "%c%d" line in headless Chrome to detect open devtools: not
    // the site's, and a visitor never sees it.
    const turnstile = message.location()?.url?.startsWith('https://challenges.cloudflare.com/');
    if (message.type() === 'error' && !turnstile && !message.text().startsWith('Failed to load resource')) {
      add(findings, 'errors', `console error: ${message.text()}`, pass);
    }
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(base)) {
      add(findings, 'errors', `${response.status()} for ${response.url().slice(base.length)}`, pass);
    }
  });
}

async function runAxe(page, findings, pass) {
  await page.evaluate(axe.source);
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run(document, { resultTypes: ['violations'] });
    return result.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      count: v.nodes.length,
      target: String(v.nodes[0]?.target?.[0] ?? ''),
    }));
  });
  for (const v of violations) {
    add(findings, 'errors', `axe ${v.id} (${v.impact}): ${v.help}; ${v.count}× e.g. \`${v.target}\``, pass);
  }
}

/** Text that collides with its own layout (lib/layout.mjs), on a page loaded with reduced motion. One problem seen in
 *  several passes is listed once, with the size per pass. */
async function checkLayout(page, findings, pass) {
  for (const { message, amount } of await page.evaluate(textCollisions)) add(findings, 'errors', message, `${pass}: ${amount} px`);
  for (const { message } of await page.evaluate(deadUtilities)) add(findings, 'warnings', message, pass);
}

// Runs in the page at the sweep widths: sideways scroll, and visible text that runs off the screen without a parent
// that clips it (a fixed nav does not widen the page, so the scroll check alone misses it).
function sweepFacts() {
  const width = document.documentElement.clientWidth;
  const problems = [];
  if (document.documentElement.scrollWidth > width + 1) problems.push(`horizontal scroll: the page is ${document.documentElement.scrollWidth} px wide`);
  for (const element of document.body.querySelectorAll('*')) {
    if (problems.length === 6) break;
    if (!element.textContent.trim() || element.closest('[inert], [hidden], [aria-hidden="true"], .sr-only, svg')) continue;
    const style = getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height || (box.right <= width + 1 && box.left >= -1)) continue;
    let clipped = false;
    for (let parent = element.parentElement; !clipped && parent && parent !== document.body; parent = parent.parentElement) {
      const parentStyle = getComputedStyle(parent);
      if (parentStyle.overflowX === 'visible' && parentStyle.clipPath === 'none') continue;
      const parentBox = parent.getBoundingClientRect();
      clipped = parentBox.right <= width + 1 && parentBox.left >= -1;
    }
    if (clipped) continue;
    const classes = [...element.classList].slice(0, 3).map((name) => `.${name}`).join('');
    problems.push(`runs off the screen: ${element.tagName.toLowerCase()}${classes} “${element.textContent.trim().slice(0, 30)}” (${Math.round(box.left)} to ${Math.round(box.right)} px)`);
  }
  return problems;
}

// Runs in the page while it is being scrolled through, without reduced motion: sideways scroll that exists only until
// a scroll animation has played (a card that slides in from 32 px to the side, tiles that start spread out and
// turned). After scrolling through everything has landed, and with reduced motion nothing starts offset, so the other
// checks never see it. Returns null when the page fits, else how many px too wide, at which scroll position, and what
// sticks out: the outermost element whose parent does not stick out itself, so the tile and not its section. Fixed
// elements are left out: a fixed inset-0 layer grows with a page that is too wide, it is a result and not a cause.
function scrollOverflow() {
  const width = document.documentElement.clientWidth;
  const extra = document.documentElement.scrollWidth - width;
  if (extra <= 1) return null;
  const outside = (box) => box.width > 0 && box.height > 0 && (box.right > width + 1 || box.left < -1);
  const fixedOrClipped = (element) => {
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.position === 'fixed') return true;
      if (node !== element && (style.overflowX !== 'visible' || style.clipPath !== 'none')) {
        const box = node.getBoundingClientRect();
        if (box.right <= width + 1 && box.left >= -1) return true;
      }
    }
    return false;
  };
  const causes = [];
  for (const element of document.body.querySelectorAll('*')) {
    const box = element.getBoundingClientRect();
    if (!outside(box) || fixedOrClipped(element)) continue;
    const parent = element.parentElement;
    if (parent && parent !== document.body && outside(parent.getBoundingClientRect()) && !fixedOrClipped(parent)) continue;
    const classes = [...element.classList].filter((name) => !name.includes(':')).slice(0, 2).map((name) => `.${name}`).join('');
    causes.push({ key: `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${classes}`, left: Math.round(box.left), right: Math.round(box.right) });
    if (causes.length === 3) break;
  }
  return { extra: Math.round(extra), y: Math.round(scrollY), causes };
}

/** Keeps the widest sideways scroll per cause while a page is scrolled through (scrollOverflow above). */
function overflowTracker() {
  const seen = new Map();
  return {
    async measure(page) {
      const found = await page.evaluate(scrollOverflow).catch(() => null);
      if (!found) return;
      const causes = found.causes.length ? found.causes : [{ key: 'unknown element', left: 0, right: 0 }];
      for (const cause of causes) {
        const known = seen.get(cause.key);
        if (!known || found.extra > known.extra) seen.set(cause.key, { ...cause, extra: found.extra, y: found.y });
      }
    },
    report(add, findings, pass) {
      for (const { key, left, right, extra, y } of seen.values()) {
        add(findings, 'errors', `horizontal scroll while scrolling: ${extra} px at y=${y}, ${key} (${left} → ${right} px); give its section overflow-x-clip (CLAUDE.md, Modus → Valkuilen)`, pass);
      }
    },
  };
}

// Runs in the page once it has been scrolled through.
function pageFacts() {
  // Not innerWidth: on an emulated phone (isMobile) the layout viewport widens to fit what sticks out, so a 442 px
  // page would report innerWidth 442 and pass. clientWidth stays at the device width.
  const width = document.documentElement.clientWidth;
  const scrollWidth = document.documentElement.scrollWidth;
  const offenders = [];
  if (scrollWidth > width + 1) {
    for (const element of document.body.querySelectorAll('*')) {
      const box = element.getBoundingClientRect();
      if (!box.width || box.right <= width + 1) continue;
      // Skip what is clipped by a parent, and fixed elements: they stretch with the widened viewport, they are not
      // the cause.
      let skip = getComputedStyle(element).position === 'fixed';
      for (let parent = element.parentElement; !skip && parent && parent !== document.body; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        skip = style.overflowX !== 'visible' || style.position === 'fixed';
      }
      if (skip) continue;
      const classes = [...element.classList].slice(0, 3).map((name) => `.${name}`).join('');
      offenders.push(`${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${classes} (right edge ${Math.round(box.right)} px)`);
      if (offenders.length === 5) break;
    }
  }
  return {
    scrollWidth: scrollWidth > width + 1 ? scrollWidth : 0,
    offenders,
    text: document.body.innerText,
    lang: document.documentElement.lang,
    telLinks: document.querySelectorAll('a[href^="tel:"]').length,
    links: [...document.querySelectorAll('a[href]')].map((link) => link.href),
    ids: [...document.querySelectorAll('[id]')].map((element) => element.id),
    hashState: Boolean(window.__qaListensToHash || window.onhashchange),
  };
}

// Pages that listen to hashchange use the hash as a state (a filter, a tab), not only as an anchor.
function detectHashState() {
  const listen = window.addEventListener;
  window.addEventListener = function (type, ...rest) {
    if (type === 'hashchange') window.__qaListensToHash = true;
    return listen.call(this, type, ...rest);
  };
}

// The example comes from the line of text around the first match, which reads the same on desktop and on a phone,
// so one problem is listed once.
function checkText(text, findings, pass, { lang = '', telLinks = 1 } = {}) {
  for (const rule of TEXT_RULES) {
    if (rule.notInStarter && IS_STARTER) continue;
    if (rule.lang && !lang.toLowerCase().startsWith(rule.lang)) continue;
    const line = text.split('\n').find((candidate) => rule.pattern.test(candidate));
    if (!line) continue;
    const at = line.search(rule.pattern);
    const example = `${at > 40 ? '…' : ''}${line.slice(Math.max(0, at - 40), at + 40).trim()}${at + 40 < line.length ? '…' : ''}`;
    add(findings, rule.level, `${rule.message}, e.g. "${example}"`, pass);
  }
  // A phone number a visitor cannot tap (CLAUDE.md, checklist: telephone as a tel: link).
  const number = text.match(/(?<!\d)(?:\+32|0)\d(?:[\s./\u00A0]{0,2}\d){7,9}(?!\d)/)?.[0];
  if (number && !telLinks) add(findings, 'warnings', `phone number "${number}" in the text, but no tel: link on this page`, pass);
}

/**
 * With interaction.hero 'still' (CLAUDE.md, "Paginaovergangen"), the first screen is there at once: nothing in it
 * should still come in after loading. Loads the page fresh, waits for the fonts, and compares what is in view then
 * with 1.3 s later; what moved and then holds still (an intro, not a marquee or slider) is reported. '' when all held.
 */
async function firstScreenIntro(browser, url) {
  const page = await browser.newPage();
  await page.setViewport(VIEWPORTS.desktop);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    if ((await page.evaluate(() => document.documentElement.dataset.hero)) !== 'still') return '';
    const snapshot = () =>
      page.evaluate(() => {
        const seen = [];
        for (const element of document.body.querySelectorAll('h1, h2, h3, p, li, a, button, img, picture, video, span')) {
          const box = element.getBoundingClientRect();
          if (!box.width || !box.height || box.top >= innerHeight || box.bottom <= 0) continue;
          if (element.closest('[data-nav-root], [data-menu-root], [data-demo-badge], .page-veil, .page-arrive')) continue;
          let opacity = 1;
          for (let node = element; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
          const classes = [...element.classList].filter((name) => !name.includes(':')).slice(0, 2).map((name) => `.${name}`).join('');
          seen.push({ key: `${element.tagName.toLowerCase()}${classes}`, text: (element.textContent || element.getAttribute('alt') || '').trim().slice(0, 40), top: box.top, left: box.left, opacity });
        }
        return seen;
      });
    await page.evaluate(() => document.fonts.ready);
    await sleep(50);
    const first = await snapshot();
    await sleep(1300);
    const second = await snapshot();
    await sleep(1000);
    const third = await snapshot();
    const moved = (a, b) => Math.abs(a.top - b.top) > 12 || Math.abs(a.left - b.left) > 12 || Math.abs(a.opacity - b.opacity) > 0.3;
    const intro = first
      .map((item, index) => ({ item, later: second[index], last: third[index] }))
      .filter(({ item, later, last }) => later && last && later.key === item.key && moved(item, later) && !moved(later, last))
      .map(({ item }) => (item.text ? `${item.key} “${item.text}”` : item.key));
    return intro.length ? intro.slice(0, 3).join(', ') : '';
  } catch {
    return '';
  } finally {
    await page.close();
  }
}

/** The menu button (aria-controls + aria-expanded) in the header opens its menu on a phone; Escape and a link close it. */
async function checkMenu(page) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  // A nav that hides while scrolling down slides back in after the scroll up: wait for it before looking.
  await sleep(400);
  // The phone menu's button: [data-menu-toggle] (scripts/menu.ts), else the first visible one. A nav can have more
  // buttons with aria-controls, such as the triggers of a desktop mega menu, which are hidden on a phone.
  const candidates = [
    ...(await page.$$('[data-menu-toggle]')),
    ...(await page.$$('header button[aria-controls][aria-expanded], nav button[aria-controls][aria-expanded]')),
  ];
  if (!candidates.length) return 'no menu button (a button with aria-controls and aria-expanded) in the header';
  let toggle = null;
  for (const candidate of candidates) {
    if (await candidate.isVisible()) {
      toggle = candidate;
      break;
    }
  }
  if (!toggle) return 'the menu button is hidden on a phone';
  await toggle.tap();
  await sleep(700);
  const opened = await toggle.evaluate((button) => {
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    if (button.getAttribute('aria-expanded') !== 'true') return 'aria-expanded stays false after a tap on the menu button';
    if (!menu) return `menu #${button.getAttribute('aria-controls')} does not exist`;
    const style = getComputedStyle(menu);
    const hidden = !menu.getBoundingClientRect().height || style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0;
    return hidden ? 'the menu does not become visible after a tap on the menu button' : '';
  });
  if (opened) return opened;
  // Closing: Escape, and a link in the menu (CLAUDE.md, "Navigatie"). Afterwards the page scrolls again.
  const closed = (how) =>
    toggle.evaluate((button, how) => {
      if (button.getAttribute('aria-expanded') !== 'false') return `${how} does not close the menu`;
      const locked = [document.documentElement, document.body].some((element) => getComputedStyle(element).overflowY === 'hidden');
      return locked ? `the page cannot scroll after ${how} closed the menu (overflow hidden on <html> or <body>)` : '';
    }, how);
  await page.keyboard.press('Escape');
  await sleep(900);
  const escape = await closed('Escape');
  if (escape) return escape;
  await toggle.tap();
  await sleep(700);
  const link = await page.evaluateHandle((button) => {
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    return [...menu.querySelectorAll('a[href]')].find((anchor) => anchor.getBoundingClientRect().height > 0 && !anchor.target) ?? null;
  }, toggle);
  if (!(await link.evaluate((anchor) => anchor !== null))) return '';
  // A link to another page closes the menu and then leaves (scripts/menu.ts): that counts as closing.
  const left = page.waitForNavigation({ timeout: 1500 }).then(() => true, () => false);
  await link.tap();
  if (await left) {
    // Let the page transition finish: closing the page halfway aborts it with an error.
    await sleep(800);
    return '';
  }
  return closed('a link in the menu');
}

/** Loads path#id fresh and checks that the target ends up near the top of the window. */
async function checkAnchor(page, url, id) {
  await page.goto('about:blank');
  await page.goto(url, { waitUntil: 'load' });
  await sleep(1500);
  return page.evaluate((targetId) => {
    const target = document.getElementById(targetId);
    if (!target) return 'the target does not exist';
    const top = Math.round(target.getBoundingClientRect().top);
    const atBottom = window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2;
    return (top >= -5 && top <= 220) || (atBottom && top > 0) ? '' : `lands ${top} px from the top of the window`;
  }, id);
}

const allPages = pagesIn('dist');
const pages = only ? allPages.filter((path) => only.includes(path)) : allPages;
if (!pages.length) throw new Error(`No pages to check${only ? ` for --only=${only.join(',')}` : ''}.`);

rmSync(SHOTS, { recursive: true, force: true });
mkdirSync(SHOTS, { recursive: true });

const server = await serveDist();
const browser = await launchChrome();
const linkSources = new Map(); // '/path#hash' → pages that link to it
const idsByPage = new Map();
const hashStatePages = new Set();
const siteFindings = { errors: new Map(), warnings: new Map(), notes: new Map() };
// Whole-site findings that are not about one page: the nav, shared titles, the files around the pages.
const siteWide = { errors: new Map(), warnings: new Map() };
const addSite = (level, message) => add(siteWide, level, message, 'site');
for (const warning of [...checkNavVariety(), ...checkFontVariety(), ...checkMotionVariety(), ...checkUiVariety(), ...checkGemVariety(), ...checkSectionVariety()]) addSite('warnings', warning);
checkSiteFiles('dist', addSite);
checkVexioData(addSite);
checkForeignData(addSite);
await checkFormId(addSite);
checkPortaal(addSite);
// The rules of this site only (tools/lib/site.local.mjs: checkSite(addSite)), which sync-starter never replaces.
const siteRules = join('tools', 'lib', 'site.local.mjs');
if (existsSync(siteRules)) await (await import(pathToFileURL(resolve(siteRules)).href)).checkSite(addSite);
// The credit to Vexio (ui.madeBy in the starter's footer) on every Vexio site, also after the footer is replaced.
// Not on vexio.be itself: the credit would link the site to itself.
const footer = readFileSync(join('dist', 'index.html'), 'utf8').match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
const ownUrl = readFileSync(join('src', 'site.config.ts'), 'utf8').match(/^\s*url:\s*'([^']+)'/m)?.[1] ?? '';
const isVexio = /^https:\/\/(www\.)?vexio\.be\/?$/.test(ownUrl);
if (!isVexio && !/href="https:\/\/(www\.)?vexio\.be\/?"/.test(footer))
  addSite('warnings', 'no credit link to https://www.vexio.be in the footer ("Website door Vexio", ui.madeBy): keep it when you replace the footer');
const headByPage = new Map();
let shotCount = 0;
let checkedAnchors = 0;
// Per page: does its hero come in (CLAUDE.md, "Entrances")? Compared across pages after the loop.
const heroEntrances = new Map();

try {
  for (const path of pages) {
    const findings = findingsFor(path);
    for (const [name, viewport] of Object.entries(VIEWPORTS)) {
      // As a visitor sees it: scroll through, then look.
      const page = await browser.newPage();
      await page.setViewport(viewport);
      watch(page, server.url, findings, name);
      if (name === 'desktop') await page.evaluateOnNewDocument(detectHashState);
      let bytes = 0;
      if (name === 'mobile') {
        const cdp = await page.createCDPSession();
        await cdp.send('Network.enable');
        cdp.on('Network.loadingFinished', (event) => {
          bytes += event.encodedDataLength;
        });
      }
      await page.goto(server.url + path, { waitUntil: 'load', timeout: 60_000 });
      // Entrances, right after loading and before any scrolling: what comes in, and what simply stands there.
      if (name === 'desktop') {
        const entrances = await page.evaluate(entranceFacts);
        for (const warning of checkEntrances(entrances)) add(findings, 'warnings', warning, name);
        if (entrances[0] && entrances[0].anyEnters !== null) heroEntrances.set(path, entrances[0].anyEnters);
      }
      // Sideways scroll right after loading, and at every scroll step before the next section's animations play.
      const overflow = overflowTracker();
      await overflow.measure(page);
      await scrollThrough(page, {
        settle: takeShots ? 600 : 150,
        onStep: async (step) => {
          await overflow.measure(page);
          if (!takeShots) return;
          const file = `${slug(path)}-${name}-${String(step + 1).padStart(2, '0')}.jpg`;
          await page.screenshot({ path: join(SHOTS, file), quality: 70 });
          shotCount++;
        },
      });
      await sleep(1500);

      const facts = await page.evaluate(pageFacts);
      // Still too wide once everything has landed: the check below says so; only report what went away.
      if (!facts.scrollWidth) overflow.report(add, findings, name);
      if (facts.scrollWidth) {
        add(findings, 'errors', `horizontal scroll: the page is ${facts.scrollWidth} px wide at ${viewport.width} px`, name);
        for (const offender of facts.offenders) add(findings, 'errors', `  sticks out: ${offender}`, name);
      }
      checkText(facts.text, findings, name, facts);
      if (name === 'desktop') {
        const head = await page.evaluate(headFacts);
        headByPage.set(path, head);
        checkPageSeo(head, (level, message) => add(findings, level, message, name));
        for (const text of await fallbackText(page)) {
          add(findings, 'warnings', `drawn in a system font (the site's font lacks a character): ${text}`, name);
        }
        idsByPage.set(path, new Set(facts.ids));
        if (facts.hashState) hashStatePages.add(path);
        for (const href of facts.links) {
          if (!href.startsWith(server.url)) continue;
          const url = new URL(href);
          const key = url.pathname + url.hash;
          if (!linkSources.has(key)) linkSources.set(key, new Set());
          linkSources.get(key).add(path);
        }
      }
      await runAxe(page, findings, name);
      if (name === 'mobile') {
        findings.weight = bytes;
        if (bytes > budgetMb * 1024 * 1024) {
          add(findings, 'warnings', `weighs ${(bytes / 1048576).toFixed(1)} MB on a phone after scrolling through (budget ${budgetMb} MB)`, name);
        }
        // The client's nav lives on every page; test its menu once, on the home page (not on /voorstel, which has none).
        if (path === '/') {
          const menuProblem = await checkMenu(page);
          if (menuProblem) add(findings, 'errors', menuProblem, name);
        }
      }
      await page.close();

      // With reduced motion: everything must be in its final, readable state without scrolling.
      const pass = `${name}, reduced motion`;
      const still = await browser.newPage();
      await still.setViewport(viewport);
      await still.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      watch(still, server.url, findings, pass);
      await still.goto(server.url + path, { waitUntil: 'load', timeout: 60_000 });
      await sleep(500);
      await runAxe(still, findings, pass);
      await checkLayout(still, findings, pass);
      // The slow 'title' page transition on a site with many pages (CLAUDE.md, "Paginaovergangen").
      if (path === '/' && name === 'desktop') {
        const contentPages = allPages.filter((pagePath) => !/^\/(404|privacy|voorstel|beweging)$/.test(pagePath)).length;
        for (const warning of checkPageMotion('.', designMode('.'), contentPages)) addSite('warnings', warning);
      }
      // The first screen with hero 'still': on the first five pages, which carry the heroes.
      if (name === 'desktop' && pages.indexOf(path) < 5) {
        const intro = await firstScreenIntro(browser, server.url + path);
        if (intro) {
          add(findings, 'warnings', `the first screen still comes in after loading (interaction.hero 'still'): ${intro}; let its entrance or gem ask heroIntro() (CLAUDE.md, "Paginaovergangen")`, name);
        }
      }
      await still.close();
    }
    // The smallest phones, tablets and small laptops, without scrolling through: overflow and text collisions, with
    // reduced motion so every entrance is at its end state.
    if (sweep) {
      for (const width of SWEEP_WIDTHS) {
        const narrow = width < 767;
        const page = await browser.newPage();
        await page.setViewport({ width, height: narrow ? 740 : 900, deviceScaleFactor: 1, isMobile: narrow, hasTouch: narrow });
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
        await page.goto(server.url + path, { waitUntil: 'load', timeout: 60_000 });
        await sleep(300);
        for (const problem of await page.evaluate(sweepFacts)) add(findings, 'errors', problem, `${width} px`);
        await checkLayout(page, findings, `${width} px`);
        await page.close();
        // And without reduced motion, scrolled through: sideways scroll before a scroll animation has played.
        const moving = await browser.newPage();
        await moving.setViewport({ width, height: narrow ? 740 : 900, deviceScaleFactor: 1, isMobile: narrow, hasTouch: narrow });
        await moving.goto(server.url + path, { waitUntil: 'load', timeout: 60_000 });
        const overflow = overflowTracker();
        await overflow.measure(moving);
        await scrollThrough(moving, { settle: 150, onStep: () => overflow.measure(moving) });
        // Still too wide once the last animation has landed: the sweep above reports that; only report what went away.
        const tooWide = () => moving.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
        if (!(await tooWide()) || !(await sleep(1500), await tooWide())) overflow.report(add, findings, `${width} px`);
        await moving.close();
      }
    }
    const { errors, warnings } = findingsFor(path);
    console.log(`${errors.size ? '✗' : '✓'} ${path.padEnd(24)} ${errors.size} errors, ${warnings.size} warnings`);
  }
  for (const warning of checkHeroEntrances(heroEntrances)) addSite('warnings', warning);

  // Links and anchors, across all pages.
  const anchorPage = await browser.newPage();
  await anchorPage.setViewport(VIEWPORTS.desktop);
  const pageSet = new Set(allPages);
  for (const [key, sources] of linkSources) {
    const url = new URL(key, server.url);
    const from = `linked from ${[...sources].join(', ')}`;
    if (!pageSet.has(url.pathname)) {
      const status = (await fetch(server.url + url.pathname)).status;
      if (status >= 400) add(siteFindings, 'errors', `broken link ${url.pathname} (${status}), ${from}`, 'links');
      continue;
    }
    if (url.hash.length < 2 || !idsByPage.has(url.pathname)) continue;
    const id = decodeURIComponent(url.hash.slice(1));
    if (!idsByPage.get(url.pathname).has(id)) {
      if (hashStatePages.has(url.pathname)) add(siteFindings, 'notes', `${key}, ${from}`, 'links');
      else add(siteFindings, 'errors', `anchor ${key} has no element with that id, ${from}`, 'links');
    } else if (checkedAnchors < 20) {
      checkedAnchors++;
      const problem = await checkAnchor(anchorPage, url.href, id);
      if (problem) add(siteFindings, 'errors', `anchor ${key} ${problem} after loading, ${from}`, 'links');
    }
  }
  await anchorPage.close();
} finally {
  await browser.close();
  await server.close();
}

// Report.
const list = (map) => [...map].map(([message, passes]) => `- ${message} _(${[...passes].join('; ')})_`).join('\n');
const sections = [...report].map(([path, findings]) => {
  const lines = [`## ${path}`, ''];
  if (findings.errors.size) lines.push('**Errors**', '', list(findings.errors), '');
  if (findings.warnings.size) lines.push('**Warnings**', '', list(findings.warnings), '');
  if (!findings.errors.size && !findings.warnings.size) lines.push('Nothing found.', '');
  lines.push(`Weight on a phone after scrolling through: ${(findings.weight / 1048576).toFixed(2)} MB.`, '');
  return lines.join('\n');
});
checkDuplicates(headByPage, addSite);
checkEntity(headByPage, addSite);
const totalErrors = [...report.values()].reduce((sum, findings) => sum + findings.errors.size, siteFindings.errors.size + siteWide.errors.size);
const totalWarnings = [...report.values()].reduce((sum, findings) => sum + findings.warnings.size, siteWide.warnings.size);
const siteSection = [
  '## Site (nav, SEO files, shared titles)',
  '',
  ...(siteWide.errors.size ? ['**Errors**', '', [...siteWide.errors.keys()].map((message) => `- ${message}`).join('\n'), ''] : []),
  ...(siteWide.warnings.size ? ['**Warnings**', '', [...siteWide.warnings.keys()].map((message) => `- ${message}`).join('\n'), ''] : []),
  ...(siteWide.errors.size || siteWide.warnings.size ? [] : ['Nothing found.', '']),
].join('\n');
const linkSection = [
  '## Links and anchors',
  '',
  `${linkSources.size} internal links checked, ${checkedAnchors} anchors loaded fresh.`,
  '',
  siteFindings.errors.size ? list(siteFindings.errors) : 'Nothing found.',
  '',
  ...(siteFindings.notes.size
    ? [
        'Hashes without an element on a page that listens to hashchange: a state such as a filter, not an anchor.',
        'Check by hand that each one works:',
        '',
        list(siteFindings.notes),
        '',
      ]
    : []),
].join('\n');

mkdirSync(OUT, { recursive: true });
writeFileSync(
  join(OUT, 'report.md'),
  [
    '# QA report',
    '',
    `dist/ checked on ${new Date().toISOString().slice(0, 16).replace('T', ' ')} on desktop (1440×900) and on a phone (390×844).`,
    `**${totalErrors} errors, ${totalWarnings} warnings.** Errors fail the run; fix the warnings too, or note why in DESIGN.md.`,
    `Weights are uncompressed: Cloudflare compresses HTML, CSS and JS; images count as they are.`,
    takeShots ? `Screenshots: qa/shots/ (${shotCount}), one per scroll step: <page>-<viewport>-<step>.jpg. Look at them.` : '',
    '',
    ...sections,
    linkSection,
    siteSection,
  ].join('\n'),
);

console.log(`${siteFindings.errors.size ? '✗' : '✓'} ${'links and anchors'.padEnd(24)} ${linkSources.size} links, ${checkedAnchors} anchors`);
console.log(`${siteWide.errors.size ? '✗' : siteWide.warnings.size ? '!' : '✓'} ${'site'.padEnd(24)} ${siteWide.errors.size} errors, ${siteWide.warnings.size} warnings`);
for (const message of [...siteWide.errors.keys(), ...siteWide.warnings.keys()]) console.log(`  ${message}`);
console.log(`\n${totalErrors} errors, ${totalWarnings} warnings · report: qa/report.md${takeShots ? ` · screenshots: qa/shots (${shotCount})` : ''}`);
process.exitCode = totalErrors ? 1 : 0;
