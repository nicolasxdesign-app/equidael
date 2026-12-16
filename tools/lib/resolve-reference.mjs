// A reference link as Nicolas pastes it, turned into what the tools can use (CLAUDE.md, "Bronnen"):
// - a template shop or a showcase (Framer and Webflow templates, Awwwards, Godly, Land-book, SiteInspire, One Page
//   Love, Lapa Ninja): the page links to the live site, and that site is what npm run referentie measures and
//   npm run mood shows, not the shop page around it;
// - a shot on Dribbble or Behance: a picture, not a site. Nothing to measure; npm run mood keeps the picture itself.
// - anything else: the site itself.
// Used by tools/referentie.mjs and tools/mood.mjs, with their own browser.

// Pages that are about a site, and the text of their link to it.
const SHOWCASES = [
  { name: 'Framer-template', host: /(^|\.)framer\.com$/, path: /^\/(templates|marketplace)\//, live: /\.framer\.(website|app|ai)$/, inPage: /https:\/\/[a-z0-9-]+\.framer\.(?:website|app|ai)\//i, button: /preview|live|bekijk|visit/i },
  // Webflow puts the preview in an iframe and in the page's data, not in a link.
  { name: 'Webflow-template', host: /(^|\.)webflow\.com$/, path: /^\/(templates|made-in-webflow)\//, live: /\.webflow\.io$/, inPage: /https:\/\/[a-z0-9-]+\.webflow\.io\//i, button: /preview|live|visit/i },
  { name: 'Awwwards', host: /(^|\.)awwwards\.com$/, path: /^\/sites\//, button: /visit/i },
  { name: 'Godly', host: /(^|\.)godly\.website$/, path: /^\/website\//, button: /visit/i },
  { name: 'Land-book', host: /(^|\.)land-book\.com$/, path: /^\/websites\//, button: /visit/i },
  { name: 'SiteInspire', host: /(^|\.)siteinspire\.com$/, path: /^\/websites?\//, button: /visit/i },
  { name: 'One Page Love', host: /(^|\.)onepagelove\.com$/, path: /^\/./, button: /visit|view (site|website)/i },
  { name: 'Lapa Ninja', host: /(^|\.)lapa\.ninja$/, path: /^\/post\//, button: /visit/i },
];
// Pictures, not sites.
const SHOTS = [
  { name: 'Dribbble', host: /(^|\.)dribbble\.com$/ },
  { name: 'Behance', host: /(^|\.)behance\.net$/ },
  { name: 'Pinterest', host: /(^|\.)pinterest\.[a-z.]+$/ },
];
// Never the live site: the showcase's own pages, socials, shops.
const NOT_A_SITE = /(^|\.)(framer\.com|webflow\.com|awwwards\.com|godly\.website|land-book\.com|siteinspire\.com|onepagelove\.com|lapa\.ninja|twitter\.com|x\.com|facebook\.com|instagram\.com|linkedin\.com|youtube\.com|vimeo\.com|dribbble\.com|behance\.net|google\.com|apple\.com)$/;

const pause = (ms) => new Promise((done) => setTimeout(done, ms));
/** page.evaluate that survives a page still redirecting or reloading itself ("Execution context was destroyed"). */
async function read(page, fn, ...args) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await page.evaluate(fn, ...args);
    } catch (error) {
      if (attempt >= 3 || !/context was destroyed|navigat/i.test(error.message)) throw error;
      await pause(1500);
    }
  }
}

/** What kind of link this is, without opening it. */
export function referenceKind(url) {
  const { hostname, pathname } = new URL(url);
  const shot = SHOTS.find((entry) => entry.host.test(hostname));
  if (shot) return { kind: 'image', name: shot.name };
  const showcase = SHOWCASES.find((entry) => entry.host.test(hostname) && entry.path.test(pathname));
  if (showcase) return { kind: 'showcase', name: showcase.name, showcase };
  return { kind: 'site' };
}

/**
 * Opens a showcase or shot page in `browser` and returns { url, kind: 'site' | 'image', via, image?, error? }:
 * the live site behind a showcase, or the picture of a shot (its og:image). A plain site comes back unchanged.
 */
export async function resolveReference(browser, url) {
  const found = referenceKind(url);
  if (found.kind === 'site') return { url, kind: 'site' };
  const page = await browser.newPage();
  try {
    await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36');
    await page.setViewport({ width: 1440, height: 900 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 45_000 }).catch(() => {});
    if (found.kind === 'image') {
      const image = await read(page, () => document.querySelector('meta[property="og:image"], meta[name="twitter:image"]')?.content ?? null);
      return image ? { url, kind: 'image', via: found.name, image } : { url, kind: 'image', via: found.name, error: 'geen beeld gevonden op de pagina' };
    }
    const { showcase } = found;
    const links = await read(page, () =>
      [...document.querySelectorAll('a[href]')].map((link) => ({ href: link.href, text: (link.innerText || link.getAttribute('aria-label') || '').trim() })),
    );
    const external = links.filter((link) => {
      try {
        const host = new URL(link.href).hostname;
        return /^https?:/.test(link.href) && !NOT_A_SITE.test(host);
      } catch {
        return false;
      }
    });
    // The shop's own preview host first (a Framer template lives on *.framer.website), then the link labelled
    // "Visit" or "Preview".
    // Last: the preview address anywhere in the page (an iframe, the page's data).
    const inPage = showcase.inPage
      ? await read(page, (source) => {
          const match = (document.documentElement.innerHTML + [...document.querySelectorAll('iframe')].map((frame) => frame.src).join(' ')).match(new RegExp(source, 'i'));
          return match ? { href: match[0], text: '' } : null;
        }, showcase.inPage.source)
      : null;
    const live =
      (showcase.live && external.find((link) => showcase.live.test(new URL(link.href).hostname))) ??
      external.find((link) => showcase.button.test(link.text)) ??
      inPage;
    if (!live) return { url, kind: 'site', via: showcase.name, error: `geen link naar de live site gevonden op ${showcase.name}: geef de link van de site zelf` };
    // Showcases often add their own tracking to the link (?ref=awwwards): drop it.
    const clean = new URL(live.href);
    for (const key of [...clean.searchParams.keys()]) if (/^(ref|utm_|via|source)/i.test(key)) clean.searchParams.delete(key);
    return { url: clean.href, kind: 'site', via: showcase.name };
  } finally {
    await page.close();
  }
}
