// Phone menu behaviour for every nav (see CLAUDE.md, "Navigatie"): build the markup however the client's nav looks,
// mark it with these attributes and call initMenus() from the nav's <script>.
//
//   data-menu-root                 wrapper of the nav; gets data-open while the menu is open, so the markup can
//                                  style both states with group-data-open: (give the root the `group` class)
//   data-menu-toggle               the menu button: aria-controls="<menu id>", aria-expanded="false",
//                                  data-label-open / data-label-close (its aria-label in both states)
//   #<menu id>                     the menu itself, rendered with `inert` so it is out of reach while closed
//   data-menu-backdrop="<menu id>" optional, anywhere on the page: a click closes the menu, and it shows while open
//                                  (the script toggles opacity-0 and pointer-events-none)
//   data-menu-breakpoint           optional on the root: media query from which the menu is gone, default md
//
// Open: aria-expanded, label, inert and the page scroll follow. Closes on a link in the menu, the backdrop, Escape
// (focus back to the button) and when the screen grows past the breakpoint. Animations belong to the markup and
// must stop under prefers-reduced-motion. `npm run qa` checks that the button opens the menu on a phone, and that
// Escape and a link close it.
//
// Closing is smooth (CLAUDE.md, "Navigatie"): while the menu's closing transitions run, the root has data-closing
// (for a nav that animates its closing differently), and the page only scrolls again once they are done.
//
// A link to another page leaves at once, with the menu still open (scripts/page-leave.ts, PageTransitions.astro): the
// open menu is what goes, and the new page comes straight in. Closing the menu first showed the old page again in
// between, which read as slow (a client site, October 2026: 0.46 s from tap to new page, now 0.15 s). The root gets the
// class nav-leaving on <html>, so PageTransitions does not name the bar for this one transition and the full-screen
// menu is not morphed into the next page's bar. Back from the back-forward cache, the menu is closed again.

import { leaveTo, leavesForPage } from './page-leave';
import { prefetchPage } from './prefetch-page';

// The longest a closing animation is waited for, whatever the markup does.
const MAX_CLOSE_MS = 700;

export function initMenu(root: HTMLElement) {
  const toggle = root.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const id = toggle?.getAttribute('aria-controls');
  const menu = id ? document.getElementById(id) : null;
  if (!toggle || !menu) return;
  const backdrop = document.querySelector<HTMLElement>(`[data-menu-backdrop="${id}"]`);

  const isOpen = () => root.hasAttribute('data-open');
  let closing = 0;

  // Every transition the change set off in the nav and the backdrop (none under reduced motion), capped.
  const settled = () =>
    Promise.race([
      Promise.all([...root.getAnimations({ subtree: true }), ...(backdrop?.getAnimations() ?? [])].map((animation) => animation.finished.catch(() => {}))),
      new Promise((resolve) => setTimeout(resolve, MAX_CLOSE_MS)),
    ]);

  const setOpen = async (open: boolean) => {
    if (open === isOpen()) return;
    root.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', (open ? toggle.dataset.labelClose : toggle.dataset.labelOpen) ?? '');
    menu.inert = !open;
    backdrop?.classList.toggle('opacity-0', !open);
    backdrop?.classList.toggle('pointer-events-none', !open);
    const turn = ++closing;
    if (open) {
      root.removeAttribute('data-closing');
      document.documentElement.style.overflow = 'hidden';
      return;
    }
    root.setAttribute('data-closing', '');
    await settled();
    if (turn !== closing) return;
    root.removeAttribute('data-closing');
    document.documentElement.style.overflow = '';
  };

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  backdrop?.addEventListener('click', () => setOpen(false));
  menu.addEventListener('click', (event) => {
    const link = (event.target as HTMLElement).closest('a');
    if (!link) return;
    if (!leavesForPage(event, link)) {
      setOpen(false);
      return;
    }
    event.preventDefault();
    const href = link.href;
    // Leave at once with the menu open (see the top of this file); fetched now, so it usually takes about 0.1 s.
    prefetchPage(href);
    document.documentElement.classList.add('nav-leaving');
    leaveTo(href);
  });
  addEventListener('pageshow', (event) => {
    if (!event.persisted || !document.documentElement.classList.contains('nav-leaving')) return;
    document.documentElement.classList.remove('nav-leaving');
    setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.matchMedia(root.dataset.menuBreakpoint || '(min-width: 991px)').addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}

export function initMenus() {
  document.querySelectorAll<HTMLElement>('[data-menu-root]').forEach(initMenu);
}
