// Text that Chrome had to draw in a system font because the site's font has no glyph for one of its characters (an
// arrow, ✓, a letter outside the latin set): a fallback that looks out of place, and that changes with the visitor's
// device. Only elements set in one of the site's own fonts count, so a deliberate system or monospace font is fine.
// For tools/qa.mjs; the fonts come from src/styles/fonts.css (written by npm run font).
import { existsSync, readFileSync } from 'node:fs';

/** The families src/styles/fonts.css declares. */
export function siteFonts(file = 'src/styles/fonts.css') {
  if (!existsSync(file)) return [];
  return [...new Set([...readFileSync(file, 'utf8').matchAll(/font-family:\s*["']?([^"';]+?)["']?\s*;/g)].map(([, family]) => family.trim()))];
}

/** "<p> “Bekijk het voorstel →” → Apple Symbols" for every element with text drawn outside the site's fonts. */
export async function fallbackText(page, families = siteFonts()) {
  if (!families.length) return [];
  // Mark the elements with their own text whose font-family starts with one of the site's fonts.
  const count = await page.evaluate((families) => {
    let index = 0;
    for (const element of document.body.querySelectorAll('*')) {
      const own = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      const first = getComputedStyle(element).fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
      if (own && families.includes(first)) element.setAttribute('data-qa-glyphs', String(index++));
    }
    return index;
  }, families);
  if (!count) return [];
  const cdp = await page.createCDPSession();
  const found = [];
  try {
    await cdp.send('DOM.enable');
    await cdp.send('CSS.enable');
    const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
    const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-qa-glyphs]' });
    for (const nodeId of nodeIds) {
      const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId }).catch(() => ({ fonts: [] }));
      // A web font is one of the site's own (fonts.css); Chrome names it after the file ("Satoshi Variable"), so the
      // test is whether it is a web font at all, not its name.
      const other = fonts.filter((font) => !font.isCustomFont).map((font) => font.familyName);
      if (!other.length) continue;
      const { node } = await cdp.send('DOM.describeNode', { nodeId, depth: 1 });
      const text = (node.children ?? []).filter((child) => child.nodeType === 3).map((child) => child.nodeValue).join(' ').replace(/\s+/g, ' ').trim();
      found.push(`<${node.localName}> “${text.slice(0, 60)}” → ${[...new Set(other)].join(', ')}`);
    }
  } finally {
    await page.evaluate(() => document.querySelectorAll('[data-qa-glyphs]').forEach((element) => element.removeAttribute('data-qa-glyphs')));
    await cdp.detach();
  }
  return found;
}
