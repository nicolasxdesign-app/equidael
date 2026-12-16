// Which client site misses which starter improvement, and bring it over where that is safe.
//
// Every shared file of a client repo (tools, src/lib, the shared components, CLAUDE.md …) is compared with the
// starter and with every earlier version of it in the starter's git history:
//   up to date   the same as the starter now;
//   outdated     the same as an earlier starter version, so the client never changed it: safe to replace;
//   own changes  different from every starter version: the client's own work, never replaced, only reported;
//   missing      not in the client. Tools and libraries are added; new demo parts (DemoVisit, FeedbackPoll) only to a
//                site that is still a demo. Demo parts a client removed when it signed never come back.
// package.json: npm scripts and dependencies of the starter that the client lacks are reported, and added (with
// npm install) by --apply. sync-starter itself is not: it only runs from the starter.
// Client-only files and per-client files (site.config.ts, theme.css, DESIGN.md, pages, content, assets) are left out.
//
// Usage, from the starter:
//   npm run sync-starter                         overview of every client in ~/Documents/Vexio/klanten
//   npm run sync-starter -- argendael            the files of one client
//   npm run sync-starter -- argendael --apply    replace outdated files, add missing tools, build; one commit if the
//                                                build passes, everything put back if it fails. Never pushes.
// The report also goes to qa/sync-starter.md.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative } from 'node:path';

const STARTER = process.cwd();
const args = process.argv.slice(2);
// --clients=<folder> points at another folder of client repos (for a dry run on copies).
const CLIENTS = args.find((arg) => arg.startsWith('--clients='))?.slice(10) ?? join(homedir(), 'Documents', 'Vexio', 'klanten');
const apply = args.includes('--apply');
const only = args.filter((arg) => !arg.startsWith('--'));

// Shared with every client. Paths are relative to the repo root; a trailing / means everything under it.
const SHARED = [
  'tools/',
  'src/lib/',
  'src/scripts/',
  'src/i18n/',
  'src/middleware.ts',
  'src/content.config.ts',
  'src/layouts/',
  'src/components/ui/',
  'src/components/Footer.astro',
  'src/components/Notice.astro',
  'src/components/PortaalBewerk.astro',
  'src/components/PageTransitions.astro',
  'src/components/DemoBadge.astro',
  'src/components/ExampleLabel.astro',
  'src/components/DemoVisit.astro',
  'src/components/FeedbackPoll.astro',
  'src/components/sections/',
  'src/pages/privacy.astro',
  'src/pages/404.astro',
  'src/pages/voorstel.astro',
  'src/pages/robots.txt.ts',
  'src/pages/llms.txt.ts',
  'src/pages/site.webmanifest.ts',
  'src/pages/beweging.astro',
  'src/design.ts',
  'src/data/vexio.ts',
  'src/styles/global.css',
  'astro.config.mjs',
  'CLAUDE.md',
  'docs/',
  '.claude/settings.json',
  '.claude/skills/',
  '.gitignore',
];
// Added to a client that lacks them: generic code nothing else depends on until it is used.
// src/design.ts: the starter's quiet default; once the client picks its own motion it is 'own' and never replaced.
// src/components/PageTransitions.astro: a site whose Base.astro has its own changes then only needs one line in its <head>.
const ADD_IF_MISSING = ['tools/', 'src/lib/', 'docs/rollback.md', '.claude/settings.json', '.claude/skills/', 'src/design.ts', 'src/pages/beweging.astro', 'src/components/PageTransitions.astro', 'src/components/PortaalBewerk.astro'];
// Added only while the site is a demo (demo: true): after signing, demo parts are removed on purpose.
const ADD_IF_DEMO = ['src/components/DemoVisit.astro', 'src/components/FeedbackPoll.astro'];
// npm scripts that belong to the starter only.
const STARTER_SCRIPTS = new Set(['sync-starter']);
// Files in a shared folder that belong to the client after all.
const NEVER = [/^src\/components\/ui\/Logo\.astro$/, /^tools\/lib\/.*\.local\./, /^tools\/sync-starter\.mjs$/];

const git = (cwd, ...gitArgs) => execFileSync('git', gitArgs, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
const under = (path, list) => list.some((entry) => (entry.endsWith('/') ? path.startsWith(entry) : path === entry));
const shared = (path) => under(path, SHARED) && !NEVER.some((pattern) => pattern.test(path));

/** Every file of the starter now that is shared, with its blob hash. */
function starterFiles() {
  return new Map(
    git(STARTER, 'ls-files', '-s')
      .split('\n')
      .map((line) => line.match(/^\d+ ([0-9a-f]+) \d+\t(.+)$/))
      .filter((match) => match && shared(match[2]))
      .map((match) => [match[2], match[1]]),
  );
}

/** For every shared path: all blob hashes it ever had in the starter's history. */
function starterHistory() {
  const history = new Map();
  const log = git(STARTER, 'log', '--all', '--no-renames', '--raw', '--no-abbrev', '--format=');
  for (const line of log.split('\n')) {
    const match = line.match(/^:\d+ \d+ ([0-9a-f]+) ([0-9a-f]+) \w+\t(.+)$/);
    if (!match || !shared(match[3])) continue;
    const set = history.get(match[3]) ?? new Set();
    for (const hash of [match[1], match[2]]) if (!/^0+$/.test(hash)) set.add(hash);
    history.set(match[3], set);
  }
  return history;
}

/** Blob hashes of many files in one git call. */
function hashesOf(files) {
  if (!files.length) return [];
  return execFileSync('git', ['hash-object', '--stdin-paths'], { cwd: STARTER, input: files.join('\n'), encoding: 'utf8' }).trim().split('\n');
}

/** The state of every shared file of the starter in this client. Files only the client has are left alone. */
function compare(client, current, history, demo) {
  const files = [];
  const present = [...current.keys()].filter((path) => existsSync(join(client, path)));
  const computed = hashesOf(present.map((path) => join(client, path)));
  const hashes = new Map(present.map((path, index) => [path, computed[index]]));
  for (const [path, hash] of current) {
    if (!hashes.has(path)) {
      if (under(path, ADD_IF_MISSING) || (demo && under(path, ADD_IF_DEMO))) files.push({ path, state: 'missing' });
      continue;
    }
    const own = hashes.get(path);
    if (own === hash) files.push({ path, state: 'same' });
    else if (history.get(path)?.has(own)) files.push({ path, state: 'outdated' });
    else files.push({ path, state: 'own' });
  }
  return files;
}

const readPackage = (dir) => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));

/** Dependencies of the starter that the client's package.json lacks, with the starter's version range. */
function missingDependencies(client) {
  const ours = readPackage(STARTER);
  const theirs = readPackage(client);
  const have = { ...theirs.dependencies, ...theirs.devDependencies };
  return ['dependencies', 'devDependencies'].flatMap((kind) =>
    Object.entries(ours[kind] ?? {})
      .filter(([name]) => !(name in have))
      .map(([name, version]) => ({ name, version, kind, dev: kind === 'devDependencies' })),
  );
}

/** npm scripts of the starter the client lacks, for tools it has or gets (`node tools/x.mjs` needs tools/x.mjs). */
function missingScripts(client, files) {
  const ours = readPackage(STARTER).scripts ?? {};
  const theirs = readPackage(client).scripts ?? {};
  const coming = new Set(files.filter((file) => file.state === 'missing').map((file) => file.path));
  return Object.entries(ours)
    .filter(([name]) => !(name in theirs) && !STARTER_SCRIPTS.has(name))
    .filter(([, command]) => [...command.matchAll(/node (\S+\.mjs)/g)].every(([, tool]) => existsSync(join(client, tool)) || coming.has(tool)))
    .map(([name, command]) => ({ name, command }));
}

/**
 * Files the brought-over files import (relative imports, followed further) that the client lacks: a new section can
 * use a new UI part (Process.astro uses ui/Domain.astro). They come along as 'missing', or the build would fail.
 */
function neededImports(client, todo, current) {
  const needed = new Map();
  const queue = todo.map((file) => file.path);
  const have = (path) => existsSync(join(client, path)) || todo.some((file) => file.path === path) || needed.has(path);
  while (queue.length) {
    const path = queue.shift();
    const code = readFileSync(join(STARTER, path), 'utf8');
    for (const [, spec] of code.matchAll(/(?:from|import)\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const base = join(dirname(path), spec);
      const target = [base, `${base}.ts`, `${base}.mjs`, `${base}.astro`, join(base, 'index.ts')].find((candidate) => current.has(candidate));
      if (!target || have(target)) continue;
      needed.set(target, { path: target, state: 'missing', needed: true });
      queue.push(target);
    }
  }
  return [...needed.values()];
}

/** Is this site still a demo? */
const isDemo = (client) => /^\s{2}demo:\s*true\b/m.test(readFileSync(join(client, 'src', 'site.config.ts'), 'utf8'));

/** A demo that has FeedbackPoll (or gets it) but whose own voorstel.astro does not use it yet. */
function pollNotPlaced(client, files) {
  const voorstel = join(client, 'src', 'pages', 'voorstel.astro');
  const poll = files.some((file) => file.path === 'src/components/FeedbackPoll.astro' && file.state !== 'own');
  return poll && existsSync(voorstel) && !readFileSync(voorstel, 'utf8').includes('FeedbackPoll');
}

function clients() {
  if (!existsSync(CLIENTS)) return [];
  return readdirSync(CLIENTS)
    .map((name) => join(CLIENTS, name))
    .filter((dir) => statSync(dir).isDirectory() && existsSync(join(dir, 'src', 'site.config.ts')) && existsSync(join(dir, '.git')))
    .filter((dir) => !only.length || only.includes(relative(CLIENTS, dir)));
}

const LABEL = { same: 'up to date', outdated: 'outdated', own: 'own changes', missing: 'missing' };

// Files that never change what a visitor gets: tools, docs, Claude settings. They come over even when the site code
// cannot (yet), so every client gets the newest checks.
const OUTSIDE_BUILD = ['tools/', 'docs/', '.claude/', '.gitignore', 'CLAUDE.md'];

/**
 * Why a build failed, in at most three lines: the lines that name an error, else the first lines Astro wrote to stderr
 * without the stack trace (it does not always say "error": "Cannot read properties of undefined (reading 'length')").
 */
function buildFailure(error) {
  const clean = (text) =>
    String(text ?? '')
      .replace(/\x1b\[[0-9;]*m/g, '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  // Not Astro's warnings, such as "… check your content config file for errors" for an empty collection.
  const named = [...clean(error.stdout), ...clean(error.stderr)].filter((line) => /error/i.test(line) && !/\[WARN\]/.test(line));
  const stderr = clean(error.stderr).filter((line) => !/^(at |Stack trace:|Location:)/.test(line));
  const lines = named.length ? named : stderr;
  return lines.slice(0, 3).join('\n    ') || String(error.message ?? error).split('\n')[0];
}

function applyTo(client, files, deps, scripts, current) {
  const name = relative(CLIENTS, client);
  if (git(client, 'status', '--porcelain', '--untracked-files=no')) {
    console.log(`  ✗ ${name} has uncommitted changes: commit or set them aside first, nothing changed`);
    return;
  }
  const todo = files.filter((file) => file.state === 'outdated' || file.state === 'missing');
  todo.push(...neededImports(client, todo, current));
  if (!todo.length && !deps.length && !scripts.length) {
    console.log(`  ✓ ${name}: nothing to bring over`);
    return;
  }
  const copy = (list) => {
    for (const { path } of list) {
      mkdirSync(dirname(join(client, path)), { recursive: true });
      copyFileSync(join(STARTER, path), join(client, path));
    }
  };
  const undo = (list) => {
    const replaced = list.filter((file) => file.state === 'outdated').map((file) => file.path);
    if (replaced.length) git(client, 'checkout', '--', ...replaced);
    for (const { path, state } of list) if (state === 'missing') rmSync(join(client, path), { force: true });
  };

  // Layer 1: outside the build. Layer 2: the site's own code, kept only when the site still builds.
  const outside = todo.filter((file) => under(file.path, OUTSIDE_BUILD));
  const site = todo.filter((file) => !under(file.path, OUTSIDE_BUILD));
  copy(todo);

  // package.json: the missing scripts and dependencies, then npm install. Fails → package.json and the lock as they were.
  let packageChanged = false;
  if (deps.length || scripts.length) {
    const pkg = readPackage(client);
    for (const { name, command } of scripts) pkg.scripts = { ...pkg.scripts, [name]: command };
    for (const { name, version, kind } of deps) pkg[kind] = Object.fromEntries(Object.entries({ ...pkg[kind], [name]: version }).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(join(client, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);
    try {
      execFileSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: client, stdio: 'pipe' });
      packageChanged = true;
    } catch (error) {
      git(client, 'checkout', '--', 'package.json', ...(existsSync(join(client, 'package-lock.json')) ? ['package-lock.json'] : []));
      console.log(`  ! npm install failed, package.json left as it was: ${String(error.stderr ?? error.message).split('\n')[0]}`);
    }
  }

  let kept = todo;
  let failure = '';
  try {
    execFileSync('npx', ['astro', 'build'], { cwd: client, stdio: 'pipe' });
  } catch (error) {
    // A failed build always says so, with a reason: before, a reason without the word "error" left the site code
    // put back without a word.
    failure = buildFailure(error);
    undo(site);
    kept = outside;
  }
  if (!kept.length && !packageChanged) {
    console.log(`  ✗ ${name}: the build failed with the new site code, everything put back:\n    ${failure}`);
    return;
  }
  const packageFiles = packageChanged ? ['package.json', ...(existsSync(join(client, 'package-lock.json')) ? ['package-lock.json'] : [])] : [];
  git(client, 'add', '--', ...kept.map((file) => file.path), ...packageFiles);
  const list = [
    ...kept.map((file) => `- ${file.path}${file.needed ? ' (new, used by another file)' : file.state === 'missing' ? ' (new)' : ''}`),
    ...(packageChanged ? [`- package.json: ${[...scripts.map((s) => `script ${s.name}`), ...deps.map((d) => d.name)].join(', ')}`] : []),
    ...(failure && site.length
      ? ['', `Not brought over: the build failed with this site code (${failure.split('\n')[0]}).`, ...site.map((file) => `- ${file.path}`)]
      : []),
  ].join('\n');
  git(client, 'commit', '-q', '-m', `Bring over starter improvements (${kept.length} files${packageChanged ? ', package.json' : ''})\n\n${list}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`);
  console.log(`  ✓ ${name}: ${kept.length} files${packageChanged ? ' and package.json' : ''} brought over and committed (not pushed). Run npm run qa there.`);
  if (failure && site.length) {
    console.log(`  ! the site code stayed as it was, because the build failed with it:\n    ${failure}`);
    console.log(`    Bring it over by hand (${site.length} files): ${site.map((file) => file.path).join(', ')}`);
  } else if (failure) {
    console.log(`  ! the build fails, also without new site code:\n    ${failure}`);
  }
}

const current = starterFiles();
const history = starterHistory();
const report = [`# Starter sync, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`, ''];

for (const client of clients()) {
  const name = relative(CLIENTS, client);
  const demo = isDemo(client);
  const files = compare(client, current, history, demo);
  const count = (state) => files.filter((file) => file.state === state).length;
  const deps = missingDependencies(client);
  const scripts = missingScripts(client, files);
  const poll = demo && pollNotPlaced(client, files);
  const branch = git(client, 'branch', '--show-current');
  const summary = `${name} (${branch}): ${count('same')} up to date, ${count('outdated')} outdated, ${count('missing')} missing, ${count('own')} own changes${deps.length ? `, ${deps.length} dependencies missing` : ''}${scripts.length ? `, ${scripts.length} npm scripts missing` : ''}`;
  console.log(`${count('outdated') + count('missing') + deps.length + scripts.length || poll ? '!' : '✓'} ${summary}`);
  report.push(`## ${name}`, '', `Branch \`${branch}\`. ${summary.slice(name.length + branch.length + 5)}.`, '');
  for (const state of ['outdated', 'missing', 'own']) {
    const list = files.filter((file) => file.state === state);
    if (!list.length) continue;
    report.push(`**${LABEL[state]}**${state === 'own' ? ' (never replaced; compare by hand)' : ''}`, '', ...list.map((file) => `- ${file.path}`), '');
    if (only.length) {
      console.log(`  ${LABEL[state]}:`);
      for (const file of list) console.log(`    ${file.path}`);
    }
  }
  if (deps.length) {
    const line = deps.map((dep) => `${dep.name}${dep.dev ? ' (dev)' : ''}`).join(', ');
    report.push(`**dependencies missing:** ${line}`, '');
    if (only.length) console.log(`  dependencies missing: ${line}${apply ? '' : ' (--apply adds them and runs npm install)'}`);
  }
  if (scripts.length) {
    const line = scripts.map((script) => script.name).join(', ');
    report.push(`**npm scripts missing:** ${line}`, '');
    if (only.length) console.log(`  npm scripts missing: ${line}`);
  }
  if (poll) {
    const note = 'by hand: <FeedbackPoll headingClass={h2} /> right after the price section in src/pages/voorstel.astro (its own page), and id="bespreek" on the closing section';
    report.push(`**to do ${note}**`, '');
    console.log(`  ! to do ${note}`);
  }
  if (apply) applyTo(client, files, deps, scripts, current);
}

mkdirSync(join(STARTER, 'qa'), { recursive: true });
writeFileSync(join(STARTER, 'qa', 'sync-starter.md'), `${report.join('\n')}\n`);
console.log(`\nReport: qa/sync-starter.md${apply ? '' : '. Bring files over with: npm run sync-starter -- <client> --apply'}`);
