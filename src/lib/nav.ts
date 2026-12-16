// What every nav needs to know, whatever it looks like (see CLAUDE.md, "Navigatie"). A nav component calls
// navModel(Astro.url) and only decides the markup: the data — links with the current page, CTA, name, language
// switch — stays the same for every client's nav.
import { whatsappHref } from './phone';
import { alternates, info, isMultilingual, localeFromPath, localePath, locales, siteFor, t } from '../i18n';

export function navModel(url: URL) {
  const locale = localeFromPath(url.pathname);
  const site = siteFor(locale);
  const versions = alternates(url.pathname);
  // The page you are on. Links to a section of a page (/#contact) are never current.
  const here = url.pathname.replace(/(index)?\.html$/, '').replace(/\/$/, '') || '/';

  return {
    locale,
    site,
    /** Fixed words in the page's language: navLabel, toHome, menuOpen, menuClose, languages. */
    ui: t(locale),
    /** The home page in the page's language: where the logo links to. */
    home: localePath('/', locale),
    /** Shown until the logo exists (ui/Logo.astro renders its slot as the fallback). */
    name: site.shortName || site.name,
    /** Give a current link aria-current="page". */
    links: site.nav.map((link) => ({ ...link, current: link.href === here })),
    /** The one accent button (to the booking page when site.booking.url is set). `shortLabel` replaces `label` on
     *  phones when set. */
    cta: site.cta,
    /** WhatsApp link for the phone menu, or null. */
    whatsapp: site.whatsapp ? { href: whatsappHref(site.whatsapp), label: t(locale).whatsappAction } : null,
    /** The language switch; empty on a one-language site. Give the current one aria-current="true". */
    languages: isMultilingual
      ? locales.map((lang) => ({
          lang,
          name: info(lang).name,
          htmlLang: info(lang).htmlLang,
          href: versions.find((version) => version.locale === lang)?.path ?? localePath('/', lang),
          current: lang === locale,
        }))
      : [],
  };
}
