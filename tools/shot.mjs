// Screenshot of one page, on a phone (390×844, the default) or a desktop (1440×900), both at 2× for sharp images:
// for the before/after block on /voorstel, or for a quick look. A path starting with / is served from dist/ (run
// npm run build first); anything else is loaded as a URL. The page is scrolled through first, so lazy images load
// and entrance animations play, and is then shot from the top.
//
// Usage: npm run shot -- <url-or-/path> <file.jpg|.png> [--desktop] [--full] [--hide=<css selector>]
//   npm run shot -- https://www.hun-site.be src/assets/voorstel/oud-desktop.jpg --desktop
//   npm run shot -- / src/assets/voorstel/nieuw-desktop.jpg --desktop --hide='[data-demo-badge]'
//   npm run shot -- / src/assets/voorstel/nieuw-mobiel.jpg --hide='[data-demo-badge]'
// --full shoots the whole page instead of the first screen; --hide hides elements, e.g. the demo badge.
import { VIEWPORTS, launchChrome, scrollThrough, serveDist, sleep } from './lib/browser.mjs';

const args = process.argv.slice(2);
const [target, file] = args.filter((arg) => !arg.startsWith('--'));
const hide = args.find((arg) => arg.startsWith('--hide='))?.slice('--hide='.length);
if (!target || !file || !/\.(jpe?g|png)$/i.test(file)) {
  console.error('Usage: npm run shot -- <url-or-/path> <file.jpg|.png> [--desktop] [--full] [--hide=<css selector>]');
  process.exit(1);
}
const viewport = { ...(args.includes('--desktop') ? VIEWPORTS.desktop : VIEWPORTS.mobile), deviceScaleFactor: 2 };

const server = target.startsWith('/') ? await serveDist() : null;
const browser = await launchChrome();
try {
  const page = await browser.newPage();
  // The site's Content-Security-Policy blocks the <style> this tool adds: bypass it here only (qa.mjs keeps it).
  await page.setBypassCSP(true);
  await page.setViewport(viewport);
  await page.goto(server ? server.url + target : target, { waitUntil: 'load', timeout: 60_000 });
  await scrollThrough(page, { settle: 300 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  if (hide) await page.addStyleTag({ content: `${hide} { display: none !important; }` });
  await sleep(1500);
  await page.screenshot({
    path: file,
    fullPage: args.includes('--full'),
    ...(/\.jpe?g$/i.test(file) ? { quality: 85 } : {}),
  });
  console.log(`✓ ${file}`);
} finally {
  await browser.close();
  await server?.close();
}
