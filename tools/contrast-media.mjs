// Contrast of text on photos and video: the check axe cannot do (it does not see the pixels behind a text, so it
// skips text on an image). For every page and screen size this finds the text that lies on a photo or a video (an
// <img>, <video> or background image behind it, with no solid colour in between), hides that text, takes a
// screenshot and takes the bright end (95th percentile) of what is behind each line. The text colour (with its alpha
// and the opacity of its parents) is mixed over that, and the WCAG ratio must be at least 4.5 : 1.
// Videos: with ffmpeg on the machine, a frame every --step seconds (at most 8 per video) is put in the video's place
// and measured too; without ffmpeg only the frame on screen counts (a warning says so). The nav over the hero is
// measured at the top of the page, the way a visitor first sees it.
//
// Usage: npm run contrast-media   (builds first)
//        node tools/contrast-media.mjs [--only=/,/contact] [--sizes=1440x900,390x844m] [--step=2] [--shots]
//          [--css=werk/variant.css]
//        (an m after a size emulates a phone; --css adds a stylesheet first, to measure a variant before you build
//        it). Writes qa/contrast-media.md (and with --shots a screenshot per text group in qa/contrast-media/);
//        exits with 1 when a text is under 4.5 : 1.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';
import { launchChrome, serveDist, sleep } from './lib/browser.mjs';

const args = process.argv.slice(2);
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const only = option('only')?.split(',').map((path) => path.trim()).filter(Boolean);
const sizes = (option('sizes') ?? '1440x900,1280x720,1024x768,768x1024m,390x844m').split(',');
const step = Number(option('step') ?? 2);
const shots = args.includes('--shots');
const css = option('css') ? readFileSync(option('css'), 'utf8') : '';
const MIN = 4.5;
const MAX_FRAMES = 8;

/** dist/index.html → /, dist/fr/contact.html → /fr/contact (redirect stubs are not pages). */
function pagesIn(dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name.startsWith('_') ? [] : pagesIn(full, base);
    if (!entry.name.endsWith('.html')) return [];
    if (/<meta http-equiv="refresh"/i.test(readFileSync(full, 'utf8').slice(0, 600))) return [];
    const path = relative(base, full).replace(/\\/g, '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
    return [`/${path}`];
  });
}

// Video frames: extracted once per video file into dist/__qa_frames/<name>/, served next to the site.
let ffmpeg = true;
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
} catch {
  ffmpeg = false;
}
const framesFor = new Map();
function videoFrames(src) {
  if (!ffmpeg) return [];
  const file = join('dist', decodeURIComponent(new URL(src).pathname));
  if (!existsSync(file)) return [];
  if (framesFor.has(file)) return framesFor.get(file);
  const name = file.replace(/[^a-z0-9]+/gi, '-');
  const dir = join('dist', '__qa_frames', name);
  mkdirSync(dir, { recursive: true });
  let duration = 0;
  try {
    duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());
  } catch {
    duration = 0;
  }
  const times = [];
  for (let t = 0; t < Math.max(duration, 0.1) && times.length < MAX_FRAMES; t += step) times.push(t);
  const urls = [];
  for (const t of times) {
    const out = join(dir, `f${t}.png`);
    try {
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', file, '-frames:v', '1', out], { stdio: 'ignore' });
      if (statSync(out).size) urls.push({ t, url: `/__qa_frames/${name}/f${t}.png` });
    } catch {
      // A frame past the end: skip it.
    }
  }
  framesFor.set(file, urls);
  return urls;
}

// In the page: every text that lies on a photo or video, grouped by that photo or video.
function findTextOnMedia() {
  const solid = (element) => {
    const c = getComputedStyle(element).backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
    return (c[3] ?? 1) >= 0.9;
  };
  const isMedia = (element) =>
    element.matches('img, video') || /url\(/.test(getComputedStyle(element).backgroundImage) && !element.matches('html, body');
  const media = [...document.querySelectorAll('body *')].filter((element) => {
    if (!isMedia(element)) return false;
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return box.width > 80 && box.height > 80 && style.visibility !== 'hidden' && style.display !== 'none' && Number(style.opacity) > 0.05;
  });
  media.forEach((element, index) => element.setAttribute('data-qa-media', String(index)));
  const groups = new Map();
  for (const element of document.querySelectorAll('body *')) {
    const own = [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
    if (!own || element.closest('[inert], [hidden], [aria-hidden="true"], .sr-only, svg, script, style, noscript, dialog:not([open])')) continue;
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden' || style.display === 'none') continue;
    const range = document.createRange();
    range.selectNodeContents(element);
    const box = range.getBoundingClientRect();
    if (box.width < 3 || box.height < 3) continue;
    // Measured right after load, at the top of the page: a fixed bar (the nav) lies over the hero, as a visitor
    // first sees it; everything else at its place in the page.
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    for (const item of media) {
      const r = item.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      // No solid colour between the text and the image (a white card on a photo is not text on the photo).
      let onMedia = true;
      for (let node = element; node && !node.contains(item); node = node.parentElement) {
        if (solid(node)) {
          onMedia = false;
          break;
        }
      }
      if (!onMedia) continue;
      groups.set(item.getAttribute('data-qa-media'), true);
      element.setAttribute('data-qa-text', '');
      break;
    }
  }
  return [...groups.keys()].map((key) => {
    const item = document.querySelector(`[data-qa-media="${key}"]`);
    const r = item.getBoundingClientRect();
    return { key, video: item.tagName === 'VIDEO' ? item.currentSrc : '', top: r.top + scrollY, height: r.height, tag: item.tagName.toLowerCase() };
  });
}

// In the page: the bars that stay on screen (a fixed or sticky nav), which can cover a text below them. Put in the
// page as window.__qaFixedBars after each load (page.evaluate only sends a function, not what it calls).
function fixedBars() {
  return [...document.querySelectorAll('body *')].filter((element) => {
    const style = getComputedStyle(element);
    if (!['fixed', 'sticky'].includes(style.position) || style.visibility === 'hidden' || Number(style.opacity) < 0.05) return false;
    const r = element.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.height < innerHeight * 0.5 && r.bottom > 0 && r.top < innerHeight;
  });
}

// In the page: how far a fixed bar reaches down from the top of the screen (the nav), to keep a photo below it.
function topBarHeight() {
  return window.__qaFixedBars().reduce((low, bar) => {
    const r = bar.getBoundingClientRect();
    return r.top <= 1 ? Math.max(low, r.bottom) : low;
  }, 0);
}

// In the page: the texts to measure in view now, with their colour as rgba and the opacity of their parents. A text
// that a fixed bar covers right now (a label under the nav) is left out.
function textsInView() {
  const canvas = document.createElement('canvas').getContext('2d');
  const bars = window.__qaFixedBars();
  return [...document.querySelectorAll('[data-qa-text]')].flatMap((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const r = range.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.width < 3) return [];
    const covered = bars.some((bar) => {
      if (bar.contains(element)) return false;
      const b = bar.getBoundingClientRect();
      return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top;
    });
    if (covered) return [];
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = getComputedStyle(element).color;
    canvas.fillRect(0, 0, 1, 1);
    const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;
    let shown = 1;
    for (let node = element; node; node = node.parentElement) shown *= Number(getComputedStyle(node).opacity);
    return [{ text: element.textContent.trim().replace(/\s+/g, ' ').slice(0, 40), rgb: [red, green, blue], alpha: (alpha / 255) * shown, shown, x: r.left, y: r.top, w: r.width, h: r.height }];
  });
}

const HIDE = `* { transition: none !important; animation: none !important; }
  [data-qa-text], [data-qa-text] * { color: transparent !important; text-shadow: none !important; -webkit-text-stroke: 0 !important;
    text-decoration-color: transparent !important; }
  [data-qa-text] { background-image: none !important; border-color: transparent !important; }
  #__qa_hide {}`;

const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = ([r, g, b]) => 0.2126 * lin(r / 255) + 0.7152 * lin(g / 255) + 0.0722 * lin(b / 255);
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

async function measure(page, texts, results, label) {
  await page.addStyleTag({ content: HIDE });
  await sleep(80);
  const shot = await page.screenshot();
  const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
  for (const text of texts) {
    const pixels = [];
    for (let y = Math.max(0, Math.floor(text.y)); y < Math.min(info.height, text.y + text.h); y += 2)
      for (let x = Math.max(0, Math.floor(text.x)); x < Math.min(info.width, text.x + text.w); x += 2) {
        const i = (y * info.width + x) * info.channels;
        pixels.push([data[i], data[i + 1], data[i + 2]]);
      }
    if (!pixels.length) continue;
    pixels.sort((a, b) => luminance(a) - luminance(b));
    const behind = pixels[Math.floor(pixels.length * 0.95)];
    const shown = text.rgb.map((value, k) => value * text.alpha + behind[k] * (1 - text.alpha));
    const value = ratio(shown, behind);
    const key = `${label.page}|${label.size}|${text.text}`;
    const known = results.get(key);
    if (!known || value < known.value) results.set(key, { ...label, text: text.text, value });
  }
  await page.evaluate(() => [...document.querySelectorAll('style')].find((style) => style.textContent.includes('#__qa_hide'))?.remove());
  await sleep(60);
}

if (!existsSync('dist/index.html')) throw new Error('dist/index.html not found: run npm run build first.');
const allPages = pagesIn('dist').filter((path) => path !== '/404' && !path.startsWith('/__'));
const pages = only ? allPages.filter((path) => only.includes(path)) : allPages;
rmSync('dist/__qa_frames', { recursive: true, force: true });
if (shots) mkdirSync('qa/contrast-media', { recursive: true });

const server = await serveDist();
const browser = await launchChrome();
const results = new Map();
let videosSeen = false;
try {
  for (const size of sizes) {
    const phone = size.endsWith('m');
    const [width, height] = size.replace('m', '').split('x').map(Number);
    const page = await browser.newPage();
    // The site's Content-Security-Policy blocks the <style> this tool adds: bypass it here only (qa.mjs keeps it).
    await page.setBypassCSP(true);
    await page.setViewport({ width, height, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
    for (const path of pages) {
      await page.goto(server.url + path, { waitUntil: 'load', timeout: 60_000 });
      if (css) await page.addStyleTag({ content: css });
      await page.evaluate(`window.__qaFixedBars = ${fixedBars.toString()}`);
      await sleep(400);
      const groups = await page.evaluate(findTextOnMedia);
      const bar = await page.evaluate(topBarHeight);
      for (const group of groups) {
        // The hero (and the nav over it) as a visitor first sees it; anything lower centred in the screen, or, when
        // it is taller than the screen under the nav, with its top just below the nav.
        const room = height - bar;
        const top = group.top < 120 ? 0 : Math.max(0, group.height > room ? group.top - bar - 8 : group.top + group.height / 2 - (bar + room / 2));
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
        await sleep(1100);
        let texts = await page.evaluate(textsInView);
        // Still fading in (an entrance): wait once more. Text that stays invisible (not revealed yet because it only
        // peeks into the screen, or hidden by design) is not measured here; it is when its own group is in view.
        if (texts.some((text) => text.shown > 0.05 && text.shown < 0.95)) {
          await sleep(900);
          texts = await page.evaluate(textsInView);
        }
        texts = texts.filter((text) => text.shown >= 0.05);
        if (!texts.length) continue;
        const label = { page: path, size, frame: '' };
        if (group.video) {
          videosSeen = true;
          const frames = videoFrames(group.video);
          await page.evaluate((key) => document.querySelector(`[data-qa-media="${key}"]`).pause?.(), group.key);
          if (!frames.length) {
            await measure(page, texts, results, { ...label, frame: 'on screen' });
            continue;
          }
          for (const frame of frames) {
            await page.evaluate(
              async ({ key, url }) => {
                const video = document.querySelector(`[data-qa-media="${key}"]`);
                let still = document.querySelector('#__qa_frame');
                if (!still) {
                  still = document.createElement('img');
                  still.id = '__qa_frame';
                  still.className = video.className;
                  still.style.cssText = video.style.cssText;
                  still.style.transform = getComputedStyle(video).transform;
                  video.after(still);
                }
                video.style.visibility = 'hidden';
                await new Promise((done) => {
                  still.onload = done;
                  still.onerror = done;
                  still.src = url;
                });
              },
              { key: group.key, url: frame.url },
            );
            await measure(page, texts, results, { ...label, frame: `${frame.t}s` });
          }
          await page.evaluate((key) => {
            document.querySelector('#__qa_frame')?.remove();
            document.querySelector(`[data-qa-media="${key}"]`).style.visibility = '';
          }, group.key);
        } else {
          await measure(page, texts, results, label);
        }
        if (shots) await page.screenshot({ path: `qa/contrast-media/${(path === '/' ? 'home' : path.slice(1).replace(/\//g, '-'))}-${size}-${group.key}.jpg`, quality: 70 });
      }
    }
    await page.close();
    console.log(`✓ ${size}`);
  }
} finally {
  await browser.close();
  await server.close();
  rmSync('dist/__qa_frames', { recursive: true, force: true });
}

const rows = [...results.values()];
const fails = rows.filter((row) => row.value < MIN).sort((a, b) => a.value - b.value);
const lines = ['# Text on photos and video', '', `${rows.length} texts measured, ${fails.length} under ${MIN} : 1.`, ''];
if (videosSeen && !ffmpeg) lines.push('**Warning:** ffmpeg not found, so only the frame on screen was measured for each video.', '');
for (const [file, frames] of framesFor) lines.push(`- video ${file.replace(/^dist/, '')}: ${frames.length} frames, one every ${step} s`);
if (framesFor.size) lines.push('');
for (const size of sizes) {
  const ofSize = rows.filter((row) => row.size === size);
  if (!ofSize.length) continue;
  const lowest = ofSize.reduce((low, row) => (row.value < low.value ? row : low));
  lines.push(`- ${size}: lowest ${lowest.value.toFixed(2)} : 1 (${lowest.page}, “${lowest.text}”${lowest.frame ? `, video at ${lowest.frame}` : ''})`);
}
if (fails.length) {
  lines.push('', '## Under 4.5 : 1', '');
  for (const row of fails) lines.push(`- ${row.value.toFixed(2)} : 1 · ${row.page} · ${row.size}${row.frame ? ` · video at ${row.frame}` : ''} · “${row.text}”`);
}
mkdirSync('qa', { recursive: true });
writeFileSync('qa/contrast-media.md', lines.join('\n') + '\n');
console.log(lines.slice(2).join('\n'));
process.exit(fails.length ? 1 : 0);
