// A Vexio demo that never became a client and is offline, served again from its repo so npm run referentie can
// measure it and screenshot it for Eagle (CLAUDE.md, "Bronnen"). Clones it (shallow) into werk/referentie/repos/,
// installs, builds and serves its dist/ on localhost. Nothing of it reaches this repo: werk/ is not in git, and only
// the design is taken over, never its texts, photos, logo or data.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { serveDist } from './browser.mjs';

const OWNER = 'nicolasxdesign-app';

/** 'github:vg-vastgoed', 'github:owner/repo' or a github.com link → { owner, repo }, or null for anything else. */
export function demoRepo(spec) {
  const match = spec.match(/^github:([^/\s]+)(?:\/([^/\s]+))?$/) ?? spec.match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/?#]+)/);
  if (!match) return null;
  const [owner, repo] = match[2] ? [match[1], match[2]] : [OWNER, match[1]];
  return { owner, repo: repo.replace(/\.git$/, '') };
}

/** Clones, builds and serves the demo; returns { url, name, close }. Refuses a repo that is still a client folder. */
export async function serveDemo({ owner, repo }, out) {
  if (existsSync(join(homedir(), 'Documents', 'Vexio', 'klanten', repo))) {
    throw new Error(`${repo} staat nog in ~/Documents/Vexio/klanten: enkel een demo die geen klant werd en offline staat, is herbruikbaar`);
  }
  const dir = join(out, 'repos', repo);
  mkdirSync(join(out, 'repos'), { recursive: true });
  const run = (command, args, cwd = '.') => execFileSync(command, args, { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
  if (existsSync(join(dir, '.git'))) run('git', ['-C', dir, 'pull', '--ff-only', '-q']);
  else run('gh', ['repo', 'clone', `${owner}/${repo}`, dir, '--', '--depth', '1', '-q']);
  if (!existsSync(join(dir, 'node_modules'))) run('npm', ['ci', '--no-audit', '--no-fund', '--loglevel=error'], dir);
  run('npx', ['astro', 'build'], dir);
  const server = await serveDist(join(dir, 'dist'));
  return { url: `${server.url}/`, name: repo, close: () => server.close?.() };
}
