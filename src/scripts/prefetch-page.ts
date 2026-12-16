// Fetch a page of the site ahead, so a click or tap shows it at once (page transitions, CLAUDE.md "Paginaovergangen").
// Without astro:prefetch on purpose: that module stops the build of a site whose astro.config.mjs has no prefetch.
const fetched = new Set<string>();

export function prefetchPage(href: string) {
  const url = new URL(href, location.href);
  url.hash = '';
  if (url.origin !== location.origin || url.pathname === location.pathname || fetched.has(url.href)) return;
  fetched.add(url.href);
  const link = document.createElement('link');
  if (link.relList.supports?.('prefetch')) {
    link.rel = 'prefetch';
    link.href = url.href;
    document.head.append(link);
  } else {
    fetch(url.href, { priority: 'low' } as RequestInit).catch(() => {});
  }
}
