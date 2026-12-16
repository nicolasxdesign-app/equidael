// Checks this site's contact form against Vexio Forms (vexio-forms/src/sites.ts): does the formId exist, and may this
// site post to it? The worker refuses a message from an origin that is not on the form's list, so a wrong or copied
// formId only shows when a visitor sends a message and gets an error. This finds it before that.
// Only runs when the vexio-forms folder is on this machine.
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { transformSync } from 'esbuild';

/** The sites of Vexio Forms, or null when the folder is not here. */
async function formSites(dir) {
  const file = [resolve(dir, '..', 'vexio-forms'), resolve(dir, '..', '..', 'vexio-forms'), join(homedir(), 'Documents', 'Vexio', 'vexio-forms')]
    .map((path) => join(path, 'src', 'sites.ts'))
    .find((path) => existsSync(path));
  if (!file) return null;
  const { code } = transformSync(readFileSync(file, 'utf8'), { loader: 'ts', format: 'esm' });
  return (await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)).sites;
}

/** A quoted value of a top-level key in site.config.ts. */
function configValue(code, key) {
  return code.match(new RegExp(`^\\s{2}${key}:\\s*'([^']*)'`, 'm'))?.[1] ?? '';
}

/** The same rule as the worker (vexio-forms/src/handler.ts → originAllowed). */
function originAllowed(origin, allowed) {
  return allowed.some((entry) => {
    if (!entry.includes('*.')) return entry === origin;
    const [scheme, host] = entry.split('*.');
    return origin.startsWith(scheme) && origin.endsWith(`.${host}`) && !origin.slice(scheme.length).includes('/');
  });
}

export async function checkFormId(add, dir = '.') {
  const configFile = join(dir, 'src', 'site.config.ts');
  if (!existsSync(configFile)) return;
  const code = readFileSync(configFile, 'utf8');
  if (configValue(code, 'contact') === 'phone') return;
  const formId = configValue(code, 'formId');
  if (!formId) return; // the build notes an empty formId on a live site (src/lib/check-config.ts)

  const sites = await formSites(dir);
  if (!sites) return;
  const entry = sites[formId];
  if (!entry) {
    add('errors', `formId "${formId}" does not exist in vexio-forms/src/sites.ts: every message would be refused (unknown_form)`);
    return;
  }

  // Every address this site is served from must be on the form's list, or the worker refuses its messages.
  const addresses = ['url', 'previewUrl', 'demoUrl']
    .map((key) => configValue(code, key))
    .filter((value) => /^https:\/\//.test(value))
    .map((value) => new URL(value).origin);
  const refused = [...new Set(addresses)].filter((origin) => !originAllowed(origin, entry.origins));
  if (refused.length === addresses.length && addresses.length) {
    add('errors', `formId "${formId}" is the form of ${entry.name}, not of this site: none of ${refused.join(', ')} may post to it. Copied from another client?`);
  } else {
    for (const origin of refused) {
      add('errors', `${origin} is not in the origins of formId "${formId}" in vexio-forms/src/sites.ts: messages sent from there are refused`);
    }
  }
}
