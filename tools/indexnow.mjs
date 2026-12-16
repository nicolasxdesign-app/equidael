// Tells Bing (and so ChatGPT search and Copilot, which use Bing's index), Yandex, Naver and Seznam right away that
// pages are new or changed, through IndexNow (indexnow.org), instead of waiting until they crawl the site again.
// Run it after a push that changes content, once the site is live on its own domain.
//
// The key proves the site is ours: a random code in public/<key>.txt, made here the first time. It is not a secret
// (it is public on the site); one key per client, so sites stay separate. Cloudflare's Crawler Hints does not cover
// this: Pages serves HTML uncached, so Cloudflare never sees a page change.
//
// Usage, from the project root:
//   npm run indexnow                       every URL in the live sitemap
//   npm run indexnow -- /contact /diensten only these pages
//   npm run indexnow -- --dry-run          show what would be sent, send nothing
import { randomBytes } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const paths = args.filter((arg) => !arg.startsWith('--'));

const config = readFileSync('src/site.config.ts', 'utf8');
if (/^\s*demo:\s*true\b/m.test(config)) {
  console.error('Demo mode: a proposal is not announced to search engines. Run this once the client\'s site is live.');
  process.exit(1);
}
// The `url` of `export const site`: an object above it can have a `url` of its own (a Google Maps profile).
const siteUrl = config.slice(config.indexOf('export const site')).match(/^\s*url:\s*'([^']+)'/m)?.[1];
if (!siteUrl || /voorbeeld\.be/.test(siteUrl)) {
  console.error('site.config.ts → url is not the live address yet.');
  process.exit(1);
}
const origin = new URL(siteUrl).origin;

// The key: an existing public/<32 hex>.txt that contains its own name, or a new one.
let key = readdirSync('public')
  .map((file) => file.match(/^([a-f0-9]{32})\.txt$/)?.[1])
  .find((name) => name && readFileSync(`public/${name}.txt`, 'utf8').trim() === name);
if (!key) {
  key = randomBytes(16).toString('hex');
  writeFileSync(`public/${key}.txt`, key);
  console.log(`New IndexNow key: public/${key}.txt. Commit and push it, wait until the site is live, then run this again.`);
  if (!dryRun) process.exit(0);
}
const keyLocation = `${origin}/${key}.txt`;

/** Every <loc> in the live sitemap (sitemap-index.xml and the sitemaps it lists). */
async function sitemapUrls() {
  const read = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc.trim());
  };
  const locations = await read(`${origin}/sitemap-index.xml`);
  const pages = [];
  for (const location of locations) pages.push(...(location.endsWith('.xml') ? await read(location) : [location]));
  return pages;
}

const urlList = paths.length ? paths.map((path) => new URL(path, origin).href) : await sitemapUrls();
const body = { host: new URL(origin).host, key, keyLocation, urlList };

if (dryRun) {
  console.log(JSON.stringify(body, null, 2));
  process.exit(0);
}

const live = await fetch(keyLocation).then((response) => (response.ok ? response.text() : ''), () => '');
if (live.trim() !== key) {
  console.error(`${keyLocation} is not live yet (or has other content): push first and wait for the deploy.`);
  process.exit(1);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(body),
});
// 200 = received, 202 = received, key still being checked. Anything else: see indexnow.org/documentation.
if (response.status === 200 || response.status === 202) {
  console.log(`✓ ${urlList.length} URLs sent to IndexNow (${response.status}) for ${origin}`);
} else {
  console.error(`✗ IndexNow answered ${response.status}: ${await response.text()}`);
  process.exitCode = 1;
}
