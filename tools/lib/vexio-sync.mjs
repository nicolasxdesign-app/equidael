// Keeps the proposal page's Vexio facts (src/data/vexio.ts) equal to Vexio's own website, so a demo never shows
// an old price or an old answer. Compares every text in vexio-website/src/data/plans.ts and faq.ts with
// src/data/vexio.ts. Only runs when the vexio-website folder is on this machine and the site has src/data/vexio.ts.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

// Texts on vexio.be that the proposal leaves out on purpose: the price question (the price section answers it, and
// the answer points to pages of vexio.be).
const SKIP = new Set([
  'Wat kost een website laten maken?',
  './plans',
  ' of $1', // code in faq.ts that builds the price list, not text
]);
/** By their first words, so their wording can follow vexio.be: the price question's answer (2026-10-19: /aanvraag
 *  went), and the illustration under an answer on vexio.be (a message from Nicolas, faq.ts example): design, not a fact. */
const SKIP_START = ['Welk plan past, hangt af van wat uw website moet doen.', 'Wat ik deed:'];
/** Keys, not text: the page keys of the FAQ and the icon names of the plans ('home', 'shield-check'). */
const isKey = (text) => /^[a-z]+(-[a-z]+)*$/.test(text);

/** Plain string literals of a TypeScript file (single quotes), without comments; template literals are skipped. */
function literals(file) {
  const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  return [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map(([, text]) => text.replace(/\\'/g, "'"));
}

export function checkVexioData(add, dir = '.') {
  const data = join(dir, 'src', 'data', 'vexio.ts');
  const website = [resolve(dir, '..', 'vexio-website'), resolve(dir, '..', '..', 'vexio-website'), join(homedir(), 'Documents', 'Vexio', 'vexio-website')]
    .find((path) => existsSync(join(path, 'src', 'data', 'plans.ts')));
  if (!existsSync(data) || !website) return;

  let ours = readFileSync(data, 'utf8');
  const takeover = ours.match(/takeoverPrice = '([^']+)'/)?.[1];
  if (takeover) ours = ours.replaceAll('${takeoverPrice}', takeover);

  const missing = ['plans.ts', 'faq.ts']
    .flatMap((file) => literals(join(website, 'src', 'data', file)))
    .filter((text) => text.length > 1 && !SKIP.has(text) && !isKey(text) && !SKIP_START.some((start) => text.startsWith(start)) && !ours.includes(text));
  for (const text of [...new Set(missing)].slice(0, 8)) {
    add('warnings', `src/data/vexio.ts differs from vexio-website (prices, plans or FAQ): "${text.slice(0, 70)}" is missing`);
  }
}
