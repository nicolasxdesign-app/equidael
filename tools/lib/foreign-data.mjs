// Keeps one client's facts out of another client's site. A fix or a section copied from one client repo to the next
// can carry their phone number, e-mail, domain or name along; on a live site that is a data leak and an embarrassment.
// Reads the facts of every other client site (the folders next to this one, and ~/Documents/Vexio/klanten) straight
// from their src/site.config.ts, and looks for them in this site's sources and build. Nothing is listed or committed:
// a new client is checked as soon as its folder exists.
//
// Left out on purpose: this site's own facts, Vexio's own (demoBy, vexio.be), everything in src/data/vexio.ts (the
// testimonial and the list of client sites on /voorstel are approved references), and whatever this site's
// site.config.ts names itself, such as `related` (a sister business it may mention).
//
// Found in what visitors get (dist/, public/): an error. Only in the sources (a comment saying where code came
// from): a warning, because it travels along to the next copy.
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, extname, join, relative, resolve } from 'node:path';

const CONFIG = join('src', 'site.config.ts');
const TEXT = new Set(['.astro', '.ts', '.js', '.mjs', '.md', '.mdx', '.yaml', '.yml', '.json', '.css', '.html', '.svg', '.txt', '.xml', '.webmanifest', '']);
// Hosts that are not a client's own: map links, social profiles, Vexio, the placeholder.
const SHARED_HOSTS = /(^|\.)(google\.[a-z.]+|goo\.gl|facebook\.com|instagram\.com|linkedin\.com|youtube\.com|tiktok\.com|wa\.me|api\.whatsapp\.com|vexio\.be|voorbeeld\.be|pages\.dev)$/;
const SHARED_EMAIL = /@(vexio\.be|voorbeeld\.be)$/i;

/** The facts of one client from its site.config.ts: names, phone numbers, e-mail addresses, domains, company number. */
export function clientFacts(dir) {
  const file = join(dir, CONFIG);
  if (!existsSync(file)) return null;
  const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const quoted = (key) => [...code.matchAll(new RegExp(`^\\s{2}${key}:\\s*'([^']+)'`, 'gm'))].map((match) => match[1].trim());

  const names = ['name', 'shortName', 'legalName'].flatMap(quoted).filter((name) => name.length >= 5);
  const phones = [
    ...[...code.matchAll(/tel:\+?(\d{8,15})/g)].map((match) => match[1]),
    ...[...code.matchAll(/phone\(\s*'([^']+)'/g)].map((match) => match[1].replace(/\D/g, '')),
  ];
  const emails = [...code.matchAll(/'([\w.+-]+@[\w-]+(?:\.[\w-]+)+)'/g)].map((match) => match[1].toLowerCase()).filter((email) => !SHARED_EMAIL.test(email));
  const hosts = [...code.matchAll(/'https?:\/\/([^/'\s]+)[^']*'/g)]
    .map((match) => match[1].toLowerCase().replace(/^www\./, ''))
    .filter((host) => host.includes('.') && !SHARED_HOSTS.test(host));
  // The demo and preview address: <project>.pages.dev is as much theirs as the domain.
  const previews = [...code.matchAll(/'https:\/\/([a-z0-9-]+)\.pages\.dev/g)].map((match) => `${match[1]}.pages.dev`);
  const companyNumbers = quoted('companyNumber').map((number) => number.replace(/\D/g, '')).filter((digits) => digits.length >= 9);

  return {
    names: [...new Set(names)],
    phones: [...new Set(phones.map(national).filter(Boolean))],
    emails: [...new Set(emails)],
    hosts: [...new Set([...hosts, ...previews])],
    companyNumbers: [...new Set(companyNumbers)],
  };
}

/** '32471221757' or '0471221757' → '0471221757'; foreign numbers stay as they are. */
function national(digits) {
  if (digits.length < 8) return '';
  if (digits.startsWith('32')) return `0${digits.slice(2)}`;
  return digits;
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Between the digits of a number: a space, dot, slash, dash, non-breaking space (raw,   or &nbsp;), at most 3.
const SEP = '(?:[\\s./\\-\\u00A0]|&nbsp;|&#160;|\\\\u00[aA]0){0,3}';
const spaced = (digits) => digits.split('').map(escape).join(SEP);

/** One regular expression per fact, with a readable label. */
function patterns(facts) {
  return [
    ...facts.names.map((name) => ({ kind: 'name', value: name, re: new RegExp(`(?<![\\p{L}\\d])${escape(name).replace(/\s+/g, '(?:\\s|&nbsp;|\\u00A0)+')}(?![\\p{L}\\d])`, 'iu') })),
    // A Belgian number also as +32 / 0032 without its leading 0.
    ...facts.phones.map((digits) => ({
      kind: 'phone',
      value: digits,
      re: new RegExp(`(?<!\\d)(?:${spaced(digits)}${digits.startsWith('0') ? `|(?:\\+|00)32${SEP}(?:\\(0\\)${SEP})?${spaced(digits.slice(1))}` : ''})(?!\\d)`),
    })),
    ...facts.emails.map((email) => ({ kind: 'e-mail', value: email, re: new RegExp(escape(email), 'i') })),
    ...facts.hosts.map((host) => ({ kind: 'domain', value: host, re: new RegExp(`(?<![\\w.-])(?:www\\.)?${escape(host)}(?![\\w-])`, 'i') })),
    ...facts.companyNumbers.map((digits) => ({ kind: 'company number', value: digits, re: new RegExp(`(?<!\\d)${spaced(digits)}(?!\\d)`) })),
  ];
}

/** The other client sites: folders next to this one and in ~/Documents/Vexio/klanten that have a site.config.ts. */
function otherClients(dir) {
  const self = realpathSync(dir);
  const roots = new Set([resolve(dir, '..'), join(homedir(), 'Documents', 'Vexio', 'klanten')]);
  const clients = new Map();
  for (const root of roots) {
    if (!existsSync(root)) continue;
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const path = realpathSync(join(root, entry.name));
      if (path !== self && existsSync(join(path, CONFIG))) clients.set(path, basename(path));
    }
  }
  return clients;
}

/** Text files under `dir`, skipping what is not this site's content. */
function textFiles(dir, skip) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (skip(path)) return [];
    if (entry.isDirectory()) return textFiles(path, skip);
    if (!TEXT.has(extname(entry.name).toLowerCase()) || statSync(path).size > 2_000_000) return [];
    return [path];
  });
}

/**
 * Adds an error for every fact of another client found in src/, og/, public/ or dist/ of the site in `dir`.
 * Only for a client site: in the starter (no siblings with the same facts) it finds nothing.
 */
export function checkForeignData(add, dir = '.') {
  const own = clientFacts(dir);
  if (!own) return;
  const allowed = [
    readFileSync(join(dir, CONFIG), 'utf8'),
    existsSync(join(dir, 'src', 'data', 'vexio.ts')) ? readFileSync(join(dir, 'src', 'data', 'vexio.ts'), 'utf8') : '',
  ].join('\n');

  const skip = (path) =>
    /(^|\/)(node_modules|\.astro|_astro|fonts)(\/|$)/.test(path) ||
    path === join(dir, 'src', 'data', 'vexio.ts') ||
    // The starter's own check for its placeholders ("Naam van de zaak"): not another client's data.
    path === join(dir, 'src', 'lib', 'check-config.ts') ||
    path === join(dir, CONFIG);
  const files = ['src', 'og', 'public', 'dist'].flatMap((folder) => textFiles(join(dir, folder), skip));
  const contents = files.map((file) => [relative(dir, file), readFileSync(file, 'utf8')]);

  for (const [path, client] of otherClients(dir)) {
    const facts = clientFacts(path);
    if (!facts) continue;
    for (const { kind, value, re } of patterns(facts)) {
      // Shared with this site (the same town name, a shared supplier) or an approved Vexio reference: not a leak.
      if (re.test(allowed)) continue;
      const hits = contents.filter(([, text]) => re.test(text)).map(([file]) => file);
      if (!hits.length) continue;
      const where = `${hits.slice(0, 3).join(', ')}${hits.length > 3 ? ` and ${hits.length - 3} more` : ''}`;
      const visible = hits.some((file) => /^(dist|public)\//.test(file));
      add(
        visible ? 'errors' : 'warnings',
        `${kind} of another client (${client}): "${value}" in ${where}${visible ? '' : ' (sources only)'}${visible ? '; a business this site may name goes in related (site.config.ts)' : ''}`,
      );
    }
  }
}
