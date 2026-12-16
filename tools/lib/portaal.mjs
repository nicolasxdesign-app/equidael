// Checks a site in the Vexio-portaal (CLAUDE.md, "Vexio-portaal"). Only when the repo has a portaal.json; a site
// without it is not checked. What the portal needs, and what otherwise only shows when the client tries it:
// - portaal.json lists JSON files under src/content/portaal/ that exist and parse, and PORTAAL.md names each of them;
// - every data-veld in the build points to a file in portaal.json and to a path that exists in it (a text for a
//   group, a list item or block for data-groep), and every file has at least one clickable text;
// - the edit script is in the build, and its core is the portal's (when ../vexio-portaal is on this machine);
// - public/_headers lets https://app.vexio.be show the site in a frame, and nothing else does.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const KERN_BEGIN = '// ---- kern uit vexio-portaal/worker/preview/bewerk.ts ----';
const KERN_EINDE = '// ---- einde kern ----';

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? htmlFiles(join(dir, entry.name)) : entry.name.endsWith('.html') ? [join(dir, entry.name)] : [],
  );
}

const unescape = (value) => value.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

/** The value at a dotted path ("items.0.tekst"), or undefined. */
function valueAt(data, path) {
  return path.split('.').reduce((node, key) => (node != null && typeof node === 'object' ? node[key] : undefined), data);
}

const lines = (code) => code.split('\n').map((line) => line.trim()).filter(Boolean).join('\n');

/** The core as the portal has it, or null when the portal is not on this machine. */
function portalCore() {
  const file = [resolve('..', 'vexio-portaal'), resolve('..', '..', 'vexio-portaal'), join(homedir(), 'Documents', 'Vexio', 'vexio-portaal')]
    .map((dir) => join(dir, 'worker', 'preview', 'bewerk.ts'))
    .find((path) => existsSync(path));
  if (!file) return null;
  return readFileSync(file, 'utf8').match(/export const BEWERK_KERN = String\.raw`([\s\S]*?)`;/)?.[1] ?? null;
}

export function checkPortaal(addSite, dist = 'dist') {
  if (!existsSync('portaal.json')) return;
  let manifest;
  try {
    manifest = JSON.parse(readFileSync('portaal.json', 'utf8'));
  } catch {
    addSite('errors', 'portaal.json is not valid JSON');
    return;
  }
  const files = Array.isArray(manifest?.bestanden) ? manifest.bestanden : [];
  if (!files.length) addSite('errors', 'portaal.json lists no files ("bestanden": ["src/content/portaal/….json"])');

  const contents = new Map();
  for (const file of files) {
    if (typeof file !== 'string' || !/^src\/content\/portaal\/[^/]+\.json$/.test(file)) {
      addSite('errors', `portaal.json: ${file} is not a JSON file in src/content/portaal/`);
      continue;
    }
    if (!existsSync(file)) {
      addSite('errors', `portaal.json: ${file} does not exist`);
      continue;
    }
    try {
      contents.set(file, JSON.parse(readFileSync(file, 'utf8')));
    } catch {
      addSite('errors', `${file} is not valid JSON: the portal cannot read it`);
    }
  }

  const rules = existsSync('PORTAAL.md') ? readFileSync('PORTAAL.md', 'utf8') : '';
  if (!rules) addSite('errors', 'no PORTAAL.md: the portal gives Claude the rules of this site from it (template: docs/portaal/PORTAAL.voorbeeld.md)');
  else for (const file of files) if (!rules.includes(file)) addSite('warnings', `PORTAAL.md does not describe ${file}`);

  if (!existsSync(dist)) return;
  const pages = htmlFiles(dist);
  const used = new Set();
  let script = '';
  for (const page of pages) {
    const html = readFileSync(page, 'utf8');
    if (!script && html.includes('vexio-portaal-bewerk')) script = html;
    for (const match of html.matchAll(/<[^>]*\sdata-veld="([^"]*)"[^>]*>/g)) {
      const veld = unescape(match[1]);
      const isGroup = /\sdata-groep[\s=>]/.test(match[0]);
      const [file, path = ''] = veld.split('#');
      used.add(file);
      if (!files.includes(file)) {
        addSite('errors', `data-veld ${veld} points to ${file}, which is not in portaal.json`);
        continue;
      }
      if (!contents.has(file)) continue;
      const value = valueAt(contents.get(file), path);
      if (value === undefined) addSite('errors', `data-veld ${veld}: ${path} does not exist in ${file}`);
      else if (!isGroup && typeof value !== 'string') addSite('errors', `data-veld ${veld} is not a text: mark a block with data-groep (veld(…, …, true))`);
      if (!/\sdata-label="[^"]+"/.test(match[0])) addSite('errors', `data-veld ${veld} has no data-label`);
    }
  }
  // Notices only show between their dates: none on the page is normal (the client adds one in the chat).
  const alwaysShown = (file) => !file.endsWith('/mededelingen.json');
  for (const file of files) if (contents.has(file) && alwaysShown(file) && !used.has(file)) addSite('warnings', `no text from ${file} is clickable in the portal (veld() from src/lib/portaal.ts)`);

  if (!script) addSite('errors', 'the edit script of the portal is not in the build (PortaalBewerk.astro in Base.astro)');
  else {
    const core = portalCore();
    const copy = script.slice(script.indexOf(KERN_BEGIN) + KERN_BEGIN.length, script.indexOf(KERN_EINDE));
    if (core !== null && script.includes(KERN_BEGIN) && lines(copy) !== lines(core))
      addSite('warnings', 'the core of the edit script differs from the portal: run `npm run kern -- <path to PortaalBewerk.astro>` in vexio-portaal');
  }

  const headers = existsSync(join('public', '_headers')) ? readFileSync(join('public', '_headers'), 'utf8') : '';
  const ancestors = headers.match(/frame-ancestors([^;\n]*)/)?.[1] ?? '';
  if (!ancestors.includes('https://app.vexio.be'))
    addSite('errors', "public/_headers: no Content-Security-Policy: frame-ancestors 'self' https://app.vexio.be (the portal cannot show the site)");
  if (/X-Frame-Options:\s*DENY/i.test(headers)) addSite('errors', 'public/_headers: X-Frame-Options: DENY stops the portal from showing the site; frame-ancestors replaces it');
}
