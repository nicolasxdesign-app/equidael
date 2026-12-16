// Entrances (CLAUDE.md, "Entrances"): one rhythm for the whole site. Every page hero has an entrance, and in every
// section the content comes in with its heading (a heading block at 0 s, the content 0.1 s later). Used by
// npm run qa (warnings): a section whose heading enters while its cards, photos, list or form simply stand there, and a
// page hero without an entrance while other pages' heroes have one, read as unfinished.

/**
 * Runs in the page right after loading, before any scrolling: per section of <main>, whether its heading and its
 * content parts come in. A part comes in when it, or an element around it within the section, has data-entrance or
 * data-reveal, or still stands hidden or moved (a gem that set its start state), or when every row in it does (a
 * staggered list). data-no-entrance on a part (or
 * around it) leaves it out: for something a gem moves later, on its own terms.
 */
export function entranceFacts() {
  // Hidden or moved at load. Not an icon, and nothing inside a link or button: their hover states keep a copy out of
  // sight (an arrow that shoots, a label that rolls), which is no entrance.
  const moved = (element) => {
    if (element instanceof SVGElement || element.closest('a, button')) return false;
    const style = getComputedStyle(element);
    return parseFloat(style.opacity) < 0.99 || (style.transform !== 'none' && style.transform !== 'matrix(1, 0, 0, 1, 0, 0)');
  };
  const enters = (element, section) => {
    for (let node = element; node && node !== section.parentElement; node = node.parentElement) {
      if (node.matches('[data-entrance], [data-reveal]') || moved(node)) return true;
    }
    // A list or table whose rows come in one by one (a staggered entrance on each row) comes in too.
    const rows = [...element.children];
    return rows.length > 0 && rows.every((row) => row.matches('[data-entrance], [data-reveal]') || moved(row));
  };
  // hero 'still' (src/design.ts): the first screen stands there on purpose, so heroes are not compared.
  const still = document.documentElement.dataset.hero === 'still';
  const visible = (element) => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden';
  };
  const label = (element) => (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);

  const sections = [...document.querySelectorAll('main > *')].filter((element) => !element.matches('script, style, template') && visible(element));
  return sections.map((section, index) => {
    const heading = [...section.querySelectorAll('h1, h2')].find(visible) ?? null;
    const parts = [...section.querySelectorAll('img, video, li, form, dl, table, figure, blockquote, article')]
      .filter((part) => visible(part) && !part.closest('[data-no-entrance], nav, [inert], [aria-hidden="true"]'))
      // Only the outermost part: a card (li) with a photo in it is one part.
      .filter((part, _, all) => !all.some((other) => other !== part && other.contains(part)));
    return {
      hero: index === 0,
      heading: heading ? label(heading) : '',
      headingEnters: heading ? enters(heading, section) : false,
      anyEnters: still ? null : [...section.querySelectorAll('*')].some((element) => element.matches('[data-entrance], [data-reveal]') || moved(element)),
      still: [...new Set(parts.filter((part) => !enters(part, section)).map((part) => part.tagName.toLowerCase()))],
    };
  });
}

/** Warnings for one page, from entranceFacts(). */
export function checkEntrances(facts) {
  const warnings = [];
  for (const section of facts) {
    if (section.hero || !section.headingEnters || !section.still.length) continue;
    warnings.push(
      `section “${section.heading}”: the heading comes in, its ${section.still.join(', ')} not: give the content data-entrance with --entrance-delay: 100ms, or data-no-entrance where a gem moves it (CLAUDE.md, "Entrances")`,
    );
  }
  return warnings;
}

/** Site-wide: the pages whose hero has no entrance, when other pages' heroes have one (never with hero 'still'). */
export function checkHeroEntrances(heroes) {
  const without = [...heroes].filter(([, enters]) => !enters).map(([path]) => path);
  if (!without.length || without.length === heroes.size) return [];
  return [`page hero without an entrance on ${without.join(', ')}, while the other pages' heroes have one: give it the same (CLAUDE.md, "Entrances")`];
}
