// What a homepage's hero looks like (a short fingerprint for npm run compare, CLAUDE.md "Ontwerp"), and the check on
// the page transition 'title' for npm run qa. The eight design directions of October 2026 are gone: they made the
// sites flatter, and they set no rules here any more.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Parts of a hero that many sites share; compare names them in the fingerprint, nothing forbids them. */
export const FORMULA = {
  label: 'a small label in capitals above the heading',
  nadruk: 'the last words of the heading in italic or in the accent colour',
  split: 'heading and text on the left, a photo on the right',
  status: 'an open/closed status pill in the first screen',
};

/** 'title' holds the name of each page for a moment: fine on a few pages, slow on a site people click around. */
export const TITLE_MAX_PAGES = 5;

/** The page transition chosen in src/design.ts; 'fade' without one (a design.ts from before page transitions). */
export function pageMotionOf(dir) {
  const file = join(dir, 'src', 'design.ts');
  if (!existsSync(file)) return 'fade';
  return readFileSync(file, 'utf8').match(/^\s+page:\s*'([a-z]+)'/m)?.[1] ?? 'fade';
}

/** A warning when the slow 'title' transition sits on a site with many pages. */
export function checkPageMotion(dir, mode, pages) {
  if (mode !== 'Next level') return [];
  const warnings = [];
  const page = pageMotionOf(dir);
  if (page === 'title' && pages > TITLE_MAX_PAGES) {
    warnings.push(`page transition "title" on a site with ${pages} pages: it holds every page's name for a moment, which gets slow; choose another in src/design.ts, or note in DESIGN.md why`);
  }
  return warnings;
}

/**
 * Runs in the page (homepage, laptop width, animations at their end): which parts of the formula the hero has, and
 * a short fingerprint of it. Returns null without an h1.
 */
export function heroFacts() {
  const h1 = document.querySelector('h1');
  if (!h1) return null;
  const head = h1.getBoundingClientRect();
  const visible = (element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && Number(style.opacity) > 0.1;
  };

  // A label: short text right above the heading, small, in capitals or widely spaced; not in the nav.
  const label = [...document.querySelectorAll('main *, body > section *, body > div *')].some((element) => {
    if (element.closest('nav, header nav') || element.childElementCount || !visible(element)) return false;
    const text = element.textContent.trim();
    if (text.length < 3 || text.length > 70) return false;
    const box = element.getBoundingClientRect();
    if (box.bottom > head.top + 4 || head.top - box.bottom > 160) return false;
    const style = getComputedStyle(element);
    const small = parseFloat(style.fontSize) <= 15;
    const spaced = style.textTransform === 'uppercase' || parseFloat(style.letterSpacing) >= parseFloat(style.fontSize) * 0.05;
    return small && spaced;
  });

  // Emphasis: a part of the big heading itself set apart in italic or in another colour. A small line inside the h1
  // (a kicker in a muted colour) is not emphasis: only parts at least 70% of the heading's largest size count.
  const own = getComputedStyle(h1);
  const parts = [...h1.querySelectorAll('*')].filter((element) => element.textContent.trim());
  const size = (element) => parseFloat(getComputedStyle(element).fontSize);
  const largest = Math.max(size(h1), ...parts.map(size));
  // The plain words of the heading: its own text, or else its first large line without children.
  const ownText = [...h1.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
  const base = ownText ? h1 : (parts.find((element) => size(element) >= largest * 0.95 && !element.querySelector('*')) ?? h1);
  const baseStyle = getComputedStyle(base);
  const nadruk = parts.some((element) => {
    if (element === base || size(element) < largest * 0.7) return false;
    const style = getComputedStyle(element);
    return (style.fontStyle === 'italic' && baseStyle.fontStyle !== 'italic') || style.color !== baseStyle.color;
  });

  // The largest photo or video of the first screen, and where it sits against the heading.
  const media = [...document.querySelectorAll('img, video, picture > img')]
    .filter((element) => visible(element) && element.getBoundingClientRect().top < innerHeight)
    .map((element) => ({ element, box: element.getBoundingClientRect() }))
    .sort((a, b) => b.box.width * b.box.height - a.box.width * a.box.height)[0];
  let beeld = 'typografisch';
  if (media) {
    const { box } = media;
    const area = (box.width * Math.min(box.bottom, innerHeight) - box.width * Math.max(box.top, 0)) / (innerWidth * innerHeight);
    const behind = box.left <= head.left && box.right >= head.right && box.top <= head.top && box.bottom >= head.bottom;
    if (behind && area > 0.45) beeld = 'vol beeld';
    else if (box.left >= head.right - 40) beeld = 'split';
    else if (box.top >= head.bottom - 20) beeld = 'beeld eronder';
    else beeld = 'beeld ernaast';
  }
  // Alignment from the text itself, not its box: a wide heading's box is centred even when its words start left.
  const range = document.createRange();
  range.selectNodeContents(h1);
  const lines = [...range.getClientRects()].filter((rect) => rect.width > 4);
  const textLeft = Math.min(...lines.map((rect) => rect.left));
  const textRight = Math.max(...lines.map((rect) => rect.right));
  const centred = own.textAlign === 'center' || (textLeft > innerWidth * 0.15 && Math.abs((textLeft + textRight) / 2 - innerWidth / 2) < innerWidth * 0.05);
  const uitlijning = centred ? 'midden' : 'links';
  const firstScreen = document.body.innerText.slice(0, 4000);
  const status = /\b(nu open|nu gesloten|gesloten,? (morgen|vandaag)|open vanaf|open tot|geopend tot)\b/i.test(firstScreen);
  const formula = [label && 'label', nadruk && 'nadruk', beeld === 'split' && 'split', status && 'status'].filter(Boolean);
  return { label, nadruk, beeld, uitlijning, status, formula, fingerprint: [label ? 'label' : '', nadruk ? 'nadruk' : '', uitlijning, beeld].filter(Boolean).join(' · ') };
}
