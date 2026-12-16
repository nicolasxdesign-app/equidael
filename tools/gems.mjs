// Which BYQ gems and which of the starter's shared sections the client sites already use, so a new site picks what
// no other client has (CLAUDE.md, "Modus" and "Ontwerp"). Reads the source of every client in
// ~/Documents/Vexio/klanten (and the folders next to this one); no browser, nothing changes.
//
// Usage, from a client repo or the starter:
//   npm run gems                 every gem with the sites that use it, the most used first; this site's own marked
//   npm run gems -- <gem>        the sites that use one gem (before you choose it)
import { basename, resolve } from 'node:path';
import { FUNCTIONAL_GEMS, gemsOf, otherClientSites, starterSectionsOf } from './lib/variety.mjs';

const ask = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
const here = { dir: resolve('.'), name: `${basename(resolve('.'))} (deze site)` };
const sites = [here, ...otherClientSites('.')];
const users = new Map();
for (const site of sites) for (const gem of gemsOf(site.dir)) users.set(gem, [...(users.get(gem) ?? []), site.name]);

if (ask) {
  const names = users.get(ask) ?? [];
  console.log(names.length ? `${ask}: ${names.join(', ')}` : `${ask}: nog op geen enkele site`);
  process.exit(0);
}

console.log('Gems (functionele zoals een fotoviewer mogen overal; de rest liefst op één site):\n');
for (const [gem, names] of [...users].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))) {
  console.log(`${String(names.length).padStart(2)}  ${gem}${FUNCTIONAL_GEMS.has(gem) ? ' (functioneel)' : ''}: ${names.join(', ')}`);
}
console.log('\nGedeelde secties die nog in de vorm van de starter staan (in Next level: geef ze de vorm van de referentie):\n');
for (const site of sites) {
  const sections = starterSectionsOf(site.dir);
  if (sections.length) console.log(`${site.name}: ${sections.map((section) => `${section.file} (${section.id})`).join(', ')}`);
}
