// Vexio's own facts for the proposal page (/voorstel): who we are, the plans, what every plan includes, the terms,
// the testimonial, other work and the FAQ. Copied from the approved sources in ~/Documents/Vexio/vexio-website:
// src/data/business.ts, plans.ts, faq.ts, projects.ts and vexio-business-context.md §6 (testimonial), as of
// 2026-10-23 (the takeover scale of 2026-10-18; the technical FAQ of 2026-10-21; the plans and Vexio Shop of 2026-10-23). Change them there first, then here: `npm run qa` warns when prices, plans or questions differ from
// vexio-website. Prices are per month, excluding VAT. Leaves together with /voorstel when the client signs.

export const vexio = {
  name: 'Vexio',
  owner: 'Nicolas',
  ownerFull: 'Nicolas Vanlerberghe',
  description:
    'Vexio ontwerpt, bouwt en beheert professionele websites voor Vlaamse ondernemers, voor één vast bedrag per maand en zonder grote investering vooraf.',
  address: { street: 'Pontstraat 20', postalCode: '8580', city: 'Avelgem' },
  phone: { label: '0472 86 62 88', href: 'tel:+32472866288' },
  email: 'nicolas@vexio.be',
  companyNumber: 'BE 1011.312.892',
  website: 'https://vexio.be',
  /** Vexio's one call to action and the reassurance line under it. */
  cta: 'Bespreek uw website',
  reassurance: 'Gratis en vrijblijvend · 20 minuten · geen verkooppraatje.',
} as const;

export interface Plan {
  id: 'starter' | 'business' | 'premium';
  name: string;
  audience: string;
  /** Monthly price with a 2-year start period (the default). */
  price: string;
  /** Monthly price with a 1-year start period. */
  price1y: string;
  /** "Alles van Starter, plus" etc., shown above the list. */
  base?: string;
  features: string[];
}

export const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    audience: 'Voor eenmanszaken en kleine zaken die vooral gevonden willen worden',
    price: '€129',
    price1y: '€149',
    features: [
      'Ontwerp en bouw op maat van uw zaak',
      'Website tot 5 pagina’s',
      'Contactformulier met bescherming tegen spam',
      'Kleine aanpassingen onbeperkt, meestal dezelfde dag',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    audience: 'Voor zaken met een website die meebeweegt: kaarten, prijzen, projecten',
    price: '€179',
    price1y: '€199',
    base: 'Alles van Starter, plus',
    features: [
      'Reservaties of afspraken via de website',
      'Website in meerdere talen',
      'Projecten- of nieuwspagina die meegroeit',
      'Aanvraagformulier op maat van uw zaak',
      'Maandrapport: bezoekers en aanvragen via uw site',
      'Eén nieuwe pagina per jaar inbegrepen',
      'Website tot 10 pagina’s',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    audience: 'Voor zaken die hun klanten actief willen bereiken, met een eigen nieuwsbrief',
    price: '€249',
    price1y: '€269',
    base: 'Alles van Business, plus',
    features: [
      'Nieuwsbrief naar uw abonnees',
      'Koppeling met één tool die u al gebruikt',
      'Uitgebreide optimalisatie voor zoeken met AI',
      'Kwartaalrapport: waarop u gevonden wordt in Google',
      'Voorrang bij aanpassingen',
      'Vier nieuwe pagina’s per jaar inbegrepen',
      'Website tot 20 pagina’s',
    ],
  },
];

/** Price to take the website over, excl. VAT, by how long the business has been a client: only after the start
 *  period, from 24 months (vexio-website src/data/plans.ts, decided 2026-10-18; replaces the fixed €750). No hosting
 *  subscription after a takeover: the monthly price until then covered it. */
export const takeoverScale: { months: string; price: Record<Plan['id'], string> }[] = [
  { months: '24 maanden', price: { starter: '€1.000', business: '€1.400', premium: '€2.000' } },
  { months: '36 maanden', price: { starter: '€750', business: '€1.050', premium: '€1.500' } },
  { months: '48 maanden', price: { starter: '€500', business: '€700', premium: '€1.000' } },
  { months: '60+ maanden', price: { starter: '€250', business: '€350', premium: '€500' } },
];

/** "van €1.000 na 24 maanden tot €250 na 60 maanden" for one plan, for running text. */
export function takeoverRange(plan: Plan['id']) {
  const first = takeoverScale[0];
  const last = takeoverScale[takeoverScale.length - 1];
  return `van ${first.price[plan]} na ${first.months} tot ${last.price[plan]} na ${last.months.replace('+', '')}`;
}

/** The terms under the plans (vexio-business-context.md §4, plans.ts). */
export const terms = [
  'Geen opstartkost, in ruil voor een startperiode van 2 jaar (of 1 jaar, voor €20 per maand meer)',
  'Daarna maandelijks opzegbaar, zonder opzegtermijn',
  `Na de startperiode, vanaf 24 maanden klant, kunt u de website overnemen: hoe langer u klant bent, hoe minder het kost (voor Starter ${takeoverRange('starter')})`,
];

/** In every plan (plans.ts → included). */
export const included = [
  { title: 'Hosting, updates en beveiliging', text: 'Lopen automatisch, zolang u klant bent.' },
  { title: 'Sluiting of verlof op uw site', text: 'Bovenaan elke pagina, binnen het uur na uw berichtje.' },
  { title: 'Gevonden op Google', text: 'Google Bedrijfsprofiel en Search Console ingesteld.' },
  { title: 'Statistieken zonder cookiebalk', text: 'U ziet uw bezoekers, zonder pop-up voor hen.' },
  { title: 'Privacyverklaring', text: 'Opgesteld en bijgehouden, passend bij wat uw site doet.' },
  { title: 'Uw oude site verhuist mee', text: 'Teksten, foto’s en gegevens over, uw adressen blijven werken.' },
  { title: 'Domeinnaam op uw naam', text: 'Wij regelen hem, hij blijft altijd van u.' },
  { title: 'Antwoord binnen één werkdag', text: 'Van Nicolas zelf, niet van een helpdesk.' },
];

/** Approved testimonial (vexio-business-context.md §6). */
export const testimonial = {
  quote:
    'Sinds de nieuwe site live staat, heb ik er geen omkijken meer naar. Ik stuur af en toe een berichtje over mijn verlof of een nieuw menu, en de rest loopt vanzelf. En blijkbaar werkt het, want we krijgen volk.',
  name: 'Ludovic Ghyselen',
  role: 'Restaurant Argendael, Kortrijk',
  url: 'https://www.argendael.be/',
  figures: [
    { value: '33%', label: 'meer bezoekers via Google' },
    { value: '975', label: 'bezoekers per maand op de menukaart' },
  ],
};

/** Other client sites with a live website (projects.ts, confirmed 2026-10-03). Argendael is the testimonial above. */
export const work = [
  { name: 'Angus Grand Cru', place: 'Kortrijk', url: 'https://www.angusgrandcru.be/' },
  { name: 'Schilderwerken Blondeel', place: 'Zwevegem', url: 'https://www.schilderwerkenblondeel.be/' },
  { name: 'Varkensversnijderij Destoop', place: 'Waregem', url: 'https://www.varkensversnijderij.be/' },
  { name: 'Sportcentrum Deerlijk', place: 'Deerlijk', url: 'https://www.sportcentrumdeerlijk.be/' },
  { name: 'Eggermont DH-Service', place: 'Harelbeke', url: 'https://www.takeldiensteggermont.be/' },
  { name: 'EdenFlow', place: 'Avelgem', url: 'https://edenflow.be/' },
];

/** Approved FAQ (faq.ts), each paragraph one entry. /voorstel picks the questions it shows. */
export const faq: { question: string; answer: string[] }[] = [
  {
    question: 'Kan ik mijn website zelf aanpassen?',
    answer: [
      'Nee, en dat is bewust. U stuurt een berichtje met wat er moet veranderen, wij voeren het uit, meestal dezelfde dag. Zo blijft uw site snel en verzorgd, en hoeft u nooit te werken in een systeem dat u niet kent.',
    ],
  },
  {
    question: 'Wat gebeurt er na de startperiode?',
    answer: [
      'Na de startperiode van 1 of 2 jaar loopt uw website gewoon door. Uw plan is dan maandelijks opzegbaar en u kunt op elk moment stoppen. Geen automatische verlenging met een jaar, geen opzegtermijn van drie maanden.',
    ],
  },
  {
    question: 'Van wie is mijn website als ik stop?',
    answer: [
      `Uw domeinnaam staat op uw naam en blijft altijd van u. De website zelf blijft van Vexio: omdat u geen opstartkost betaalt, huurt u de site in plaats van hem te kopen. Stopt u, dan blijft uw site nog dertig dagen online, houdt u uw domeinnaam en krijgt u uw teksten en foto’s mee. Wilt u de website zelf overnemen, dan kan dat vanaf 24 maanden klant. Hoe langer u klant bent, hoe minder het kost: voor Starter ${takeoverRange('starter')}. De bedragen per plan staan op vexio.be/prijzen. Een abonnement voor hosting achteraf is er niet: dat zat al in uw maandprijs.`,
    ],
  },
  {
    question: 'Ik heb al een website. Wat gebeurt daarmee?',
    answer: [
      'Wij zetten uw teksten, foto’s en gegevens over en zorgen dat bezoekers en Google op de juiste nieuwe pagina’s terechtkomen. Uw bestaande adressen blijven werken. Draait uw huidige site op WordPress, dan hoeft u na de overstap geen plug-ins of updates meer bij te houden.',
    ],
  },
  {
    question: 'Wat als ik geen foto’s of teksten heb?',
    answer: [
      'Dan schrijven wij de teksten. Voor foto’s schakelen we een fotograaf in. Dat kost extra en duurt iets langer, en u weet de prijs op voorhand.',
    ],
  },
  {
    question: 'Wat als er technisch iets misgaat?',
    answer: [
      'Gaat er iets stuk, dan los ik dat op, en u krijgt binnen één werkdag antwoord. Er is ook minder dat stuk kan: uw website draait zonder WordPress, plug-ins of database, dus er is niets wat u zelf moet bijwerken. Hosting, updates en beveiliging regel ik, zolang u klant bent.',
    ],
  },
  {
    question: 'Wat telt als een kleine aanpassing?',
    answer: [
      'Alles wat verandert aan wat er al staat: teksten, prijzen, openingsuren, foto’s, verlofperiodes. Komt er iets nieuws bij, zoals een pagina of een functie, dan is dat een grotere aanpassing, en die krijgt altijd een prijs vooraf.',
    ],
  },
  {
    question: 'En als ik iets nodig heb dat niet in mijn plan zit?',
    answer: ['Dan bekijken we het samen. U krijgt een prijs voordat we beginnen, nooit een factuur achteraf.'],
  },
  {
    question: 'Kan ik ook een webshop hebben?',
    answer: [
      'Ja, met Vexio Shop: een volwaardige webshop als uitbreiding op Business of Premium. Wij bouwen en onderhouden de winkel op uw website; producten, voorraad, prijzen en bestellingen beheert u zelf in Shopify. U betaalt eenmalig een opstartkost vanaf €500 en daarna vanaf €50 per maand bovenop uw plan, en u kent de prijs vooraf. Het abonnement van Shopify betaalt u rechtstreeks aan Shopify.',
    ],
  },
  {
    question: 'Wie werkt er aan mijn website?',
    answer: [
      'Nicolas: dezelfde persoon die u bij de kennismaking spreekt en die uw berichtjes beantwoordt. Geen wisselende accountmanagers.',
    ],
  },
  {
    question: 'Waarom werken jullie met een maandbedrag?',
    answer: [
      'Omdat u zo niet eerst drie- tot vijfduizend euro moet investeren voor u een goede website heeft. U betaalt één bedrag per maand, en daar zit alles in: het ontwerp, de bouw, de hosting, de beveiliging, de updates en de kleine aanpassingen.',
      'Het is geen afbetaling. Uw website is na de startperiode niet afbetaald. U betaalt verder omdat ik uw website blijf beheren. Gaat er iets stuk, dan los ik dat op. Moet er iets veranderen, dan stuurt u een berichtje. Daar dient dat maandbedrag voor.',
    ],
  },
];

/**
 * Feedback from a demo to Vexio (FeedbackPoll on /voorstel, DemoVisit on every page). One endpoint in vexio-forms for
 * every demo: it reads which demo it is from the Origin (https://<project>.pages.dev), so the page never sends a
 * name, and mails each message to Nicolas. Nothing is stored. The contract is in vexio-forms' README:
 *   soort=antwoord  antwoord=<key below>, toelichting (≤ 200 characters, only with `andere`), pagina, bron
 *   soort=bezoek    bron (flyer, mail …), pagina
 */
export const feedbackEndpoint = 'https://forms.vexio.be/feedback';

/** "Wat houdt u nog tegen?": the reasons a business does not go ahead, in its own words. Keys are what the mail shows. */
export const feedbackReasons = [
  { key: 'te-duur', label: 'Te duur voor mijn zaak' },
  { key: 'liever-eenmalig', label: 'Ik betaal liever één keer dan per maand' },
  { key: 'niet-nodig', label: 'Mijn klanten vinden me ook zonder' },
  { key: 'al-iemand', label: 'Ik heb al iemand voor mijn website' },
  { key: 'later', label: 'Nu niet, misschien later' },
  { key: 'andere', label: 'Andere reden' },
] as const;
