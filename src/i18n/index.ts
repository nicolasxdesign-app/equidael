// Language helpers. A one-language site (the default) never notices these: everything resolves to the first language.
// With more languages (site.config.ts → languages) the first one has no prefix (/contact) and the others live under
// /fr/, /en/ … (Astro i18n routing, configured in astro.config.mjs).
import { site } from '../site.config';
import { ui, localeInfo, type Locale, type UiStrings } from './ui';

export type { Locale };
export const locales = site.languages as readonly Locale[];
export const defaultLocale = locales[0];
export const isMultilingual = locales.length > 1;

/** The language of a URL path: its first segment when that is one of the other languages, else the default. */
export function localeFromPath(pathname: string): Locale {
  // build.format 'file' renders /fr as /fr.html, so the extension goes first.
  const first = pathname.replace(/\.html$/, '').split('/')[1] as Locale;
  return first !== defaultLocale && locales.includes(first) ? first : defaultLocale;
}

/** The fixed words of the shared components in a language. */
export function t(locale: Locale): UiStrings {
  return ui[locale] as UiStrings;
}

export function info(locale: Locale) {
  return localeInfo[locale];
}

/** A path in another language: '/contact' → '/fr/contact'. Paths of the default language stay unprefixed. */
export function localePath(path: string, locale: Locale): string {
  const clean = stripLocale(path);
  if (locale === defaultLocale) return clean;
  return clean === '/' ? `/${locale}` : `/${locale}${clean}`;
}

/** Removes the language prefix: '/fr/contact' → '/contact'. */
export function stripLocale(path: string): string {
  const [, first, ...rest] = path.split('/');
  if (locales.includes(first as Locale) && first !== defaultLocale) return `/${rest.join('/')}`.replace(/\/$/, '') || '/';
  return path || '/';
}

// Every page file, to know whether a translation of the current page exists (for hreflang and the switcher).
const pageFiles = Object.keys(import.meta.glob('/src/pages/**/*.astro'));
const pagePaths = new Set(
  pageFiles.map((file) => file.replace('/src/pages', '').replace(/\.astro$/, '').replace(/\/index$/, '') || '/'),
);

/** The versions of a page in every language that has it, e.g. [{ locale: 'nl', path: '/contact' }, { locale: 'fr', … }]. */
export function alternates(pathname: string): { locale: Locale; path: string }[] {
  const clean = stripLocale(pathname.replace(/(index)?\.html$/, '').replace(/\/$/, '') || '/');
  return locales
    .map((locale) => ({ locale, path: localePath(clean, locale) }))
    .filter(({ path }) => pagePaths.has(path) || pagePaths.has(path === '/' ? '/' : path));
}

/** A link to a page in a language, or to the default language's page while that translation does not exist yet. */
export function pageHref(path: string, locale: Locale): string {
  const localized = localePath(path, locale);
  return pagePaths.has(localized) ? localized : stripLocale(path);
}

/** The site facts in a language: site.config.ts values, with that language's translations (site.translations) on top. */
export function siteFor(locale: Locale) {
  const overrides = (site.translations as Partial<Record<Locale, Partial<Translatable>>>)[locale] ?? {};
  const merged = { ...site, ...overrides } as typeof site;
  // Online booking: the one primary action is booking an appointment. `?.`: a site.config.ts from before booking
  // existed has no booking at all (npm run sync-starter brings this file to older sites).
  return site.booking?.url ? { ...merged, cta: { ...merged.cta, href: site.booking?.url } } : merged;
}

type Translatable = Pick<typeof site, 'description' | 'nav' | 'cta' | 'openingHours'>;
