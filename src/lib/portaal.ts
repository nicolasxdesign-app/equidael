// The Vexio-portaal (app.vexio.be, repo vexio-portaal): the client changes the files in src/content/portaal/ in plain
// language, or by clicking a text in the site. Off unless this repo has a portaal.json (CLAUDE.md, "Vexio-portaal"):
// a site without it builds exactly as before.
//
// With portaal.json, every build (also the live site) gives each text from those files a label:
// data-veld="<file>#<dotted path>" and data-label="<name for the client>". The script in PortaalBewerk.astro does
// nothing outside a frame of the portal, and public/_headers lets only the portal show the site in a frame.
// PORTAAL_BEWERK=0 turns the labels and the script off for one build.
import { existsSync } from 'node:fs';

export const portaalAan = existsSync('portaal.json') && process.env.PORTAAL_BEWERK !== '0';

/** Addresses of the portal that may show the site and talk to it. For a local test of the portal add
 *  http://localhost:8787 (here as PORTAAL_ORIGINS, and in frame-ancestors in public/_headers). */
export const portaalOrigins = (process.env.PORTAAL_ORIGINS ?? 'https://app.vexio.be')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

/**
 * Attributes for a text the client may change: `veld('src/content/portaal/home.json#intro', 'Intro')`. With `groep`,
 * a block (an item of a list) the client can only ask about in the chat, not type into. Empty when the portal is off.
 */
export function veld(pad: string, label: string, groep = false): Record<string, string> {
  if (!portaalAan) return {};
  return { 'data-veld': pad, 'data-label': label, ...(groep ? { 'data-groep': '' } : {}) };
}
