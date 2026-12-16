// Structured data (schema.org JSON-LD) for Google and AI assistants, built from site.config.ts. Base.astro writes one
// @graph per page: the business, the website, the page and its breadcrumb, linked by @id so they read as one entity.
// A page adds its own nodes through Base's `schema` prop: service(), and faqPage() with the questions of its FAQ
// section, so they share the page's @graph.
// With more than one location: the main address on the business, each location as a department.
import { existsSync } from 'node:fs';
import { type Area, site } from '../site.config';
import { hoursSpecification } from './hours';

type Node = Record<string, unknown>;

/** One price from src/content/prijzen.yaml (the collection's data). */
export interface Price {
  naam: string;
  prijs: number;
  vanaf: boolean;
  eenheid: string;
  omschrijving: string;
  btwInbegrepen: boolean;
  /** Goods (a product) rather than a service: makesOffer then offers a Product. */
  product?: boolean;
  /** A photo of the good, resolved with getImage() (its .src, relative or absolute); only for product: true. Google's
   *  Merchant listing docs list it as required on the Product. */
  image?: string;
  /** Who makes the good, when that is a known, checkable fact (usually the business's own name); only for
   *  product: true. Never a guess: a shop reselling other makers' goods has a different brand per item or none. */
  merk?: string;
}

/** €28, or €45,50 with cents. */
const euro = (amount: number) =>
  `€${amount.toLocaleString('nl-BE', { minimumFractionDigits: Number.isInteger(amount) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** "€28 – €65" from the price list, for priceRange when site.config.ts gives none. */
export function priceRangeOf(prices: Price[]) {
  if (!prices.length) return '';
  const amounts = prices.map((price) => price.prijs);
  const [low, high] = [Math.min(...amounts), Math.max(...amounts)];
  return low === high ? euro(low) : `${euro(low)} – ${euro(high)}`;
}

/** The business's price range: site.priceRange, else from the price list; none when site.priceRange is false. */
export const priceRangeFor = (prices: Price[]) => (site.priceRange === false ? '' : site.priceRange || priceRangeOf(prices));

/** A price as text: "vanaf €28 per uur". */
export const priceText = (price: Price) => `${price.vanaf ? 'vanaf ' : ''}${euro(price.prijs)}${price.eenheid ? ` ${price.eenheid}` : ''}`;

/** The price list as schema.org offers: a fixed price, or a starting price (minPrice), with its unit. Goods
 *  (`product: true`) become a Product that carries its own `offers` (Product → offers → Offer, the direction
 *  Google's Product rich-result docs document and check); Offer.itemOffered → Product, with the price only on the
 *  Offer, is not documented there, and Search Console flagged it as a "Product snippets structured data issue"
 *  (missing offers/review/aggregateRating on the Product) in October 2026. `image` and `merk` go on the Product too
 *  when the price list gives them (Search Console's "Merchant listings" check also wants `image`); no `review` or
 *  `aggregateRating` (the site collects neither, and inventing one is against Google's own policies), and no
 *  `hasMerchantReturnPolicy`, `shippingDetails` or `gtin` (facts specific to the business, not ours to assume — ask
 *  before adding them; `brand` with just a name does not need a `gtin` to clear the "no global identifier" check).
 *  Services keep Offer → itemOffered → Service: Google does not apply the Product check to those. */
function offers(base: URL, prices: Price[]): Node[] {
  return prices.map((price) => {
    const priceSpecification = {
      '@type': price.eenheid ? 'UnitPriceSpecification' : 'PriceSpecification',
      ...(price.vanaf ? { minPrice: price.prijs } : { price: price.prijs }),
      priceCurrency: 'EUR',
      valueAddedTaxIncluded: price.btwInbegrepen,
      ...(price.eenheid ? { unitText: price.eenheid } : {}),
    };
    if (price.product) {
      return {
        '@type': 'Product',
        name: price.naam,
        ...(price.omschrijving ? { description: price.omschrijving } : {}),
        ...(price.image ? { image: [abs(base, price.image)] } : {}),
        ...(price.merk ? { brand: { '@type': 'Brand', name: price.merk } } : {}),
        offers: {
          '@type': 'Offer',
          ...(price.vanaf ? {} : { price: price.prijs, priceCurrency: 'EUR' }),
          priceSpecification,
          availability: 'https://schema.org/InStock',
        },
      };
    }
    return {
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: price.naam, ...(price.omschrijving ? { description: price.omschrijving } : {}) },
      ...(price.vanaf ? {} : { price: price.prijs, priceCurrency: 'EUR' }),
      priceSpecification,
    };
  });
}

/** The name of an area in site.areaServed, for plain text (llms.txt). */
export const areaName = (area: Area) => (typeof area === 'string' ? area : area.name);

/** An area as schema.org: a municipality is a City, a larger area keeps the type it was given. */
const areaNode = (area: Area) => (typeof area === 'string' ? { '@type': 'City', name: area } : { '@type': area.type, name: area.name });

/** Absolute URL on the site (the demo URL in demo mode, see astro.config.mjs). */
const abs = (base: URL, path: string) => new URL(path, base).href;

export const ids = {
  business: (base: URL) => abs(base, '/#business'),
  website: (base: URL) => abs(base, '/#website'),
};

const postalAddress = (address: { street: string; postalCode: string; city: string }) => ({
  '@type': 'PostalAddress',
  streetAddress: address.street,
  postalCode: address.postalCode,
  addressLocality: address.city,
  addressCountry: 'BE',
});

/** The business itself: the node every other one points to. */
export function localBusiness(base: URL, description: string = site.description, prices: Price[] = []): Node {
  const priceRange = priceRangeFor(prices);
  const telephone = site.phone.href.replace(/^tel:/, '');
  const logo = existsSync('public/web-app-manifest-512x512.png') ? abs(base, '/web-app-manifest-512x512.png') : '';
  const image = ['og-image.png', 'og-image.jpg'].find((file) => existsSync(`public/${file}`));
  const { street, postalCode, city } = site.address;
  // One specification per time slot (lib/hours.ts); closed days are left out, and so is the whole property when
  // nothing remains.
  const hours = hoursSpecification();
  return {
    '@type': site.schemaType,
    '@id': ids.business(base),
    name: site.name,
    ...(site.legalName ? { legalName: site.legalName } : {}),
    description,
    url: abs(base, '/'),
    ...(logo ? { logo } : {}),
    ...(image ? { image: abs(base, `/${image}`) } : {}),
    ...(site.email ? { email: site.email } : {}),
    ...(telephone ? { telephone } : {}),
    ...(site.companyNumber ? { vatID: site.companyNumber.replace(/[\s.]/g, '') } : {}),
    ...(site.foundingDate ? { foundingDate: site.foundingDate } : {}),
    ...(priceRange ? { priceRange } : {}),
    ...(prices.length ? { makesOffer: offers(base, prices) } : {}),
    address: postalAddress(site.address),
    ...(site.geo ? { geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng } } : {}),
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name}, ${street}, ${postalCode} ${city}`)}`,
    ...(site.areaServed.length ? { areaServed: site.areaServed.map(areaNode) } : {}),
    ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
    ...(site.booking?.url
      ? { potentialAction: { '@type': 'ReserveAction', target: { '@type': 'EntryPoint', urlTemplate: site.booking?.url } } }
      : {}),
    ...(site.locations.length
      ? {
          department: site.locations.map((location) => ({
            '@type': site.schemaType,
            name: `${site.name} ${location.name}`,
            ...(location.email ? { email: location.email } : {}),
            ...(telephone ? { telephone } : {}),
            address: postalAddress(location),
          })),
        }
      : {}),
    ...(site.services.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: site.name,
            itemListElement: site.services.map((item) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: item.name,
                ...(item.description ? { description: item.description } : {}),
                ...(item.url ? { url: abs(base, item.url) } : {}),
              },
            })),
          },
        }
      : {}),
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
  };
}

export function website(base: URL, lang: string): Node {
  return {
    '@type': 'WebSite',
    '@id': ids.website(base),
    url: abs(base, '/'),
    name: site.name,
    inLanguage: lang,
    publisher: { '@id': ids.business(base) },
  };
}

interface PageInput {
  url: URL;
  name: string;
  description: string;
  lang: string;
  image?: URL;
  /** The trail after the home page; empty on the home page itself. */
  crumbs: { name: string; url: URL }[];
  home: { name: string; url: URL };
}

/** The page, and its breadcrumb when it is not the home page. */
export function webPage(base: URL, page: PageInput): Node[] {
  const id = `${page.url.href}#webpage`;
  const crumbId = `${page.url.href}#breadcrumb`;
  const isHome = page.crumbs.length === 0;
  const nodes: Node[] = [
    {
      '@type': 'WebPage',
      '@id': id,
      url: page.url.href,
      name: page.name,
      description: page.description,
      inLanguage: page.lang,
      isPartOf: { '@id': ids.website(base) },
      ...(isHome ? { about: { '@id': ids.business(base) } } : { breadcrumb: { '@id': crumbId } }),
      ...(page.image ? { primaryImageOfPage: page.image.href } : {}),
    },
  ];
  if (!isHome) {
    nodes.push({
      '@type': 'BreadcrumbList',
      '@id': crumbId,
      itemListElement: [page.home, ...page.crumbs].map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url.href,
      })),
    });
  }
  return nodes;
}

/** A service the page is about, e.g. on /diensten/tuinaanleg. Pass it to Base: schema={[service(…)]}. */
export function service(base: URL, item: { name: string; description: string; url: string; areaServed?: Area[] }): Node {
  const area = item.areaServed ?? site.areaServed;
  return {
    '@type': 'Service',
    name: item.name,
    description: item.description,
    url: abs(base, item.url),
    provider: { '@id': ids.business(base) },
    ...(area.length ? { areaServed: area.map(areaNode) } : {}),
  };
}

/** A question as the FAQ sections take it: Faq.astro's { q, a, todo } or FaqAccordion's { question, answer }. */
type FaqItem = { q: string; a: string; todo?: string } | { question: string; answer: string[] };

/** Plain text for structured data: the non-breaking spaces of phone() as ordinary ones. */
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

/** The questions of a page's FAQ section as a FAQPage in the page's @graph. The sections write no structured data
 *  themselves: the page gives Base the same list it gives the section, schema={[faqPage(vragen)]}. Only real answers:
 *  nothing in demo mode, and a question without an answer (a `todo`) is left out. Nothing left = null, which Base
 *  skips. Never for Vexio's own questions (/voorstel). */
export function faqPage(items: FaqItem[]): Node | null {
  if (site.demo) return null;
  const answered = items
    .map((item) => ('question' in item ? { q: item.question, a: item.answer.join(' ') } : { q: item.q, a: item.a }))
    .filter((item) => item.a.trim());
  if (!answered.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: answered.map((item) => ({
      '@type': 'Question',
      name: plain(item.q),
      acceptedAnswer: { '@type': 'Answer', text: plain(item.a) },
    })),
  };
}

/** Nodes into one JSON-LD document. */
export function graph(nodes: Node[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}
