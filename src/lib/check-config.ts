// Checks site.config.ts before every build (astro.config.mjs), so a typo in a phone number, a domain or a form key
// stops the build with a clear message instead of reaching a live site. Errors stop the build; notes are printed and
// the build goes on (things that are normal before go-live, such as an empty formId).
import type { site as Site } from '../site.config';

const https = (value: string) => /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(value);
const pagesDev = (value: string) => /^https:\/\/[a-z0-9-]+\.pages\.dev\/?$/.test(value);

export function checkSiteConfig(site: typeof Site, { starter = false } = {}) {
  const errors: string[] = [];
  const notes: string[] = [];
  const error = (message: string) => errors.push(message);

  if (!https(site.url)) error(`url "${site.url}" is not an https address with a domain, e.g. https://www.zaak.be`);
  if (site.demo && !site.demoUrl) error('demo is true, so demoUrl must be set (https://<project>.pages.dev)');
  if (site.demoUrl && !pagesDev(site.demoUrl)) error(`demoUrl "${site.demoUrl}" is not a https://<project>.pages.dev address`);
  if (site.previewUrl && !https(site.previewUrl)) error(`previewUrl "${site.previewUrl}" is not an https address`);
  if (!starter && /voorbeeld\.be/.test(site.url) && !site.demo) error('url is still the starter\'s www.voorbeeld.be');
  if (!starter && site.name === 'Naam van de zaak') error('name is still the starter\'s "Naam van de zaak"');

  // No number on the site is allowed (phone('')); a number with a broken link is not.
  if (site.phone.label.trim() && !/^tel:\+\d{8,15}$/.test(site.phone.href)) {
    error(`phone href "${site.phone.href}" is not tel:+<country><number>, e.g. tel:+3256123456`);
  }
  if (site.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(site.email)) error(`email "${site.email}" is not an e-mail address`);
  if (site.whatsapp && site.whatsapp.replace(/\D/g, '').length < 9) error(`whatsapp "${site.whatsapp}" is not a full phone number`);
  if (site.booking?.url && !https(site.booking.url)) error(`booking.url "${site.booking.url}" is not an https address`);

  if (!/^[a-z0-9-]*$/.test(site.formId)) error(`formId "${site.formId}" may only hold lowercase letters, digits and dashes (the key in vexio-forms/src/sites.ts)`);
  if (site.contact === 'form' && !site.formId && !site.demo && !starter) {
    notes.push('formId is empty: the contact form opens the mail program until the site has its key in vexio-forms');
  }

  for (const link of site.sameAs ?? []) if (!https(link)) error(`sameAs "${link}" is not an https address`);
  if (site.geo && (Math.abs(site.geo.lat) > 90 || Math.abs(site.geo.lng) > 180 || site.geo.lat < site.geo.lng)) {
    error(`geo ${JSON.stringify(site.geo)} looks swapped or wrong: lat comes first (Kortrijk is lat 50.83, lng 3.26)`);
  }
  if (site.foundingDate && !/^\d{4}(-\d{2}(-\d{2})?)?$/.test(site.foundingDate)) error(`foundingDate "${site.foundingDate}" is not YYYY-MM-DD`);
  if (!site.languages.length) error('languages is empty: at least one, e.g. [\'nl\']');

  return { errors, notes };
}
