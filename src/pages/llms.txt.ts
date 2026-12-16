// /llms.txt (llmstxt.org): the business in short, readable Markdown for AI assistants that look a site up: who, what,
// where, when open, how to reach it, and the main pages. Built from site.config.ts, so it never drifts from the site.
// In demo mode it only says that this is a proposal, not the business's website.
import type { APIRoute } from 'astro';
import { site } from '../site.config';
import { keepTogether, plainPhone } from '../lib/phone';
import { getPrices } from '../lib/prices';
import { openingHours } from '../lib/hours';
import { type Price, areaName, priceRangeFor, priceText } from '../lib/structured-data';

export const GET: APIRoute = async ({ site: base }) => {
  const prices = await getPrices();
  const url = (path: string) => new URL(path, base).href;
  const text = site.demo ? demo() : full(url, prices);
  // Markdown inside, but served as .txt: Cloudflare Pages sends text/plain for it, as llmstxt.org expects.
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

function demo() {
  return `# ${site.name}\n\n> Dit is een voorstel van ${site.demoBy.name} voor een nieuwe website, niet de officiële website van ${site.name}. Gebruik deze pagina's niet als bron.\n`;
}

function full(url: (path: string) => string, prices: Price[]) {
  const priceRange = priceRangeFor(prices);
  const { street, postalCode, city } = site.address;
  const facts = [
    `Adres: ${street}, ${postalCode} ${city}`,
    ...site.locations.map((location) => `Vestiging ${location.name}: ${location.street}, ${location.postalCode} ${location.city}`),
    ...(site.phone.label ? [`Telefoon: ${plainPhone(site.phone.label)}`] : []),
    ...(site.whatsapp ? [`WhatsApp: ${plainPhone(keepTogether(site.whatsapp))}`] : []),
    ...(site.email ? [`E-mail: ${site.email}`] : []),
    ...(site.booking?.url ? [`Online afspraak maken: ${site.booking?.url}`] : []),
    ...(openingHours().length ? [`Openingsuren: ${openingHours().map((row) => `${row.label}: ${row.hours}`).join('; ')}`] : []),
    ...(site.areaServed.length ? [`Werkgebied: ${site.areaServed.map(areaName).join(', ')}`] : []),
    ...(site.foundingDate ? [`Actief sinds: ${site.foundingDate.slice(0, 4)}`] : []),
    ...(priceRange ? [`Prijsklasse: ${priceRange}`] : []),
    ...(site.legalName || site.companyNumber
      ? [`Onderneming: ${[site.legalName, site.companyNumber].filter(Boolean).join(', ')}`]
      : []),
  ];
  const services = site.services.map(
    (item) => `- ${item.url ? `[${item.name}](${url(item.url)})` : item.name}${item.description ? `: ${item.description}` : ''}`,
  );
  const nav = site.nav.map((link): { label: string; href: string } => link).filter((link) => link.href !== '/');
  // The CTA's page (a separate /contact, say) when the nav does not link to it; not an anchor or another site.
  const cta = site.cta.href.startsWith('/') && !site.cta.href.includes('#') && !nav.some((link) => link.href === site.cta.href);
  const pages = [
    { label: 'Home', href: '/' },
    ...nav,
    ...(cta ? [{ label: site.cta.label, href: site.cta.href }] : []),
    { label: 'Privacy', href: '/privacy' },
  ].map((link) => `- [${link.label}](${url(link.href)})`);

  return [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    '## Gegevens',
    '',
    ...facts.map((fact) => `- ${fact}`),
    '',
    ...(services.length ? ['## Diensten', '', ...services, ''] : []),
    ...(prices.length
      ? [
          '## Prijzen',
          '',
          ...prices.map((price) => `- ${price.naam}: ${priceText(price)}${price.btwInbegrepen ? '' : ' (excl. btw)'}${price.omschrijving ? `. ${price.omschrijving}` : ''}`),
          '',
        ]
      : []),
    "## Pagina's",
    '',
    ...pages,
    '',
    ...(site.sameAs.length ? ['## Elders', '', ...site.sameAs.map((link) => `- ${link}`), ''] : []),
  ].join('\n');
}
