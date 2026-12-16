// Leaving for another page of the site (CLAUDE.md, "Paginaovergangen"): the old page goes at the click, while the next
// one loads, and only then does the browser navigate; the new page comes in with the view transition
// (PageTransitions.astro). So the visitor never looks at a frozen old page. The look of each step is in the styles of
// PageTransitions.astro, per data-page on <html>.
import { prefetchPage } from './prefetch-page';

// Files open as they are, without a transition.
const FILE = /\.(pdf|jpe?g|png|webp|avif|gif|svg|zip|docx?|xlsx?|pptx?|ics|vcf|mp4|mp3)$/i;
// The longest the leaving step is waited for, whatever the styles do.
const MAX_LEAVE_MS = 800;

/** A plain click on a link to another page of this site (not an anchor on this page, a file, a new tab or a download). */
export function leavesForPage(event: MouseEvent, link: HTMLAnchorElement | null): link is HTMLAnchorElement {
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if ((link.target && link.target !== '_self') || link.hasAttribute('download') || 'noTransition' in link.dataset) return false;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || FILE.test(url.pathname)) return false;
  return url.pathname !== location.pathname || url.search !== location.search;
}

// The strips of 'columns' (PageTransitions.astro styles them; the other motions ignore them).
export const STRIPS = 5;

/** Play the leaving step, then go. `page` overrides the site's choice (the proof sheet); `point` is where the visitor
 *  clicked, for 'iris' on the next page. */
export function leaveTo(href: string, page?: string, point?: { x: number; y: number }) {
  prefetchPage(href);
  const root = document.documentElement;
  if (root.classList.contains('is-leaving')) return;
  if (page) root.dataset.page = page;
  // 'none' and 'fade' have no leaving step: the browser goes at once and keeps the old page in view until the next one
  // is ready (fetched on hover or touch, so usually about 0.1 s); for 'fade' the view transition then fades one into
  // the other. A veil first made every click 0.15 to 0.2 s slower (2026-10-21).
  if (root.dataset.page === 'none' || root.dataset.page === 'fade') {
    location.assign(href);
    return;
  }
  try {
    const at = point ?? { x: innerWidth / 2, y: innerHeight / 2 };
    sessionStorage.setItem('page-iris', `${((at.x / innerWidth) * 100).toFixed(1)}% ${((at.y / innerHeight) * 100).toFixed(1)}%`);
  } catch {
    // No storage (a private window): the circle opens from the middle.
  }
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    location.assign(href);
    return;
  }
  root.classList.add('is-leaving');
  const veil = document.createElement('div');
  veil.className = 'page-veil';
  veil.setAttribute('aria-hidden', 'true');
  for (let strip = 0; strip < STRIPS; strip++) veil.append(Object.assign(document.createElement('i'), { style: `--i: ${strip}` }));
  document.body.append(veil);
  // Without the styles of PageTransitions.astro there is no animation, and the page goes at once.
  Promise.race([
    Promise.all(veil.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, MAX_LEAVE_MS)),
  ]).then(() => location.assign(href));
  // The navigation did not happen (a 204, a cancelled load): give the page back.
  setTimeout(restore, 8000);
}

/** Back to the page as it was: after a return from the back-forward cache, or a navigation that never came. */
export function restore() {
  document.documentElement.classList.remove('is-leaving');
  document.querySelectorAll('.page-veil, .page-arrive').forEach((veil) => veil.remove());
}
