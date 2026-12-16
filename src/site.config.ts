// Every fact about the client's business, in one place. Nav, footer, contact section, structured data,
// the privacy policy and robots.txt all read from here — change a phone number once, it changes everywhere.
// Fill this in first for a new client; values marked TODO must be real before launch (see CLAUDE.md).

export interface OpeningHours {
  /** Shown as written, e.g. 'Maandag tot vrijdag'. */
  label: string;
  /** Shown as written, e.g. '9:00 – 18:00' or 'Gesloten'. */
  hours: string;
  /** Machine-readable days for Google (schema.org), e.g. ['Monday', 'Tuesday']. Leave empty when closed. */
  days: ('Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday')[];
  /** 24h times for Google, e.g. '09:00' and '18:00'. Leave out when closed. */
  opens?: string;
  closes?: string;
}

export interface Location {
  /** Short name of the location, e.g. 'Kortrijk' or 'Winkel'. */
  name: string;
  /** Person in charge here, if the business wants that shown. */
  contactPerson?: string;
  street: string;
  postalCode: string;
  city: string;
  /** E-mail address of this location, if it has its own. */
  email?: string;
}

/** Where a business works: a municipality as its name ('Kortrijk'), or a larger area with its schema.org type
 *  ({ name: 'Vlaanderen', type: 'AdministrativeArea' }), so a region is not marked up as a city. */
export type Area = string | { name: string; type: 'AdministrativeArea' | 'Country' };

import type { Locale } from './i18n/ui';
import { phone } from './lib/phone';

export const site = {
  /** Languages of the site. The first is the main language: its pages live in src/pages/ without a prefix
   *  (/contact). Every other language gets its own folder, src/pages/fr/ → /fr/contact. One language (the default)
   *  = no language switch, no hreflang. See CLAUDE.md "Meertalig". */
  languages: ['nl'] as Locale[],
  /** Per extra language: the facts below that are text (description, nav, cta, opening-hour labels), translated.
   *  Anything left out falls back to the main language. Example:
   *  fr: { description: '…', nav: [{ label: 'Contact', href: '/fr#contact' }], cta: { label: 'Contactez-nous', shortLabel: '', href: '/fr#contact' } } */
  translations: {} as Partial<Record<Locale, Record<string, unknown>>>,

  /** Demo mode: this site is a proposal for a business that has not hired us yet (cold mail), see CLAUDE.md.
   *  true = a bar on every page says it is a Vexio proposal and not their official site, every page is noindex,
   *  the example sections (Practical, Faq) show with an "example" label, and /voorstel exists.
   *  Set to false once they sign, after the checklist in CLAUDE.md ("Demo uitzetten"). */
  demo: false as boolean,
  /** Who made the proposal, shown in the demo bar and on /voorstel. */
  demoBy: { name: 'Vexio', email: 'nicolas@vexio.be' },
  /** Where the demo lives, e.g. 'https://<project>.pages.dev'. While demo is true this replaces `url` for link
   *  previews, robots.txt and the sitemap, because the business's own domain still serves their old site. */
  demoUrl: '' as string,

  /** Business name as customers know it. */
  name: 'Equidael',
  /** Shorter name for the nav, where space is tight on phones, e.g. 'Bakkerij Vos' for 'Bakkerij Vos & Zonen'.
   *  Empty = `name`. Not needed once the nav shows the client's logo. */
  shortName: '' as string,
  /** Legal entity + company number, shown in the footer and the privacy policy. Empty = not shown. */
  legalName: '' as string, // Open: juridische naam en ondernemingsnummer (vraag aan Charlotte)
  companyNumber: '' as string,
  /** Live address with https and without a trailing slash, e.g. 'https://www.voorbeeld.be'. */
  url: 'https://www.equidael.be',
  /** Until go-live: the *.pages.dev address, e.g. 'https://<project>.pages.dev', while `url` still serves the old
   *  site. Link previews (og:url, og:image) point here, so a shared link shows its picture in WhatsApp and Facebook,
   *  as a demo does with demoUrl. Canonical, robots.txt, the sitemap and structured data keep `url`.
   *  Empty = `url` everywhere: empty it at go-live, once the domain points to this site. */
  previewUrl: 'https://equidael.pages.dev' as string,
  /** One or two sentences: what the business does and where. Used for Google and link previews. */
  description: 'Myofasciale release therapie voor paarden, aan huis, door Charlotte Vanlerberghe uit Bellegem. Met kennis, gevoel en aandacht voor beweging.',
  /** schema.org type: 'Restaurant', 'Dentist', 'HomeAndConstructionBusiness', 'Store', … or 'LocalBusiness'. */
  schemaType: 'LocalBusiness',
  /** Shown under the name in the footer and the contact card. */
  owner: 'Charlotte Vanlerberghe',

  // For Google and AI assistants (structured data, /llms.txt): the facts that make the business one recognisable
  // entity. Fill in what can be checked, leave the rest empty; empty values are left out. See CLAUDE.md "SEO en GEO".
  /** The business's own profiles elsewhere: Google Business Profile (share link), Facebook, Instagram, LinkedIn … */
  sameAs: ['https://www.instagram.com/equidael/', 'https://www.facebook.com/Equidael-100381668679878'] as string[],
  /** Municipalities it works in (not only where it is), e.g. ['Kortrijk', 'Harelbeke', 'Kuurne']. A province or
   *  region: { name: 'West-Vlaanderen', type: 'AdministrativeArea' } (see Area above). */
  areaServed: [] as Area[], // Open: werkgebied (vraag 2 aan Charlotte)
  /** Coordinates of the main address, e.g. { lat: 50.8279, lng: 3.2649 } (right-click the address in Google Maps). */
  geo: null as { lat: number; lng: number } | null, // Open: enkel als het adres een bezoekadres is (vraag 1)
  /** Price indication, e.g. '€€' or 'vanaf €45'. Empty = taken from the price list (src/content/prijzen.yaml) when it
   *  has prices, else left out. false = never, not even from the list (when the list mixes very different things,
   *  such as snacks and whole cuts of meat, and a range would say nothing). */
  priceRange: '' as string | false,
  /** Other businesses this site may name, such as a sister business or a partner, e.g. ['Restaurant Argendael',
   *  'argendael.be']. `npm run qa` reports the facts of other Vexio clients anywhere else as a leak. */
  related: [] as string[],
  /** Start date from the KBO (kbopub.economie.fgov.be), e.g. '2009-03-01'. Empty = left out. */
  foundingDate: '' as string,
  /** Crawlers that train AI models (GPTBot, ClaudeBot, Google-Extended …): true lets them read the site, so models
   *  know the business; false shuts them out in robots.txt. AI search (ChatGPT search, Perplexity, Claude) is always
   *  allowed: it reads a page to answer a question and links to it. Demo mode shuts out every AI crawler. */
  aiTraining: true as boolean,
  /** What the business offers, one entry per service; `url` = its page, if it has one. */
  services: [
    { name: 'Myofasciale release therapie voor paarden', description: 'Manuele behandeling van het fasciaal systeem, aan huis, in de vertrouwde omgeving van het paard (gemiddeld 90 minuten).' },
  ] as { name: string; description?: string; url?: string }[],

  address: {
    street: 'Doornikserijksweg 195', // Open: nog te bevestigen door Charlotte (vraag 1)
    postalCode: '8510',
    city: 'Bellegem',
  },
  /** Only for a business with more than one location: list them all here, the main one first. Footer, contact
   *  section and structured data (as departments) then show every location. Empty = only `address` above. */
  locations: [] as Location[],
  /** Written as on their site or card; the tel: link and the non-breaking spaces follow. A number that is not
   *  Belgian and has no +: phone('…', 'tel:+31…'). No number on the site: phone(''); structured data and llms.txt
   *  then leave it out, but the footer, contact section and privacy policy still show it, so adapt those. */
  phone: phone(''), // Bewust geen telefoon op de site (Charlotte, 08-12-2026): WhatsApp in de plaats
  /** Empty when the business shows no e-mail address: footer, contact, privacy policy and structured data then
   *  leave it out. A form without formId needs it (the form then opens the mail program). */
  email: 'charlotte@equidael.be' as string,
  /** WhatsApp, if the business answers there: the number as they write it. Footer, phone menu and contact section
   *  then show a WhatsApp link, and the privacy policy mentions WhatsApp. Empty = no WhatsApp. */
  whatsapp: '0468 12 68 15' as string, // Open: bevestigen dat dit het WhatsApp-nummer is
  /** Online booking (Setmore, Calendly, Salonized …). `url` = the page of their agenda: the CTA goes there (give it a
   *  label like 'Maak een afspraak'), the contact section links to it, and structured data gets a ReserveAction.
   *  `provider` = the name of the service, for the privacy policy. Empty url = no online booking. */
  booking: { url: '' as string, provider: '' as string },

  /** Leave empty for businesses without fixed opening hours. */
  openingHours: [] as OpeningHours[],

  /** Anchor links on the home page, or page paths. Keep it short: four at most. */
  nav: [
    { label: 'Behandeling', href: '/#behandeling' },
    { label: 'Visie', href: '/#visie' },
    { label: 'Over mezelf', href: '/#over' },
  ],
  /** The one primary button in the nav (with booking.url filled in, it goes to the booking page). `shortLabel`
   *  replaces the label on phones so the name keeps its room,
   *  e.g. label 'Bel 056 00 00 00', shortLabel 'Bel ons'. Empty = `label` everywhere. */
  cta: { label: 'Contacteer me', shortLabel: '' as string, href: '/#contact' },

  /** How visitors reach the business. 'form' = contact form (Vexio Forms) next to phone and e-mail.
   *  'phone' = no form: the contact section shows a call button and the locations instead, and the privacy policy
   *  leaves out the form. For businesses that deliberately take questions by phone (care, urgent matters). */
  contact: 'form' as 'form' | 'phone',

  /** Vexio Forms: the key of this client in vexio-forms/src/sites.ts. Empty = the form opens the visitor's mail program. */
  formId: 'equidael',
  /** Cloudflare Turnstile site key (public) for this domain. Empty = no bot check. */
  turnstileSiteKey: '0x4AAAAAAGy8_tuZ5xUyn6Qn',
} as const;

export const formEndpoint = site.formId ? `https://forms.vexio.be/${site.formId}` : '';
