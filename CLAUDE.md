# Vexio-klantsite

Dit is een website die Vexio bouwt en beheert voor een klant (websites als abonnement). Hij is gemaakt uit de
`vexio-starter`. De klant bewerkt zelf niets: hij stuurt een bericht, Vexio past aan en pusht. Zodra de repo aan Cloudflare Pages
gekoppeld is (stap 5 van "Nieuwe klant"), zet elke push naar `main` de site live. Daarvóór is een push alleen een
back-up op GitHub.

Soms is de site (nog) een **demo**: een ongevraagd voorstel voor een zaak die nog geen klant is. Dan staat
`demo: true` in `site.config.ts`; zie "Demo / cold mail" hieronder.

**Lees eerst:** `src/site.config.ts` (alle gegevens van de zaak) en `DESIGN.md` (de huisstijl van deze klant).

## Veiligheid: één klant per repo

Tientallen sites, één beheerder: een fout mag nooit meer dan één klant raken.

- **Deze repo is de enige klant.** Werk alleen in deze map. Neem nooit gegevens, teksten of foto's van een andere
  klant over; code uit een andere klantrepo enkel zonder hun gegevens, en zonder hun naam in commentaar. `npm run qa`
  meldt gegevens van een andere klant (zie "Controle").
- **Gegevens van de zaak** staan alleen in `site.config.ts`. Twijfel over een gegeven (nummer, adres, btw, wie de
  formulieren ontvangt)? Vraag het aan Nicolas, verzin niets.
- **Formulieren:** de site stuurt alleen naar `forms.vexio.be/<formId>`. Wie de berichten krijgt, staat in
  `vexio-forms/src/sites.ts`, nooit in deze repo: geen ontvanger, e-mailadres of ander endpoint in de code van het
  formulier.
- **Nooit zelf deployen of verwijderen:** Cloudflare Pages bouwt bij een push. Geen `wrangler deploy`, geen secrets,
  geen force-push, geen repo of Pages-project verwijderen; `.claude/settings.json` blokkeert ze. Pushen naar `main`
  (= live) enkel als Nicolas het vraagt.
- **Geen secrets lezen:** `.env`-bestanden en tokens blijven dicht; ook geblokkeerd in `.claude/settings.json`.
- **Klaar is klaar na controle:** `npm run build` en `npm run qa` zonder fouten, screenshots bekeken.
- **Fout live?** Zie `docs/rollback.md`.

## Architectuur

| Wat | Waar |
|---|---|
| Gegevens van de zaak (naam, adres, vestigingen, telefoon, WhatsApp, online boeken, openingsuren, nav, CTA, formulier of telefoon, demo) | `src/site.config.ts` — enige bron, overal hergebruikt |
| Kleuren, lettertype, tekstgroottes, radius | `src/styles/theme.css` — enige plek met kleurwaarden |
| Lettertype per klant (Fontshare, Fontsource of Google Fonts, altijd op de eigen server) | `tools/font.mjs` → `npm run font` schrijft `public/fonts/`, `src/styles/fonts.css` en `--font-sans` / `--font-display` in `theme.css`; preload, og-image en icons lezen `fonts.css` (zie "Lettertype") |
| Secties van de homepage | `src/components/sections/` |
| Paginaovergangen: nooit twee pagina's tegelijk in beeld (`fade` zonder sluier als standaard, of `curtain`, `wipe`, `columns`, `scale`, `iris` of `title`, per klant in `src/design.ts`), de nav blijft staan, de volgende pagina wordt vooraf opgehaald | `src/components/PageTransitions.astro` (in de `<head>` van `Base.astro`), `src/scripts/page-leave.ts`, `src/lib/page-motion.ts`, `src/scripts/prefetch-page.ts`, `prefetch` in `astro.config.mjs` (zie "Paginaovergangen") |
| Navigatie | `src/components/Nav.astro` (Basis-nav, of de eigen nav van de klant in Next level); gegevens uit `src/lib/nav.ts`, gsm-menu via `src/scripts/menu.ts` (zie "Navigatie") |
| Knoppen en logo | `src/components/ui/Button.astro` (primair of secundair, licht of donker; de hover volgt `src/design.ts`), `ui/Logo.astro` (inline SVG uit `src/assets/logo/`; zonder bestand de naam) |
| Inspiratie uit Nicolas' Eagle-bibliotheek (per sector, map of tag), en zijn smaak in regels | `npm run inspiratie` → `werk/inspiratie/` (`tools/inspiratie.mjs`); `docs/smaak.md` (zie "Inspiratie") |
| De leidende referentie gemeten: lettertype (of een vrije look-alike), maten, gewicht, letterafstand en hoofdletters per rol, de secties, en een voorstel voor de tokens | `npm run referentie -- <link>` → `werk/referentie/` (`tools/referentie.mjs`, look-alikes in `tools/lib/font-alternatives.mjs`; een link naar een Framer- of Webflow-template of Awwwards volgt hij naar de live site, `tools/lib/resolve-reference.mjs`; zie "Bronnen" en "Wat u overneemt") |
| Moodboard (optioneel): beelden die de toon zetten | `werk/mood/` met `mood.md`; `npm run mood` → `werk/mood/blad.png` (zie "Moodboard") |
| Alle klantsites naast elkaar, met de vingerafdruk van hun hero en hun achtergrond | `npm run compare` → `werk/vergelijk/` (zie "Ontwerp") |
| Huisstijlblad: de gekozen kleuren met hun contrast, de tekst per rol, knoppen, links, iconen en beweging op één pagina, voor de ontwerppoort | `npm run huisstijl` → `werk/huisstijl/` (`tools/huisstijl.mjs`, de pagina in `tools/huisstijl-page.astro`; zie "Huisstijlblad") |
| Welke gems en gedeelde secties de andere klanten al gebruiken | `npm run gems` (`tools/gems.mjs`, `tools/lib/variety.mjs`; zie "Modus" en "Ontwerp") |
| Beweging van knoppen, links en pijlen: één keuze per klant | `src/design.ts`; de stijlen in `src/styles/global.css` (`btn-motion`, `link-motion`, `arrow-motion`); proefblad: `npm run motion` (zie "Beweging van knoppen en links") |
| Pagina's | `src/pages/` (`index`, `privacy`, `404`, en `voorstel` enkel in demomodus); gegenereerd: `robots.txt`, `llms.txt`, `site.webmanifest` |
| Talen van de site, vertaalde gegevens | `src/site.config.ts` → `languages`, `translations` (zie "Meertalig") |
| Vaste woorden van de gedeelde componenten (nav, footer, formulier, 404) in nl, fr, en, de | `src/i18n/ui.ts`; helpers in `src/i18n/index.ts` |
| Paginaskelet, SEO, OG, noindex in demomodus, entrance-animatie (één ritme voor de hele site, zie "Entrances") | `src/layouts/Base.astro` |
| “E-mail” nooit afgebroken na “e-” (op elke pagina, bij de build) | `src/middleware.ts` |
| Een domeinnaam in een kop: blijft heel, en krimpt tot hij past in plaats van van het scherm te lopen (`/voorstel`, en een stap van `Process`) | `src/components/ui/Domain.astro`; de kop krijgt `@container` (in een flexkolom ook `self-stretch`) |
| Structured data (zaak, website, pagina, kruimelpad; `service()` en `faqPage()` voor pagina's) | `src/lib/structured-data.ts`, gevuld uit `site.config.ts`, geschreven door `Base.astro` (zie "SEO en GEO") |
| Inhoud die vaak wijzigt (menukaart, projecten, nieuws) | `src/content/` als content collection (zie hieronder) |
| Mededelingen boven de hero (sluiting, verlof, wachtdienst) | `src/content/mededelingen/*.md`, formaat in `_voorbeeld.md`; op een site in het portaal `src/content/portaal/mededelingen.json` |
| Vexio-portaal: de klant past zelf teksten aan (enkel met `portaal.json`) | `src/lib/portaal.ts` (`veld()`), `src/lib/hours.ts` (openingsuren), `src/components/PortaalBewerk.astro`, `src/content/portaal/`, `PORTAAL.md`; sjablonen in `docs/portaal/`; controle `tools/lib/portaal.mjs` (zie "Vexio-portaal") |
| Prijslijst (voor een prijssectie, structured data en `llms.txt`) | `src/content/prijzen.yaml`, formaat in de commentaar bovenaan; lezen met `getPrices()` uit `src/lib/prices.ts` |
| Demo: label, voorbeeldlabel, voorbeeldsecties, voorstelpagina, “Wat houdt u nog tegen?”, melding bij een bezoek via flyer of mail | `DemoBadge.astro`, `ExampleLabel.astro`, `FeedbackPoll.astro`, `DemoVisit.astro` (QR-code: `npm run qr`), `sections/Practical.astro`, `sections/Faq.astro`, `pages/voorstel.astro` (+ `src/assets/voorstel/`, `ui/VexioLogo.astro`) |
| Vexio's eigen gegevens voor `/voorstel` (plannen, voorwaarden, getuigenis, FAQ) | `src/data/vexio.ts`, overgenomen uit `vexio-website/src/data`; QA waarschuwt bij verschil |
| Herbruikbare secties: voor/na-schuifbalk, stappen op een tijdlijn, uitklapbare FAQ | `sections/BeforeAfter.astro`, `sections/Process.astro`, `sections/FaqAccordion.astro` |
| De letter van knoppen, navlinks en labels (`sentence`, `compact`, `caps`, `mono`) en de vorm van de knoppen (`plain`, `pill`, `pill-icon`, `split`, `ring`): één keuze per klant | `ui` en `shape` in `src/design.ts` (`src/lib/ui-voice.ts`); de stijlen `.ui-button` en `.ui-label` in `src/styles/global.css`; proefblad: `npm run motion` (zie "Knoppen en labels") |
| Iconen: één set per site (Phosphor, inline SVG), elk icoon bij naam, in het gewicht van de klant | `src/components/ui/Icon.astro`, `icons` in `src/design.ts` (`src/lib/icons.ts`); `Button` neemt `icon`; proefblad: `npm run motion` (zie "Iconen") |
| Linkvoorbeeld voor WhatsApp, Facebook, LinkedIn … (1200×630) | `og/og-image.html` → `npm run og` → `public/og-image.png` of `.jpg`; per pagina een eigen foto via `image` op `Base` |
| Favicons (svg, ico, png), touch-icon en app-icons uit het logo, of een letter | `tools/icons.mjs` → `npm run icons` (uit `src/assets/logo/mark.svg`, of `--letter=X`) |
| Nieuwe en gewijzigde pagina's melden bij Bing (en zo ChatGPT search en Copilot) | `tools/indexnow.mjs` → `npm run indexnow`, na een push op de live site |
| Redirects van de oude site | `public/_redirects` |
| Iets fout live: terugdraaien, pagina of formulier offline | `docs/rollback.md` |
| Verbeteringen van de starter naar de klantrepo's (enkel vanuit de starter): wat verouderd is, wat de klant zelf aanpaste, wat ontbreekt | `tools/sync-starter.mjs` → `npm run sync-starter` (overzicht), `-- <klant> --apply` (overnemen, bouwen, committen; nooit pushen) |
| Sjablonen voor klantcommunicatie | `docs/` — kopieën per klant (`mail-*.md`, `vragenlijst-*.md`, `verwerkersovereenkomst-*.md`) staan in `.gitignore` |
| Foto's importeren (metadata weg, verkleinen, hernoemen) | `tools/photos.mjs` → `npm run photos` (zie "Foto's") |
| Foto's kiezen en uitsnijden | `npm run sheet` (contactblad van een map), `npm run crops` (uitsnedes per kader), naar `qa/` |
| Controle van de gebouwde site (axe, fouten, links, botsende of afgesneden tekst, screenshots) | `tools/qa.mjs` → `npm run qa` (botsende tekst: `tools/lib/layout.mjs`); één screenshot: `npm run shot` (zie "Controle") |
| Contrast van tekst op foto's en video (wat axe niet ziet) | `tools/contrast-media.mjs` → `npm run contrast-media` (zie "Controle") |

- **Astro 7, Tailwind v4, statisch.** Geen framework-componenten (React e.d.) tenzij echt nodig; gedrag in kleine
  `<script>`-blokken per component.
- **Clean URLs:** `build.format: 'file'` + `trailingSlash: 'never'` → `/privacy`, nooit `/privacy/`.
- **Tokens, geen hexwaarden in componenten.** Gebruik `bg-canvas`, `bg-surface`, `bg-surface-strong`, `text-ink`,
  `text-ink-muted`, `bg-accent`, `text-on-accent`, `text-error`, `text-success`. Nieuwe kleur nodig? Eerst als
  token in `theme.css`, met de reden in `DESIGN.md`.
- **Spacing:** Tailwind's standaardschaal (`p-4` = 16px). Nooit `--spacing-N` declareren in `@theme`.
- **Breakpoints** zijn die van BYQ (`xs` 479 · `sm` 767 · `md` 991 · `xl` 1920), zodat BYQ-componenten werken.

### Inhoud die vaak wijzigt

Laat de klant nooit wachten op een componentwijziging voor een nieuwe prijs of een nieuw project. Zet zulke inhoud
in `src/content/` met een content collection (`src/content.config.ts`, `glob`- of `file`-loader, schema met `zod`)
en lees ze in de sectie. Een aanpassing is dan één bestand wijzigen. Vaste teksten (kop, subline) mogen gewoon in
de sectie staan.

Voorbeeld dat al in de starter zit: **mededelingen**. Eén `.md`-bestand per melding in `src/content/mededelingen/`
met `van` en `tot`; de tekst is de inhoud. `Notice.astro` toont ze boven de hero (laat `<Notice />` bovenaan staan
als u de hero vervangt). De datum wordt bij de build én in de browser gecontroleerd, zodat een melding op de juiste
dag verschijnt en verdwijnt, ook zonder nieuwe build. Bestanden die met `_` beginnen worden genegeerd. Zonder
meldingen geeft Astro bij de build de waarschuwing “collection … is empty”: die is normaal.

Ook al in de starter: **prijzen**. Eén lijst in `src/content/prijzen.yaml` (naam, prijs, “vanaf”, eenheid,
omschrijving, groep, btw). Staan er prijzen in, dan krijgt de zaak in de structured data `makesOffer` en een
`priceRange` (als `site.priceRange` leeg is; `false` laat hem weg, voor een lijst die heel verschillende dingen
mengt), en `llms.txt` een lijst “Prijzen”. Goederen (`product: true`) staan als `Product` in `makesOffer`, diensten
als `Service`. Een prijssectie op de site leest
dezelfde lijst met `getPrices()` (`src/lib/prices.ts`, in de volgorde van het bestand) en `priceText()` uit
`src/lib/structured-data.ts` (“vanaf €45,50 per uur”). Enkel prijzen die de zaak zelf publiceert of bevestigt.

### Meertalig

Standaard is een site eentalig (`languages: ['nl']`) en merkt u niets van de meertaligheid: geen taalkiezer, geen
hreflang, `lang="nl-BE"`. Een tweede taal:

1. `src/site.config.ts`: `languages: ['nl', 'fr']`. De eerste taal is de hoofdtaal en krijgt geen prefix (`/`,
   `/contact`); de andere staan onder `/fr`, `/fr/contact` (Astro i18n-routing, `prefixDefaultLocale: false`,
   ingesteld in `astro.config.mjs`).
2. Vertaalde gegevens in `translations.fr` in dezelfde file: `description`, `nav`, `cta`, `openingHours` (de
   dagnamen). Wat er niet in staat, blijft dat van de hoofdtaal (naam, adres, telefoon).
3. Per vertaalde pagina een kopie onder `src/pages/fr/` (dus `src/pages/fr/index.astro`, met de imports één map
   dieper: `'../../…'`) met de teksten in die taal. Een pagina leest haar gegevens met
   `siteFor(localeFromPath(Astro.url.pathname))`, zoals `index.astro` al doet.
4. Teksten van secties: geef de sectie een prop of een eigen tekstobject per taal; schrijf ze nooit via een
   vertaalmachine zonder nalezing door de zaak.

Wat dan vanzelf gebeurt: `<html lang>` en `og:locale` per taal, hreflang-links (met `x-default` naar de hoofdtaal)
enkel naar versies die echt bestaan, hreflang in de sitemap, een taalkiezer in de nav en het gsm-menu die naar
dezelfde pagina in de andere taal gaat (of naar de start van die taal als de pagina niet vertaald is), de woorden van
nav, footer, mededelingen, formulier en Turnstile in die taal, en links naar een nog niet vertaalde pagina (zoals
`/privacy`) die naar de hoofdtaal gaan (`pageHref`). Astro vertaalt zelf geen inhoud en zet geen hreflang in de
`<head>`: dat doen `Base.astro` en `src/i18n/`. Een taal die niet in `src/i18n/ui.ts` staat, voegt u daar eerst toe.

### Vexio-portaal

Een klant met het portaal (app.vexio.be, repo `vexio-portaal`) past zelf teksten aan: in gewone taal in een gesprek,
of door in de site op een tekst te klikken. Het portaal zet de wijziging op een branch met een pull request,
Cloudflare Pages bouwt er een preview van, en de klant zet ze live met één klik (de pull request wordt samengevoegd).
Zonder `portaal.json` in de root staat dit allemaal af en bouwt de site zoals altijd.

Wat het portaal mag aanpassen: enkel JSON-bestanden in `src/content/portaal/`, en enkel de waarden die er al in staan
(geen nieuwe velden, geen andere types). Een nieuw veld, een andere sectie of een foto blijft werk voor Vexio.

Zo zet u een site in het portaal:

1. **Inhoud naar JSON.** Zet de teksten die de klant zelf mag aanpassen in `src/content/portaal/<naam>.json` en
   importeer ze in de sectie (`import inhoud from '../../content/portaal/home.json'`). Mededelingen:
   `src/content/portaal/mededelingen.json` (formaat in `Notice.astro`); `Notice.astro` leest dan dat bestand in plaats
   van `src/content/mededelingen/`. Openingsuren: `src/content/portaal/openingsuren.json` (formaat in
   `src/lib/hours.ts`, rijen met `label`, `days` en `slots`); de footer, de structured data en `llms.txt` lezen ze
   dan daaruit in plaats van uit `site.config.ts`, en een fout in de uren (een dag twee keer, 18:00 vóór 09:00)
   stopt de build. Een eigen sectie die uren toont, leest `openingHours(locale)` uit `src/lib/hours.ts`, nooit
   `site.openingHours`.
2. **Labels.** Elke aanpasbare tekst krijgt `{...veld('src/content/portaal/home.json#intro', 'Intro')}` uit
   `src/lib/portaal.ts`: het pad in het bestand (punten, `items.0.tekst` voor een lijst) en een naam die de klant
   begrijpt. Een blok dat de klant enkel in het gesprek kan aanpassen (een item van een lijst, met datums of een
   link): `veld(pad, label, true)`. Label enkel tekst die letterlijk zo in het bestand staat.
3. **`portaal.json`** in de root met de lijst van die bestanden (`docs/portaal/portaal.voorbeeld.json`), en
   **`PORTAAL.md`** met de regels voor Claude (`docs/portaal/PORTAAL.voorbeeld.md`): toon, wat nooit verandert, en per
   bestand wat erin staat.
4. **Frame.** In `public/_headers` vervangt `Content-Security-Policy: frame-ancestors 'self' https://app.vexio.be`
   de regel `X-Frame-Options: DENY`: enkel het portaal mag de site in een frame tonen. Een lokale test van het
   portaal: voeg `http://localhost:8787` toe in die regel en in `PORTAAL_ORIGINS` (een build-variabele).
5. **Controle.** `npm run qa` controleert het (`tools/lib/portaal.mjs`): elk label wijst naar een bestaande tekst,
   elk bestand heeft minstens één label, het script staat in de build en is gelijk aan dat van het portaal, het
   frame mag. Daarna installeert Nicolas de GitHub App "Vexio-portaal" op deze repo en komt de klant in het portaal
   (`vexio-portaal/docs/GITHUB-APP.md`).

Het bewerkscript (`src/components/PortaalBewerk.astro`) staat in elke build met `portaal.json`, ook de live site, en
doet niets buiten een frame van het portaal. De kern ervan komt letterlijk uit `vexio-portaal`
(`worker/preview/bewerk.ts`): pas hem daar aan, niet hier. Voorbeeld van een site in het portaal: `vexio-testsite`.

## Secties bouwen (BYQ)

Elke sectie komt uit de BYQ-componentenbibliotheek (MCP-server `byq`: `search_byq_components`, dan
`get_byq_component`). Neem de **structuur**, nooit de stijl: kleuren, lettertype en radius worden de tokens uit
`theme.css`. Vermeld bovenaan het component uit welke BYQ-component het komt en wat eruit is gehaald. Noem daarin
het lettertype niet bij naam ("the site font"): na `npm run font` klopt het anders niet meer.

Vier vragen per component:
1. Heb ik de tekst al die hierin komt? Zo nee → niet kiezen, tenzij als sectie met meerwaarde met een `todo` in een
   demo, of met wat de vragenlijst oplevert (zie "Secties met meerwaarde").
2. Hoeveel moet ik weghalen? Meer dan twee elementen → verkeerde component.
3. Groeit de hoogte mee met de inhoud, of moet ik inhoud verzinnen?
4. Voegt hij iets toe dat de rest niet heeft (gradiënt, tweede lettertype, carrousel)?

Een icoon uit een BYQ-component wordt zijn Phosphor-equivalent in `ui/Icon.astro` (zie "Iconen"): één set per site.
Standaard weghalen: eyebrows boven koppen, tweede CTA's, decoratieve iconen, gradiënten, sliders/carrousels, tabs
die inhoud verstoppen, Engelse placeholders. Blijft er toch een eyebrow (Next level): enkel tekst, nooit een
streepje, lijntje of bolletje ervoor. Dat herkent een klant meteen als AI-design.

In de modus Next level komen er gems bij: zie hieronder.

## Modus: Basis of Next level

De modus staat bovenaan `DESIGN.md`. **Basis** volgt de ontwerpregels hieronder zoals ze er staan. **Next level** is
een site die eruitziet alsof een topbureau hem maakte: grote, vloeiende typografie, fotografie in de hoofdrol en
beweging die iets vertelt. Daar gelden de ontwerpregels ook, met deze verschillen:

- **Beweging:** BYQ-gems (`search_byq_gems`, dan `get_byq_gem`) zijn toegestaan en gewenst, als elke gem een functie
  heeft: werk tonen, volgorde of voortgang, nadruk, vergelijking. Neem de beweging verbatim over (timings, easing,
  triggers); pas enkel kleur, lettertype en maten aan. Per pagina hoogstens één gepinde scroll-sectie en één
  marquee. Cursor-effecten enkel met een muis: `(hover: hover) and (pointer: fine)`. Lees de code van een gem
  vóór je kiest: `pin:` betekent vastpinnen, ook als de beschrijving het niet zegt (`scroll-path-draw-01`). Geen gems
  die tekst blijvend dimmen of vervagen (`focus-frame-text-01`, `scroll-progress-nav-01`): dat haalt het contrast
  niet. En geen gem die informatie achter wachten zet: wat een bezoeker moet lezen, staat er in één oogopslag. Een
  splitflapbord dat vijf woorden één voor één toont (zes seconden per woord) is traag en herhaalt enkel de tekst.
  **Een gem die al op een andere klantsite staat, kiest u niet opnieuw**: in oktober 2026 stonden `scroll-timeline-01`
  en `curtain-image-reveal-01` elk op vijf sites, en die herkent een bezoeker. Kijk eerst welke beweging de leidende
  referentie zelf heeft, en bouw die na met een gem die nog nergens staat of met eigen code. `npm run gems` toont wat
  al gebruikt is (`npm run gems -- <gem>` voor één gem). Functionele gems die er overal hetzelfde uitzien (een
  fotoviewer, filterknoppen, tabs: `FUNCTIONAL_GEMS` in `tools/lib/variety.mjs`) mogen op elke site.
- **States in Next level:** knoppen, links en pijlen krijgen een rijkere beweging dan "8% donkerder", gekozen per
  klant: zie "Beweging van knoppen en links".
- **Altijd:** onder `prefers-reduced-motion` een statische eindtoestand, en zonder JavaScript staat alle tekst er.
- **Typografie:** een eigen lettertype per klant (zie "Lettertype"), eventueel met een tweede voor koppen;
  vloeiende displaymaten als `clamp()`-tokens in `theme.css`, nadruk met de italic van het koplettertype.
- **Techniek:** GSAP (alle plugins zijn gratis) via de gedeelde module `src/scripts/motion.ts`: GSAP met
  ScrollTrigger, het #anker na het laden, en de hulpjes `reducedMotion()` en `finePointer()` (zonder GSAP:
  `motion-lite.ts`). SplitText importeert de component die hem nodig heeft. Een intro in het eerste scherm speelt
  enkel als `heroIntro()` het zegt (zie "Paginaovergangen"). Elk component vermeldt bovenaan de
  BYQ-component of gem waar het van komt.
- **Valkuilen:** ScrollTrigger gooit bij het laden het `#anker` uit de URL weg: scroll na `load` opnieuw naar het
  doel. SplitText-lijnmaskers knippen de onderkant van g en j af: geef het masker `padding-bottom: 0.2em` en
  `margin-bottom: -0.2em`. Laat een kop nooit met `autoAlpha` verdwijnen: dat zet `visibility: hidden` en haalt hem
  weg voor schermlezers (gebruik `opacity`). Een teller of rol (odometer) beweegt in procent of em, nooit in pixels
  die bij het laden gemeten zijn: na een resize of zoom staat hij anders tussen twee cijfers. Een afbeelding met
  `loading="lazy"` in een container die verborgen is tot hover (clip-path, opacity) laadt pas bij de eerste hover:
  die opent dan leeg. Laad zulke beelden vooraf zodra ze in de buurt komen (IntersectionObserver, dan
  `img.loading = 'eager'`). Dunne lijnen (hamburger, haarlijnen) op hele pixels uit elkaar (8px, niet 7 of 10,5):
  anders tekent het scherm er één dunner. Een gem of animatie die van opzij binnenkomt (een x-offset, verspreide
  tegels) laat de pagina opzij scrollen tot hij gespeeld heeft. Geef de sectie eromheen `overflow-x: clip` (Tailwind
  `overflow-x-clip`). Niet `overflow: hidden`: clip maakt geen scrollcontainer, dus sticky blijft werken en verticaal
  blijft alles zichtbaar.
- **Wat niet verandert:** één primaire actie per pagina, contrast ≥ 4,5:1 (ook hover, actief en tekst op foto's),
  knoppen ≥ 48px, geen pop-ups, cookiebalk, chatwidget, Maps-embed of Google Fonts.

Onderhoud aan een next-level site: laat de gems staan, ze zijn geen overtreding van de regels hieronder.

## Ontwerp

Een Next level-site vertrekt van de zaak, niet van een sjabloon of een vaste vorm. Wat de best gelukte sites gemeen
hebben (Nicolas, oktober 2026: Schilderwerken Blondeel, D&D Vlees, Argendael, Angus Grand Cru, Varkensversnijderij De
Stoop, VG Vastgoed, Belgian Seed Company, DAP Okapi; meer in `docs/smaak.md`):

1. **Een concept uit de wereld van de zaak**, in één zin (de design read), dat in de hele site terugkomt en iets
   doet. De schilder: rasterlijnen door de pagina en vlakken die als een verfstreek over het beeld gaan. De slager:
   haken aan een rail, prijskaartjes, een weegschaal, het OPEN-bord van de stand. Het restaurant: het witte linnen,
   het groen van de banken, het bordeaux van de winkelmuur. Het vleesmerk: het verhaal van embryo tot bord.
2. **Het eigen merk, behouden en sterker uitgespeeld**: hun kleuren, hun eigen letter als ze die echt hebben (een
   huisstijlgids, het woordmerk), hun foto's in de hoofdrol. Wat al goed was op hun huidige site, blijft herkenbaar (zie "Kleur en achtergrond").
3. **Een leidende referentie als vertrekpunt**: de typografie (lettertype, maten, hoofdletters), de opbouw van de
   hero en de secties van een site die Nicolas goed vindt, vertaald naar deze zaak (zie "Inspiratie" en "Wat u
   overneemt"), niet uit een vaste vorm.

Niets is verboden aan de vorm: een label boven de kop, een cursief woord, een foto rechts mogen, als ze uit het
concept volgen. Wat wel geldt, staat in de ontwerpregels hieronder (één primaire actie, contrast, maten) en in
`docs/smaak.md`.

- **Bouwen:** kies de BYQ-componenten naar de compositie van de leidende referentie en naar het concept (zoek op wat
  ze doen: “split hero with large image”, “numbered rows with hairlines”, “full-bleed gallery”), en bouw een sectie
  zelf als BYQ niets heeft dat past. Kleur, lettertype, nav, hovers, iconen en paginaovergang passen bij het concept.
- **De gedeelde secties van de starter** (werkwijze `Process`, de FAQ, het contactblok, `Practical`) staan op bijna
  elke site in dezelfde vorm. In Next level krijgen ze de vorm van een gelijkaardige sectie uit de leidende referentie,
  of een andere BYQ-component; neem de gegevens en het gedrag mee (`site.config.ts`, het formulier, `faqPage()`), niet
  de vorm. Pas het bestand aan en vervang de BYQ-id in de kop. In Basis mogen ze blijven zoals ze zijn.
- **Controle:** `npm run compare` zet alle klantsites naast elkaar, met de vingerafdruk van hun hero en hun
  achtergrond. Draai het voor de oplevering: leest de nieuwe site als een van de andere, pas dan de compositie aan.
- **Waarom geen richtingen meer:** in oktober 2026 kreeg elke site een van acht vaste richtingen. Ze werden recepten,
  de inspiratie uit Eagle bleef afwerking op een skelet dat al vastlag, en de sites werden er vlakker van. Een
  `**Richting:**` in een oudere `DESIGN.md` mag blijven staan; niets leest het nog.

### Secties met meerwaarde

Een nieuwe site is meer dan de huidige site in een nieuw jasje. Voeg secties toe die een bezoeker helpen kiezen of
handelen, ook als de huidige site ze niet heeft. Vertrek van de vragen die een bezoeker van deze zaak stelt, niet van
wat er toevallig al op hun site stond.

| Vraag van de bezoeker | Sectie | Wat de starter al heeft |
|---|---|---|
| Zijn ze nu open, wanneer kan ik langskomen? | “Vandaag open tot …”, de week met vandaag gemarkeerd, sluitingsdagen | `openingHours(locale)` uit `src/lib/hours.ts` (uit `site.config.ts` of het portaal), mededelingen |
| Wat kost het? | prijzen of “vanaf” per dienst | `src/content/prijzen.yaml`, `getPrices()` |
| Hoe verloopt het, van aanvraag tot oplevering? | werkwijze in stappen | `sections/Process.astro` |
| Werken ze bij mij? | werkgebied: de gemeenten | `areaServed` |
| Wat als het dringend is? | wachtdienst, dringend bellen, WhatsApp | `phone`, `whatsapp` |
| Hoe kom ik er, kan ik parkeren? | bereikbaarheid: adres, routelink, parking, toegankelijkheid | `Practical.astro`, `locations` |
| Is het goed? | resultaat in beeld, voor en na | `BeforeAfter.astro`, eigen foto's |
| Wat zeggen anderen? | recensies met bron en datum (de Google-score) | — |
| Kan ik hen vertrouwen? | wie ze zijn, het team, erkenningen, garantie, sinds wanneer | `foundingDate` |
| Ik heb nog een vraag | veelgestelde vragen met korte, volledige antwoorden | `FaqAccordion.astro`, `faqPage()` |
| Kan ik meteen boeken? | online afspraak, offerte in stappen | `booking`, het formulier |

- **De inhoud komt uit wat vaststaat:** `site.config.ts`, hun huidige site, hun Google-profiel en sociale media, de
  KBO, erkenningen die publiek staan. Noteer de bron (een Google-score met de datum van de peiling).
- **Wat de zaak nog moet vertellen,** staat in een demo als voorbeeldsectie met het `todo`-patroon en `ExampleLabel`
  (zoals `Practical` en `Faq`), achter `{site.demo && …}`. Bij een klant komt het in de vragenlijst of vraagt u het
  aan Nicolas. Nooit verzinnen: geen prijzen, termijnen, garanties of recensies die de zaak niet zelf gaf.
- **Elke sectie beantwoordt een vraag.** Geen opvulling: liever twee sterke secties dan vijf halve. Kies wat bij de
  sector past (een takeldienst: dringend en werkgebied; een restaurant: uren, menu en bereikbaarheid; een aannemer:
  werkwijze, voor en na, werkgebied).
- **In de vorm van de site:** een toegevoegde sectie krijgt de opbouw van een vergelijkbare sectie in de leidende
  referentie, of een BYQ-component die daarbij past, en volgt het ritme van de pagina (zie "Entrances").
- **Vastleggen** in `DESIGN.md` onder “Pagina-opbouw”: welke secties nieuw zijn, welke vraag ze beantwoorden en waar
  de inhoud vandaan komt. In een demo noemt `/voorstel` ze bij wat de nieuwe site doet.

### Huisstijlblad

`npm run huisstijl` toont de huisstijl van deze klant op één pagina, zoals hij gekozen is: elke kleur uit `theme.css`
met haar waarde en waarvoor ze dient, het contrast van elke combinatie tekst op achtergrond (gemeten in de browser,
onder 4,5:1 gemarkeerd), de lettertypes en elke tekstmaat met een voorbeeldzin, de knoppen in hun stem, vorm en
hover, de nav, links en pijlen, de iconen, de hoeken, en de paginaovergang en het eerste scherm. Bovenaan de design
read uit `DESIGN.md`. Het zet de pagina voor één build in `src/pages` en haalt ze weer weg (de echte `dist/` en de
site blijven zoals ze zijn), bewaart `werk/huisstijl/huisstijl-desktop.png` en `huisstijl-mobiel.png`, en opent de
pagina om over de knoppen te bewegen (`--no-serve` enkel de beelden).

- **Wanneer:** zodra kleuren, lettertype en knoppen gekozen zijn, vóór het bouwen van de secties: bij de ontwerppoort
  krijgt Nicolas (of de klant) het blad naast de artboards. Opnieuw na een wijziging aan de huisstijl.
- **Verschil met het proefblad** (`npm run motion`): dat toont alle opties om uit te kiezen, dit blad de keuze.
- **Twee stijlen bij de poort** (`vexio-ontwerp`): `--variant=a` en `--variant=b` bewaren het blad van elke stijl
  apart (`huisstijl-a-desktop.png` …), zodat Nicolas ze naast elkaar ziet.

### Kleur en achtergrond

De kleuren vertrekken van de zaak, niet van de starter of van een smaak die “premium” moet ogen.

- **Bij de analyse van de oude site** noteert u in `DESIGN.md` hun kleuren zoals ze er staan: de achtergrond, de
  vlakken, de tekst, het accent (lees ze in de browser met `getComputedStyle`), en wat uit hun huisstijl komt: logo,
  gevel, voertuigen, drukwerk, werkkleding.
- **Kijk ook naar hun foto's.** De ruimte, de producten en het werk tonen vaak een ander palet dan de oude site: bij
  Argendael was de site donkerbruin, maar de foto's toonden wit linnen, donkergroene banken en een bordeauxrode
  winkelmuur. Noteer wat de foto's tonen naast wat de site toont. Waar ze verschillen, volgt het palet de foto's (de
  zaak zoals ze is), het logo en de huisstijl, en niet de oude site. Dan past het palet vanzelf bij het beeld dat de
  hoofdrol speelt.
- **Het palet** behoudt wat herkenbaar is van de zaak en verbetert contrast en samenhang. Een nieuwe kleur komt er
  met een reden in `DESIGN.md`.
- **Banden die van kleur wisselen** komen uit hetzelfde palet en betekenen iets:
  - De basis is licht: canvas, met surface (een tint ernaast) als tussenstap.
  - De donkere merkkleur (een token als `pine`, met `canvas` als tekst erop) staat op hoogstens twee banden per
    pagina: wat de zaak uniek maakt (bij Argendael de eigen kweek) en de slot-CTA.
  - Het accent blijft voor de primaire knop, nooit als band.
  - Zo leest de wissel als dezelfde zaak in een ander licht, niet als een nieuwe sectie in een nieuw thema.
  - Leg in `DESIGN.md` per band vast welke kleur hij heeft en waarom.
- **Wit is normaal**, en vaak juist: zuiver wit, of een neutrale tint net ernaast (`#FAFAFA`, `#FCFCFC`) die iets
  zachter leest. Crème, beige, warm grijs of een donkere achtergrond enkel met een reden uit de zaak (“hun gevel en
  drukwerk zijn crème”) of uit het concept (een site die vooral beeld toont, op donker). Niet: crème omdat het chic oogt. Dat is wat
  AI-ontwerp standaard doet, en in oktober 2026 had 16 van de 21 sites het. De skill `design-taste-frontend`
  verbiedt zuiver wit (`#FFFFFF`); die regel geldt hier niet.
- De starter begint met bijna-wit (`#FAFAFA`), lichtgrijs en ink: een neutraal vertrekpunt om te vervangen, geen
  keuze.
- `npm run compare` telt de achtergronden van alle klantsites.

### Moodboard (optioneel)

Een moodboard helpt het concept concreet maken, maar is nooit nodig: de referenties uit Eagle zijn genoeg.

- **Wat:** drie tot vijf beelden in `werk/mood/` (niet in git). Screenshots van sites die Nicolas mooi vindt voor deze
  klant (`npm run mood -- https://… https://…` maakt ze), en vooral beelden uit de eigen wereld van de zaak: gevel,
  verpakking, interieur, werkkleding, uithangbord. Die zijn het meest onderscheidend, omdat ze van hen zijn.
- **Notities:** in `werk/mood/mood.md` per beeld één regel met wat je eruit neemt, en wat niet (“het raster en de
  witruimte, niet de kleuren”). `npm run mood` zet alles op één blad, `werk/mood/blad.png`, met de notities eronder.
- **Gebruik:** bekijk het blad vóór de huisstijl, en schrijf in `DESIGN.md` onder “Moodboard” wat je per beeld
  overneemt en hoe het past bij het concept. Neem een idee over (een raster, een verhouding, een kleurgebruik, een
  detail), nooit een ontwerp: geen logo's, teksten, foto's of herkenbare vormgeving van een andere site. De leidende
  referentie gaat verder: daarvan neemt u de typografie en de opbouw over (zie "Wat u overneemt").

### Inspiratie

Claude ontwerpt beter naar voorbeelden die Nicolas goed vindt dan naar zijn eigen gemiddelde. Twee bronnen:

- **Eagle** (de inspiratiebibliotheek op Nicolas' Mac): `npm run inspiratie` leest ze, enkel lezend, via Eagle zelf
  (open) of rechtstreeks uit de bibliotheekmap (`--library=<pad>`). Zonder keuze toont het de mappen en tags met hun
  aantal. `--zaak=slager` zoekt de zaak op in de tabel hieronder en neemt die map; zijn er te weinig sites, dan de
  bovenliggende map, en dan mappen met rijke afwerking (`Site types/Agency`, `Portfolio & Personal`), en het zegt
  hoeveel uit elke map kwam. `--map=Restaurants`, `--map="Industries/Food & Retail"`, `--tag=…` of `--zoek=…` kiest
  zelf. De keuze komt op `werk/inspiratie/blad.png`: per site het
  eerste scherm en de hele pagina als strook (het ritme van de banden), met de naam, het adres, de map en Nicolas'
  notitie uit Eagle, genummerd. Standaard negen sites, gemengd, één pagina per site (op Dribbble, Behance en zo telt
  elk shot apart); `--aantal=12`, `--nieuwste`. Sites met sterren in Eagle komen eerst, `--sterren=4` toont enkel
  Nicolas' favorieten. Een video (mp4, mov, webm: een opgenomen overgang of hover) toont drie momenten (ffmpeg);
  `--video` kiest enkel video's.
  Screenshots van Vexio's eigen klantsites en van vexio.be laat het weg: een nieuwe site mag niet op de vorige steunen.
- **`docs/smaak.md`**: wat Nicolas goed en slecht vond, met het voorbeeld en de datum. Lees het vóór het ontwerp en
  kijk de site er bij de oplevering tegen na. Na elke feedbackronde komt er een regel bij.

**Bronnen.** Wat telt: is het een echte site (dan meet `npm run referentie` lettertype, maten en secties) of een
beeld (dan levert het enkel een detail)?

| Bron | Wat het is | Bruikbaar als |
|---|---|---|
| Framer-templates (framer.com/templates), Webflow-templates (webflow.com/templates) | volledige sites, live op `*.framer.website` of `*.webflow.io`, vaak per sector | leidende referentie: de beste bron |
| Awwwards, Godly, Land-book, SiteInspire, One Page Love, Lapa Ninja | een pagina over een echte site, met een link ernaar | leidend als de opbouw past bij een lokale zaak; anders beweging en details |
| Dribbble, Behance, Pinterest | beelden en concepten, geen site | enkel een detail (een knop, een kaart, een prijslijst) |

- `npm run referentie` en `npm run mood` nemen de link zoals Nicolas hem plakt. Een template- of showcasepagina
  volgen ze zelf naar de live site (`tools/lib/resolve-reference.mjs`); een shot bewaart `npm run mood` als beeld, en
  `npm run referentie` slaat het over met een melding. Vindt de tool de live site niet, dan vraagt hij de link ervan.
- **Een eigen demo die geen klant werd en offline staat** (zoals VG Vastgoed) mag opnieuw dienen, als Nicolas dat
  beslist. Vexio's eigen sites laat `npm run inspiratie` anders altijd weg (en de map `Vexio work`), zodat een nieuwe
  site niet op een vorige steunt; een demo die nergens live staat, maakt geen twee live sites die op elkaar lijken.
  - **Screenshot voor Eagle:** `npm run referentie -- github:<repo>` (bijvoorbeeld `github:vg-vastgoed`) haalt de
    repo op in `werk/referentie/repos/`, bouwt hem lokaal, meet hem zoals een live site en bewaart
    `<repo>-volledig.jpg`: de hele pagina op 1440 px, zonder demolabel. Sleep die in Eagle, in de map van de sector,
    met de tag `herbruikbaar` en als URL `https://github.com/nicolasxdesign-app/<repo>`.
  - **Daarna** toont `npm run inspiratie` hem, gemarkeerd als "Vexio-demo, herbruikbaar", en `--mood` geeft de
    opdracht `npm run referentie -- github:<repo>` om hem te meten. In de prompt: `leidend: github:<repo> "…"`.
  - **Enkel het ontwerp:** typografie, opbouw en secties, zoals bij elke referentie; nooit de teksten, foto's, logo of
    gegevens van die zaak. Een repo die nog in `~/Documents/Vexio/klanten/` staat, weigert de tool.
  - Is het ontwerp één keer hergebruikt, kies het dan niet opnieuw zonder dat Nicolas het vraagt (de leidende
    referentie staat onder "Inspiratie" in de `DESIGN.md` van die klant).
- In Eagle: bewaar een site met de link van de live site (het voorbeeld, niet de winkelpagina), in de map van de
  sector, en een detail met een tag per onderdeel (Hero, Nav, Footer, Knoppen, Prijslijst). Een ster en een korte
  notitie bij wat Nicolas echt goed vindt, zetten het bovenaan het blad.

**Welke Eagle-map bij welke zaak** (de tabel staat in `tools/lib/eagle-sectors.mjs`; een woord dat ontbreekt, voegt
u daar toe):

| Zaak | Eagle-map |
|---|---|
| hotel, B&B, gastenkamers | `Industries/Hospitality/Hotels & B&B` |
| restaurant, brasserie | `Industries/Hospitality/Restaurants` |
| café, eetcafé, bar, koffiebar, brouwerij | `Industries/Hospitality/Cafés & Bars` |
| frituur, takeaway, foodtruck, burger, pizzeria | `Industries/Hospitality/Takeaway & Street food` |
| traiteur, catering, feestzaal | `Industries/Hospitality/Catering & Events` |
| slager, versnijderij, bakker, chocolatier | `Industries/Food & Retail/Butchers & Bakers` |
| winkel, juwelier, woonwinkel, bloemist | `Industries/Food & Retail/Shops` |
| hoevewinkel, kweker, fruit- of zaadhandel, streekproducten | `Industries/Food & Retail/Markets & Farms` |
| aannemer, bouwbedrijf, renovatie, dakwerker | `Industries/Trades & Construction/Builders` |
| loodgieter, elektricien, schrijnwerker, schilder, slotenmaker | `Industries/Trades & Construction/Craftsmen` |
| hovenier, tuinaanleg | `Industries/Trades & Construction/Gardens` |
| garage, takeldienst, banden, autohandel | `Industries/Automotive` |
| apotheek | `Industries/Health & Care/Pharmacy` |
| kinesist, tandarts, huisarts, kliniek | `Industries/Health & Care/Physio & Clinics` |
| dierenarts | `Industries/Health & Care/Vets` |
| adviesbureau, coach, HR | `Industries/Professional Services/Consultancy & Coaching` |
| advocaat, notaris | `Industries/Professional Services/Legal & Notary` |
| boekhouder, fiduciaire, verzekeringen | `Industries/Professional Services/Accounting & Finance` |
| marketingbureau, rekrutering | `Industries/Professional Services/Marketing & Recruitment` |
| vastgoed, makelaar, interieur | `Industries/Real Estate & Interior` |
| architect, studiebureau, projectontwikkelaar, ontwikkelaar, bouwpromotor, woonproject | `Industries/Architecture` |
| fotograaf, videograaf | `Industries/Photography & Video` |
| sportclub, sportcentrum, fitness, evenement | `Industries/Sport & Leisure` |
| reisbureau, camping, toerisme | `Industries/Travel & Nature` |
| zonnepanelen, warmtepomp, IT, software- en webontwikkelaar | `Industries/Energy & Tech` |

De mappen `Vexio work` en `Resources` toont de tool nooit. Staat de Eagle-bibliotheek op Google Drive als “enkel
online”, dan haalt Drive een beeld pas op bij het eerste blad (soms een minuut); “offline beschikbaar” maken scheelt.

**Werkwijze bij een nieuwe site** (de skill `vexio-nieuwe-site` doet het vanzelf), vóór de huisstijl:
1. `docs/smaak.md` lezen. Een blad maken voor de zaak: `npm run inspiratie -- --zaak=slager` (met `--tag=…` als
   Eagle tags heeft die passen).
   **Gaf Nicolas zelf een referentie mee** (een link, of een nummer van het blad dat al in `werk/inspiratie/` staat), dan is die altijd de leidende: u kiest dan
   geen andere uit het blad. Zijn notitie erbij (“de grote koppen en de witruimte”, “hoe de diensten in rijen staan”)
   zegt wat het zwaarst weegt; de typografie en de opbouw neemt u altijd over (zie "Wat u overneemt"). Noemt hij er meer, dan is de eerste de leidende
   en de andere elk voor het ene detail dat hij erbij zegt (“de knoppen van deze”). Het blad dient dan enkel om
   details te vinden. Een nummer slaat op het laatste blad (`werk/inspiratie/keuze.json`): neem het met `--mood`
   vóór u een nieuw blad maakt, want een nieuw blad nummert opnieuw.
2. Drie referenties kiezen, de **leidende eerst**: `npm run inspiratie -- --mood=4,2,7`, en de leidende meten:
   `npm run referentie -- <link>` (`--mood` toont de opdracht met de adressen uit Eagle; zie "Wat u overneemt"). De leidende is de site
   waarvan de compositie het best past bij wat deze zaak moet vertellen, niet de mooiste, en die nog geen leidende
   referentie van een andere klant was (zie “Inspiratie” in hun `DESIGN.md`): anders lijken de sites binnen een paar
   maanden op elkaar, op Nicolas' favoriet. Ze gaat met haar hele pagina
   naar `werk/mood/`; schrijf in `mood.md` per beeld wat u overneemt, en draai `npm run mood` voor het blad.
3. Dan het concept in één zin, uit de wereld van de zaak (zie "Ontwerp").
4. Na de eerste build: `npm run inspiratie -- --naast` zet de homepage (uit `dist/`) naast de referenties, de leidende
   eerst, op `werk/inspiratie/naast.png`. Schrijf in `DESIGN.md` onder “Vergelijking”:
   - de **compositie en typografie** naast de leidende referentie: de opbouw van de hero, de volgorde en het ritme
     van de secties, en het lettertype, de maten en de hoofdletters naast `werk/referentie/<site>.md`;
   - de vijf grootste verschillen in **afwerking** (typografie, witruimte, beeldgebruik, details, beweging);
   - en **minstens drie aanpassingen** die u daarna echt deed. “Bewust zo gelaten” mag, met de reden, maar telt niet
     mee.
5. Voor de oplevering: de site nakijken tegen `docs/smaak.md`. In het eindbericht: het blad, de gekozen nummers en
   waarom de leidende. Kiest Nicolas een andere leidende, dan bouwt u de hero en het ritme opnieuw naar die.

**Wat u overneemt.** De leidende referentie is het vertrekpunt van de site, of Nicolas ze meegaf of u ze koos:
- **De typografie.** Hetzelfde lettertype, of als dat niet vrij te installeren is (een betaalde letter van een
  bureausite) de vrije letter die er het dichtst bij ligt. Per rol (h1, sectiekop, h3, lopende tekst, navlinks,
  knoppen, labels) de maat op laptop en gsm, het gewicht, de letterafstand, de regelafstand en de hoofdletters.
  `npm run referentie -- <link>` meet ze met `getComputedStyle` en schrijft `werk/referentie/<site>.md`: de
  lettertypes met hun bron of look-alikes, de maten per rol, een voorstel voor `theme.css` (vloeiende `clamp()`-maten
  tussen gsm en laptop) en voor `ui` en `shape` in `src/design.ts`. Neem die over, en kijk de hero en een sectiekop
  na het bouwen naast de referentie na. Een vrije look-alike: vergelijk de kandidaten met
  `npm run font -- --specimen` naast een screenshot van de referentie.
- **De opbouw**: de hero (beeld en tekst, verhouding, waar de actie staat), en grotendeels de secties in hun volgorde
  en ritme, met hun raster en witruimte, vertaald naar de inhoud van de zaak. Een sectie waarvoor de zaak geen
  inhoud heeft, valt weg of wordt in een demo een voorbeeldsectie met `todo`; inhoud verzinnen mag niet. De lijst
  met secties staat in het rapport. Secties die de bezoeker helpen en die de referentie niet heeft, komen erbij (zie
  "Secties met meerwaarde").
- **Extra referenties.** Gaf Nicolas er meer mee zonder detail erbij, dan mag u secties uit elk kiezen, met de
  leidende als basis (meet ze mee: `npm run referentie -- <leidend> <extra> …`). Met een detail erbij (“de knoppen
  van deze”) enkel dat detail. Zelf gekozen extra referenties geven elk één detail.
- **Wat de zaak heeft, wint**: een eigen huisstijlletter (een huisstijlgids, het woordmerk) blijft voor de koppen, met
  de maten en hoofdletters van de referentie. Leg het vast in `DESIGN.md`.
- **Wat blijft gelden:** contrast ≥ 4,5:1, knoppen ≥ 48px hoog, één primaire actie, en de ondergrenzen van de tekst:
  lopende tekst ≥ 14px (16px als de referentie niets kleiners doet), knoptekst en labels in gewone kast ≥ 14px, in
  hoofdletters ≥ 12px (zie "Knoppen en labels"). Wat de referentie daarboven doet, neemt u gewoon over, ook een
  kleine knop in hoofdletters. Een maat onder die grenzen wordt de
  dichtstbijzijnde die mag; het rapport zegt waar.
- **Nooit** hun teksten, foto's, logo, illustraties of kleuren, en geen herkenbare eigen vorm (een typisch beeldmerk,
  een opvallende animatie die van hen is). De inhoud, de kleuren en het beeld zijn van de zaak.
 Schrijf in `DESIGN.md` onder “Inspiratie”
welke sites u bekeek, welke de leidende is en wat u van elk nam. Eagle wordt rijker naarmate Nicolas mappen per sector en per sectie (Hero,
Navbar, Footer …) vult, en een korte notitie bij een site zet (“de witruimte”, “het doek”).

## Navigatie

De navigatie is het eerste wat een bezoeker ziet en op elke pagina terugkomt: als ze bij elke klant dezelfde is, zien
alle sites eruit als één sjabloon. Daarom:

- **Basis:** de nav van de starter (`Nav.astro`, een zwevende balk uit BYQ `hollow-navigation-bar-1`) mag blijven.
- **Next level:** kies de nav per klant uit BYQ, zoals de hero: `search_byq_components` met “navigation”, “navbar”,
  “header”, “menu”, plus wat bij de zaak past (“restaurant navigation”, “fullscreen menu”). Maak een shortlist van
  drie, kies er één die geen vorige klant heeft (zie hieronder), en vervang daarmee `Nav.astro`. Leg in `DESIGN.md`
  onder “Navigatie” vast welke en waarom.

**Waarin een nav kan verschillen:** volle breedte of zwevend; doorzichtig over de hero en vol bij het scrollen; logo
links of in het midden met de links verdeeld; menu dat openschuift, als volledig scherm (met contactgegevens
erbij) of als lade van opzij; verbergen bij naar beneden scrollen en terugkomen bij omhoog; een rij met telefoon en
uren erboven; op gsm een balk onderaan. Kies wat bij de zaak past: een restaurant met sfeerfoto's vraagt iets anders
dan een loodgieter die vooral gebeld wil worden.

**Wat elke nav doet, hoe hij er ook uitziet:**
- de gegevens komen uit `navModel(Astro.url)` (`src/lib/nav.ts`): links met de huidige pagina, CTA (met
  `shortLabel` voor een krappe balk), naam of logo, taalkiezer. Nooit eigen lijsten in de component;
- `aria-current="page"` op de huidige pagina, zichtbaar anders dan de andere links;
- één CTA in de accentkleur. Op desktop staat hij in de balk; op gsm en tablet (onder 991 px, waar de hamburger
  staat) staan in de balk enkel het logo en de hamburger, en staat de CTA in het menu, over de volle breedte onder de
  links (`docs/smaak.md`, 21/10/2026). De primaire actie staat dan ook in het eerste scherm van elke pagina;
- het gsm-menu gebruikt `src/scripts/menu.ts`: een knop met `aria-controls` en `aria-expanded` (QA test dat hij
  het menu opent, en dat Escape en een link het weer sluiten), het menu `inert` zolang het dicht is, Escape en een
  tik ernaast sluiten het. De opbouw staat bovenaan `menu.ts`;
- het menu opent én sluit vloeiend: sluiten korter dan openen (ongeveer 300 tegen 500 ms), de links eerst en samen,
  zonder de vertraging per link van het openen (in Tailwind: de klassen zonder `group-data-open:` zijn het sluiten,
  zie de Basis-nav). Tijdens het sluiten heeft de root `data-closing`, voor een nav die anders sluit dan hij opent.
  `menu.ts` wacht tot de overgangen klaar zijn voor de pagina weer scrolt. Een link naar een andere pagina gaat
  meteen weg, met het menu nog open: het menu verdwijnt en de nieuwe pagina komt binnen. Niet eerst sluiten: dan
  komt de oude pagina nog even in beeld (Argendael, oktober 2026: 0,46 s van tik tot nieuwe pagina, zo 0,15 s). Een
  nav met een eigen menuscript doet hetzelfde: `html.nav-leaving` en dan `leaveTo()` (zie "Paginaovergangen");
- raakvlakken ≥ 44×44px, focusring op alles, tekst ≥ 4,5:1, ook boven een foto en in elke scrolltoestand;
- beweging uit onder `prefers-reduced-motion`; zonder JavaScript blijven logo, CTA en desktoplinks bruikbaar;
- de taalkiezer op een meertalige site, op desktop en in het gsm-menu;
- geen botsing met het demolabel (zwevend onderaan, `z-30`, ongeveer 56px hoog): een nav onderaan op gsm komt in
  demomodus net boven dat label te staan, niet erachter.

**Herkomst en afwisseling:** zet de BYQ-id in de kop van `Nav.astro`, tussen haakjes of direct na “BYQ”
(`// Structure adapted from BYQ "Fixed Navbar" (cultureexchange-navigation-1)`). `npm run qa` leest die en
waarschuwt bij een Next level-site met de Basis-nav, of als een andere klant in `~/Documents/Vexio/klanten/`
dezelfde nav heeft. Welke navs al gebruikt zijn: `grep -m1 -o "BYQ.*" ~/Documents/Vexio/klanten/*/src/components/Nav.astro`.

## Entrances

Hoe de inhoud binnenkomt, moet op elke pagina hetzelfde zijn. Een sectie waar de kop binnenschuift en de kaarten er
gewoon staan, of een privacypagina zonder beweging terwijl elke andere hero beweegt, leest als onaf. Eén regel voor
de hele site:

- **Elke paginahero heeft dezelfde entrance**, ook die van `/contact`, de privacy policy en 404. In Basis is dat
  `data-entrance` op het blok met de kop (`index.astro`, `Legal.astro`, `404.astro`). In Next level kiest u één intro
  voor de hero (een woordmasker, een rise …) en gebruikt u die op elke pagina, niet een eigen intro per pagina.
- **Elke sectie eronder heeft hetzelfde ritme:** de kop met zijn tekst (en een foto ernaast) als één blok met
  `data-entrance`, de inhoud (kaarten, een galerij, een carrousel, stappen, een formulier, de vragen, een rij links)
  als tweede blok met `data-entrance` en `style="--entrance-delay: 100ms"`. Kaarten in een rij krijgen allemaal 100 ms,
  geen oplopende vertraging per kaart. Een kaart die kop en inhoud samen draagt (de donkere contactkaart) is één blok.
- **De intro van de hero is voor de `h1`.** Een sectiekop krijgt geen woordmasker of eigen intro: dan valt hij op als
  de enige.
- **Gems** doen hun eigen beweging. Wat een gem zelf binnenbrengt, krijgt geen `data-entrance` erbovenop; wat de gem
  niet beweegt (de tekst ernaast, de rij eronder), wel. Moet iets bewust stil staan, zet dan `data-no-entrance` erop.
- **De footer** heeft geen entrance, op geen enkele pagina.
- Onder `prefers-reduced-motion` staat alles meteen op zijn plaats (`global.css`); na een paginaovergang speelt de
  entrance als de pagina binnenkomt (zie "Paginaovergangen").

`npm run qa` waarschuwt bij een sectie waarvan de kop binnenkomt maar de foto's, kaarten, lijst of het formulier niet
(gemeten meteen na het laden, vóór het scrollen), en bij een paginahero zonder entrance terwijl de andere pagina's er
één hebben, behalve bij `hero: 'still'`, waar het eerste scherm bewust stilstaat (`tools/lib/entrance.mjs`).

## Paginaovergangen

Een klik naar een andere pagina laadt de pagina echt opnieuw, maar zo dat het voelt als één beweging: **eerst weg,
dan binnen**, nooit beide tegelijk. Bij de klik gaat de oude pagina meteen weg (`src/scripts/page-leave.ts`), terwijl
de volgende al geladen wordt; dan navigeert de browser en komt de nieuwe pagina binnen met een cross-document view
transition. Zo kijkt de bezoeker nooit naar een bevroren oude pagina. Uitzondering: `fade` heeft geen sluier. Daar
gaat de browser meteen, en omdat de volgende pagina al opgehaald is, staat ze er na ongeveer 0,1 s; een sluier
vooraf maakte elke klik 0,15 tot 0,2 s trager (gemeten op een klantsite, oktober 2026: 0,41 tot 0,51 s van klik tot leesbare kop
in plaats van 0,55 tot 0,59 s). De nav blijft staan, de entrances en de
hero-intro van de nieuwe pagina spelen. Alles zit in `src/components/PageTransitions.astro`, dat `Base.astro` in de
`<head>` zet.

**Eén keuze per klant**, in `src/design.ts` (`interaction.page`), zoals de knoppen:

| `page` | Weg | Binnen | Past bij |
|---|---|---|---|
| `fade` | geen sluier: de pagina blijft staan tot de volgende klaar is (vooraf opgehaald, meestal 0,1 s), dan vervaagt ze in 0,1 s | de nieuwe vervaagt in en schuift 8 px omhoog | Basis, en elke rustige site |
| `curtain` | een doek in ink (of `--page-curtain` in `theme.css`) schuift van onder over het hele scherm | het doek trekt weg naar boven | een site met karakter en veel beeld |
| `wipe` | de pagina wordt donkerder | de nieuwe schuift van onder over de oude, onder de nav | een site die leest als een verhaal of een tijdschrift |
| `columns` | het doek komt in vijf stroken, kort na elkaar | de stroken trekken zo ook weg naar boven | een strakke site met een duidelijk raster |
| `scale` | de pagina vervaagt half en krimpt tot 96 % | de nieuwe komt rustig op ware grootte binnen | verfijnd en ingetogen (juwelier, interieur) |
| `iris` | de pagina wordt iets donkerder | de nieuwe opent als een cirkel vanaf waar de bezoeker klikte | vriendelijk, speels, ambachtelijk |
| `title` | het doek schuift omhoog | de naam van de nieuwe pagina (de title vóór “ · ”) staat even in het midden, dan trekt het doek op | weinig pagina's en veel sfeer |
| `none` | geen overgang: de browser laadt zoals vroeger | de hero-intro speelt bij elke pagina | zelden: een site waar de intro het visitekaartje is |

Probeer ze op het proefblad (`npm run motion`, onderaan “Tussen pagina's”). Leg de keuze vast in `DESIGN.md`.
Rustig is beter waar bezoekers snel iets zoeken (takeldienst, apotheek): daar `fade`. `title` is de
traagste (ongeveer 1,5 s van klik tot pagina): enkel voor een site met weinig pagina's en veel sfeer.

**Eén binnenkomst per pagina** (`interaction.hero` in `src/design.ts`). Een overgang én een entrance in het eerste
scherm na elkaar duurt te lang: bij Takeldienst 1,8 s van klik tot leesbare kop, met één binnenkomst 0,6 s. Daarom:

| `hero` | Rechtstreeks binnen (Google, mail) | Via een klik op de site | Lager op de pagina |
|---|---|---|---|
| `still` (standaard, Basis) | het eerste scherm staat er meteen | het eerste scherm staat er meteen: de overgang is de binnenkomst | entrance bij het scrollen |
| `intro` | het eerste scherm speelt zijn entrance of hero-intro | staat meteen stil | entrance bij het scrollen |

- **Het eerste scherm** is wat bij het laden in beeld staat, op elke pagina en elke schermgrootte. Een
  `data-entrance` daarin speelt bij `still` niet; lager wordt hij pas verborgen als hij buiten beeld is, zodat er
  niets knippert. Dat doet `PageTransitions.astro`, ook op een site met een eigen `global.css` of `Base.astro`.
- **Een gem of GSAP-intro in het eerste scherm** (een SplitText-kop, een hero die binnenschuift) vraagt
  `heroIntro()` uit `src/scripts/motion.ts`: `false` betekent geen intro, de elementen staan op hun eindstand
  (`if (!heroIntro()) return;` voor de timeline). `heroIntro()` is enkel `true` bij `intro`, bij een rechtstreeks
  bezoek en zonder reduced motion.
- **`intro` kiezen** als de intro iets vertelt (de zaak in één beweging, een kop die zich opbouwt). De meeste sites:
  `still`. `npm run qa` waarschuwt als bij `still` in het eerste scherm na het laden nog iets binnenkomt.
- Op het proefblad (`npm run motion`, “Eerste scherm”) laadt u de pagina rechtstreeks opnieuw met elk van beide.

**Kiezen naar de zaak en het concept:** rustig (`fade`, `scale`) waar bezoekers snel iets zoeken of waar de zaak
ingetogen is; meer karakter (`curtain`, `columns`, `wipe`, `iris`) waar beleving telt en het concept het draagt;
`title` enkel bij weinig pagina's en veel sfeer. `npm run qa` waarschuwt bij `title` op meer dan vijf pagina's
(zonder 404, privacy en voorstel). Twee klanten mogen dezelfde overgang hebben; `npm run compare` toont ze in de kolom
“Overgang”.

Hoe het werkt, en waar u op let:
- **Welke klik:** een gewone klik op een link naar een andere pagina van de site. Niet: een anker op dezelfde pagina,
  een bestand (pdf, foto), een nieuw tabblad, Ctrl- of Cmd-klik, `download`, of een link met `data-no-transition`.
  Een klikhandler die zelf `preventDefault()` doet, gaat voor. Het gsm-menu gaat meteen weg via `leaveTo()`, met
  het menu open en de klasse `nav-leaving` op `<html>`: dan krijgt de nav voor die ene overgang geen naam, en
  verdwijnt het hele scherm met het menu in één keer, in plaats van dat het menu tot de balk van de volgende pagina
  krimpt.
- **Terug en vooruit** hebben geen klik: daar doet de view transition zelf het weg en binnen. Komt een pagina terug
  uit de cache van de browser, dan haalt `restore()` de sluier weg.
- **De regel `@view-transition`** staat inline in de `<head>`. In de gebundelde CSS werkt hij niet altijd: een script
  dat de pagina meet voor een groot stylesheet geladen is (een hero met SplitText), laat Chrome de stijlen lezen
  zonder die regel, en dan valt de overgang weg.
- **De nav** krijgt zijn naam (`site-nav`) via script, enkel de eerste `[data-nav-root]` of `[data-menu-root]`: twee
  elementen met dezelfde naam doen de overgang wegvallen, en een menukaart kan hetzelfde attribuut gebruiken. Bij
  `curtain`, `columns` en `title` krijgt hij geen naam: het doek bedekt ook de nav. Bij `columns` en `title` trekt het
  doek op de nieuwe pagina zelf op (een laag `.page-arrive` die na haar animatie verdwijnt). De sluier ligt op `z-index` 49, net onder een nav op 50.
- **Een anker op een andere pagina** (`/#contact`): de nieuwe pagina staat er meteen op, ze scrolt er niet naartoe.
- **Via een overgang binnengekomen?** `arrivedByTransition()` uit `src/scripts/motion.ts` weet het al in de `<head>`:
  de vorige pagina noteert op `pageswap` naar welk adres ze gaat. Een gem vraagt meestal `heroIntro()`, dat dit al
  meeneemt.
- **Vooraf ophalen:** bij hover en focus (`prefetch` in `astro.config.mjs`), op gsm bij de aanraking, en bij elke klik
  tijdens het weggaan (`src/scripts/prefetch-page.ts`). Geen `astro:prefetch` in componenten: zonder `prefetch` in
  `astro.config.mjs` stopt die import de build.

Onder `prefers-reduced-motion` gaat de klik meteen door, zonder animatie. Firefox en oudere browsers krijgen het
weggaan en dan een gewone paginalading. Geen Astro `ClientRouter`: die vervangt de pagina zonder te herladen, waarna
elk script (GSAP, ScrollTrigger, gems, menu) opnieuw moet starten.

Een site met een eigen `Base.astro`: zet `import PageTransitions from '../components/PageTransitions.astro';` in de
frontmatter en `<PageTransitions />` in de `<head>` (`npm run sync-starter` brengt het component, niet die regel).
Een eigen `src/design.ts` zonder `page` krijgt `fade`. Controle: klik in de gebouwde site (`npx astro preview`) een
paar keer na elkaar naar een andere pagina, op desktop en op gsm, ook via het menu en met de terugknop.

## Footer

Elke Vexio-site sluit de footer af met de creditlink "Website door Vexio" naar https://www.vexio.be: in de starter
staat hij onder het ondernemingsnummer, als `ui.madeBy` in de taal van de pagina (`src/i18n/ui.ts`). Vervang je de
footer (Next level), neem hem mee, in de stijl van de andere kleine footerlinks. `npm run qa` waarschuwt als hij
ontbreekt.

## Beweging van knoppen en links

Hoe een knop, een tekstlink en een pijl reageren op hover en toetsenbordfocus, valt bij elke bezoeker op. Kreeg elke
site dezelfde (een knop die van onder vult, een lijn die van links intekent), dan leken alle sites op één sjabloon.
Daarom kiest elke klant zijn eigen combinatie, op één plek: `src/design.ts`.

| Knop | | Link | | Pijl | |
|---|---|---|---|---|---|
| `basis` | 8% donkerder (Basis) | `thicken` | onderlijn kleurt en wordt dikker (Basis) | `nudge` | schuift een paar pixels (Basis) |
| `roll` | vult van onder, label rolt omhoog | `draw` | lijn groeit van links, krimpt terug | `shoot` | vertrekt, kopie komt van de andere kant |
| `wipe` | vult van links naar rechts, label blijft | `center` | lijn groeit vanuit het midden | `tilt` | draait schuin omhoog (link naar buiten) |
| `inset` | rand groeit naar binnen tot vol | `marker` | lichte markeerstift groeit van onder | | |
| `push` | label schuift opzij, pijl komt in | `dotted` | stippellijn vloeit over in een volle | | |
| `swap` | label komt terug in de cursief van het koplettertype | | | | |
| `radial` | ronde vulling vanaf waar de muis binnenkomt | | | | |
| `stagger` | letters rollen één voor één omhoog | | | | |
| `outline` | lijn loopt rond de rand, vanaf linksboven | | | | |
| `magnetic` | knop leunt naar de muis (enkel met een muis) | | | | |

- **Basis:** `basis` + `thicken` + `nudge`, de standaard van de starter, `fade` tussen pagina's, een `still` eerste
  scherm (zie "Paginaovergangen"), `regular` iconen (zie "Iconen") en `sentence` + `plain` knoppen (zie "Knoppen en
  labels").
- **Next level:** kies een combinatie die geen vorige klant heeft, passend bij de zaak. `npm run motion` zet ze
  allemaal op één proefblad in de kleuren en het lettertype van de site (beweeg erover, of ga er met Tab door), en
  bewaart een overzicht in `werk/beweging/proefblad.png`: in rust, halverwege en op het einde. Voorbeelden:
  *sober* (notaris, apotheek): `outline` + `thicken`; *ambachtelijk* (bakker, schrijnwerker): `inset` + `marker`;
  *stevig* (garage, sport): `push` + `shoot`; *verfijnd* (restaurant, wijn, vastgoed): `swap` of `stagger` + `center`;
  *levendig* (horeca, retail, creatief): `radial` of `magnetic` + `draw`. Kies naar de zaak,
  niet naar deze lijst. Leg de keuze en de reden vast in `DESIGN.md`.
- **Overal dezelfde beweging binnen de site**, ook in de nav en de footer. `ui/Button.astro` volgt de keuze vanzelf.
  Met de hand: een submit of een knop in een kaart krijgt `.btn-motion` met de opbouw uit `global.css` (een kaart die
  zelf de link is, krijgt `.motion-host` en de knop erin is een span: hover en toetsenbordfocus op de kaart bewegen
  dan de knop en de pijl, zoals op het proefblad; voor `stagger` en `outline` neemt u de letters en de SVG-rand uit
  `ui/Button.astro` mee); tekstlinks en de kleine links (telefoon, e-mail, footer, downloads) een span `.link-motion`
  rond de woorden; pijlen `.arrow-motion` met twee dezelfde iconen. `radial` en `magnetic` volgen de muis via
  `src/scripts/btn-pointer.ts` (geladen door `Base.astro`).
- **`outline` op een knop met de hand:** de SVG-rand uit `ui/Button.astro`, en geen `overflow-hidden` op de knop (de
  lijn ligt over de rand). De lijn volgt de hoeken van `--radius-small`, ook bij een pil (999px) en bij een label over
  twee of drie regels. Zelf zetten: `--btn-border: 1px` bij een rand, `--btn-line` voor de kleur van de lijn
  (standaard ink; canvas als de lijn op iets donkers ligt), en `--btn-radius` als de knop andere hoeken heeft dan
  `--radius-small` (`rounded-full`: `[--btn-radius:999px]`).
- **Altijd:** dezelfde beweging bij toetsenbordfocus als bij hover, contrast ≥ 4,5:1 in elke toestand, onder
  `prefers-reduced-motion` meteen de eindtoestand. Daarvoor staat in `global.css` één regel buiten de lagen, die wint
  van elke `transition` in `@layer components`, hoe specifiek ook. Geeft een component deze onderdelen een eigen
  `transition` in zijn `<style>`, zet die dan onder `@media (prefers-reduced-motion: no-preference)`.
- **Oudere sites** met `btn-roll`, `link-draw` en `arrow-shoot` werken zoals voorheen. `npm run qa` waarschuwt bij
  een Next level-site met de stille standaard, met de oude `roll` + `draw` + `shoot`, of met dezelfde combinatie als
  een andere klant.

## Knoppen en labels

Twee sites met een ander lettertype leken nog op elkaar zolang elke knop, navlink en kleine kop in dezelfde letter
stond: 18px bold, gewone kast. Daarom kiest elke klant ook de **stem** van die kleine tekst en de **vorm** van zijn
knoppen, in `src/design.ts`, naast de beweging:

| `ui` (stem) | Knoppen | Navlinks en labels | Past bij |
|---|---|---|---|
| `sentence` | 18px bold, gewone kast | 16px | Basis |
| `compact` | 16px medium | 15px | rustig, modern, veel tekst |
| `caps` | HOOFDLETTERS, 14px medium, 0,1em spatiëring | idem | verfijnd, redactioneel, mode, horeca |
| `mono` | HOOFDLETTERS in een monospace, 14px, 0,06em | idem, 400 | technisch, precies, industrieel |

| `shape` (vorm) | Hoe |
|---|---|
| `plain` | rechthoek met de hoeken van `--radius-small` (Basis) |
| `pill` | volledig rond |
| `pill-icon` | pil met het icoon (standaard een pijl) in een rond vak rechts |
| `split` | label en icoon in twee vakken, met een lijn ertussen |
| `ring` | een fijne lijn binnen de rand en een zachte ring eromheen |

- **Waar:** `.ui-button` op elk knoplabel (`ui/Button.astro`, de CTA in de nav, een submit met de hand) en
  `.ui-label` op navlinks, de taalkiezer en kleine koppen (“Openingsuren”, “Adres” in de footer). Een eigen nav of
  sectie gebruikt dezelfde twee klassen, en `rounded-(--ui-radius)` voor de hoeken van een knop met de hand.
  `ui/Button.astro` volgt de vorm vanzelf; `pill-icon` en `split` zetten het `icon` in hun vak (`icon="phone"`).
  De hover (`button`) en de pijl (`arrow`) werken op elke vorm; bij `push` met een vak is het vak de pijl.
- **Fijnregelen** in `theme.css` (`:root`): `--ui-button-size`, `--ui-button-weight`, `--ui-button-tracking`,
  `--ui-label-size`, `--ui-label-weight`, `--ui-label-tracking`. Het proefblad toont de gekozen stem op 14, 15, 16
  en 18 px.
- **Grenzen:** knoptekst en labels in gewone kast 14 tot 18px; in hoofdletters mag kleiner, tot 12px, want
  hoofdletters lezen groter (een knop in hoofdletters op 12 of 13px, zoals veel bureausites). Neem de maat, het
  gewicht en de letterafstand van de leidende referentie over; zonder referentie hoofdletters met minstens 0,06em
  spatiëring en gewicht 500 (mono: 400 mag). Knoppen ≥ 48px hoog. Lopende tekst ≥ 14px.
- **Mono** is de enige derde familie die mag, en enkel voor deze kleine tekst: `npm run font -- "Inter" --mono
  "JetBrains Mono"` (rechtop, één variabel bestand of regular en medium, ongeveer 40 kB). Hij blijft staan als u
  `npm run font` later zonder `--mono` draait; `--mono none` haalt hem weg.
- **Kiezen:** zoals de leidende referentie het doet: `npm run referentie` stelt `ui`, `shape` en de fijnregeling
  voor uit wat het meet. Zonder referentie: naar het concept en het lettertype, samen met de beweging, op het
  proefblad (`npm run motion`, “Knoppen en labels” en “Knopvormen”). `npm run font -- --specimen` toont elke kandidaat ook in hoofdletters met spatiëring.
  Leg de keuze en de reden vast in `DESIGN.md` onder “Lettertype”.
- QA waarschuwt bij een Next level-site met `sentence`, bij `mono` zonder eigen monospace, bij een monospace die niet
  gebruikt wordt, en bij dezelfde lettertypes, stem en vorm als een andere klant. `npm run compare` toont ze in de
  kolom “Knoppen”.

## Iconen

Eén set per site, zodat lijndikte en vorm overal kloppen: **Phosphor** (MIT), inline als SVG via
`src/components/ui/Icon.astro`. Elk Phosphor-icoon werkt bij naam (`<Icon name="map-pin" />`; de namen staan op
phosphoricons.com); een naam die niet bestaat, stopt de build met een duidelijke melding.

- **Functionele iconen mogen**: telefoon, e-mail, adres, uren, pijl, menu, sluiten, check, download, een icoon dat
  een dienst of een stap herkenbaar maakt als het iets zegt. **Decoratieve blijven weg**: een icoon boven elke kaart
  om ze op te vullen.
- **Uit een BYQ-component**: vervang het icoon (Lucide, Heroicons, een losse SVG) door het Phosphor-equivalent; de
  namen lijken meestal op elkaar (`phone`, `arrow-right`, `map-pin`, `envelope-simple`). Een symbool dat echt bij de
  compositie hoort (een eigen getekende vorm, geen pictogram) mag blijven, als SVG met `currentColor`, met de reden in
  `DESIGN.md`.
- **Een gewicht per klant**, in `src/design.ts` (`icons`): `thin`, `light`, `regular` (Basis), `bold`, `fill` of
  `duotone`. Kies het bij het concept en het lettertype: dun (`thin`, `light`) bij een ingetogen of verfijnde site,
  stevig (`bold`) bij een site die je in één oogopslag leest, vol of zacht (`fill`, `duotone`) bij een vriendelijke of
  warme. `thin` enkel op iconen van 24 px of
  groter: kleiner wordt de lijn te zwak. Eén icoon dat anders moet (een vinkje dat stevig moet lezen) krijgt
  `weight="bold"`. Bekijk ze naast elkaar op het proefblad (`npm run motion`, “Iconen”), en leg de keuze vast in
  `DESIGN.md`.
- Een icoon naast tekst heeft geen eigen naam nodig (`aria-hidden`); een knop met enkel een icoon krijgt een
  `aria-label`.

## Lettertype

Net als de navigatie: als elke klant Satoshi krijgt, lijken alle sites op elkaar. Het lettertype draagt het karakter
van de zaak minstens zo sterk als de kleuren.

- **Basis:** Satoshi, het lettertype van de starter, mag blijven: één familie, recht en cursief.
- **Next level:** het lettertype van de leidende referentie, of de vrije letter die er het dichtst bij ligt (zie "Wat u
  overneemt"; `npm run referentie` zoekt het op). Zonder referentie, of als twee kandidaten even dicht liggen: lees de
  stijl van de zaak (logo, sector, publiek, de design read in `DESIGN.md`), maak een shortlist van drie, en kies er
  één die geen vorige klant heeft. Hoogstens twee
  families: een tekstletter (`--font-sans`) en eventueel een koplettertype (`--font-display`, voor h1 tot h3). Een
  monospace voor knoppen en labels (`--font-mono`, de stem `mono`) mag er als derde bij (zie "Knoppen en
  labels").

**Installeren:** `npm run font -- "General Sans"` of, met een koplettertype, `npm run font -- "Inter" --display
"Fraunces"`. Zoeken: `npm run font -- --search "grotesk"`. Het script haalt de eigen letters van Fontshare bij
Fontshare, en alle andere bij Fontsource (de Google Fonts-bibliotheek en meer), ook de Google-letters die Fontshare
overneemt: Fontsource levert enkel de Latijnse tekens, vaak de helft lichter (Asap: 89 in plaats van 118 kB). Dan
pas Google Fonts zelf. Het aanvaardt enkel licenties die commercieel webgebruik toelaten (ITF FFL, OFL, Apache, UFL),
zet de WOFF2-bestanden op de eigen server en schrijft alles bij. Nooit lettertypes laden van `fonts.googleapis.com`
of een andere CDN: dan gaat het IP-adres van elke bezoeker naar Google, wat de privacy policy uitsluit. Daarna:
`npm run build`, kijken op desktop en gsm (zie "Na het installeren"), en `npm run og` en `npm run icons` opnieuw.

**Shortlist maken:** `npm run font -- --check "Asap" "Libre Franklin" "Inter+Fraunces"` geeft per voorstel de bron,
de licentie, of er een cursief is, de gewichten, de kB en welke klant het al heeft (`+` koppelt een tekstletter aan
een koplettertype). `--specimen` met dezelfde namen zet ze op één proefblad, met de koppen, een tekstblok en het
telefoonnummer van de site (eerst `npm run build`): zo kies je snel drie uit twintig kandidaten. `--try` zet elk
voorstel op de homepage, desktop en gsm, naast het huidige lettertype, met twee vergelijkingsbladen; dat gebeurt in
een tijdelijke kopie, de repo zelf verandert niet. Alles komt in `werk/lettertype/` (niet in git).

**Voorbeelden** (allemaal te vinden met `npm run font`; kies naar de zaak, niet naar deze lijst):
- *Strak en modern* (bouw, techniek, diensten): General Sans, Switzer, Inter Tight, Geist, Supreme.
- *Warm en ambachtelijk* (bakker, schrijnwerker, tuin): Cabinet Grotesk, Familjen Grotesk, Instrument Sans,
  Hanken Grotesk, Bricolage Grotesque (geen cursief).
- *Klassiek en gastronomisch* (restaurant, wijn, hotel): koppen in Fraunces, Gambetta, Zodiak, Erode, Sentient,
  Instrument Serif of Playfair Display, met een rustige tekstletter.
- *Sportief en stevig* (sport, fitness, garage): Clash Display, Tanker, Big Shoulders Display, Barlow Condensed of
  Oswald voor koppen, met een gewone tekstletter.
- *Vriendelijk en rond* (zorg, dieren, kinderen): Plus Jakarta Sans, DM Sans, Nunito, Figtree, Outfit (geen
  cursief); zachter en humanistisch: Asap (Okapi), Radio Canada, Reddit Sans.
- *Zakelijk en betrouwbaar* (boekhouder, notaris, advocaat): Source Serif 4 met Source Sans 3, IBM Plex Sans,
  Libre Franklin, Newsreader.

**Controleer vóór je kiest:**
- de Nederlandse tekens: ’ “ ” € é ë ï, en cijfers in prijzen en telefoonnummers;
- leesbaar op 16px op een gsm (de tekstletter), en de koppen op hun grootste en kleinste maat;
- cursief: de nadruk in koppen is cursief. Heeft de familie geen cursief, kies er een andere of leg in `DESIGN.md`
  vast hoe de nadruk dan werkt (gewicht of kleur);
- de cijfers in een telefoonnummer: geen doorgestreepte nul (Atkinson Hyperlegible, Inclusive Sans) en geen
  mediaevalcijfers die onder de regel zakken (Bespoke Sans);
- een eigen karakter: geometrische letters als General Sans, Plus Jakarta Sans, DM Sans en Figtree liggen dicht bij
  Satoshi, en dan blijft de site op de andere lijken;
- gewicht: twee variabele bestanden samen liefst onder 150 kB (`npm run font` waarschuwt erboven).

**Na het installeren:**
- De letterafstand van de koppen (`--tracking-display`, `--tracking-display-sm`, `--tracking-heading-lg` in
  `theme.css`) verschilt per letter. Kijk in de hero naar rt, ts en rk: bij Okapi raakten ze elkaar in Asap met
  -0,035 em, met -0,02 em niet meer. Pas de letterafstand en de maten aan in `theme.css`, niet de layout of de gems.
- De gedeelde secties (`Practical`, `Faq`, `Contact`, de privacy policy, 404) nemen hun koppen uit `theme.css`:
  `heading-section` (`--text-heading-lg`, `--text-heading-lg-mobile`, `--tracking-heading-lg`) en
  `--font-weight-heading` (ook als `font-heading` op kaarttitels). Pas die tokens aan, niet de componenten.
- Breedtes in `ch` (`max-w-prose`, `max-w-[14ch]`) volgen de breedte van de nul. Die van Satoshi is uitzonderlijk
  breed (0,68 em; Asap 0,54 em), dus met een ander lettertype worden ze tot een vijfde smaller. Tekstregels komen dan
  meestal beter uit (ongeveer 75 tekens), maar kijk koppen met een `ch`-breedte na.
- QA meldt tekst die Chrome in een systeemletter tekent omdat het lettertype een teken mist (een pijl, ✓, een letter
  buiten het Latijnse alfabet): gebruik daar een icoon of een ander teken.

QA waarschuwt bij een Next level-site met enkel Satoshi, of met dezelfde lettertypes als een andere klant in
`~/Documents/Vexio/klanten/`. Leg de keuze, de reden en wat je aanpaste (letterafstand, maten) vast in `DESIGN.md`
onder "Lettertype".

## Ontwerpregels (gelden voor elke klant, tenzij DESIGN.md een uitzondering vastlegt)

- **Eén primaire actie per pagina**, in de accentkleur. Secundair = rand of tekstlink, nooit een tweede gevulde kleur.
- **Accentkleur** enkel voor de primaire knop en één nadruk per sectie op grote tekst (≥24px, of ≥18,5px bold).
  Nooit als vlakvulling, nooit op kleine tekst.
- **Tekst:** body 16px, of de maat van de leidende referentie tot 14px; secundair nooit onder 14px, behalve kleine
  labels en knoptekst in hoofdletters (≥ 12px, zie "Knoppen en labels"). `text-ink-muted` moet ≥ 4,5:1 halen op canvas én surface.
- **Knoppen** ≥ 48px hoog, knoptekst 14 tot 18px (in hoofdletters vanaf 12px) in de stem van de klant (zie "Knoppen en labels"; Basis: 18px
  bold). Alle raakvlakken ≥ 44×44px.
- **Kaarten:** hoogte volgt de inhoud (geen `justify-between` in vaste hoogtes); reserveer regels zodat een rij
  kaarten gelijk uitlijnt.
- **States:** hover primaire knop 8% donkerder, actief 12%; secundair één stap donkerder; tekstlink: onderstreping
  verdikt. Overgang 150ms ease-out. Focusring 2px ink, 2px offset, op alles wat klikbaar is.
- **Beweging (Basis):** enkel de entrance (`data-entrance`, onder het eerste scherm: zie "Paginaovergangen") en
  functionele overgangen. Geen marquees, scroll-jacking
  of wisselende woorden. Alles uit onder `prefers-reduced-motion`. In Next level: zie "Modus".
- **Tekst op beeld** (een hero, of een band met een eigen kleurlaag zoals een slot-CTA): een verloop onder de tekst,
  nooit een wolk enkel achter het tekstblok (dat past niet). Meet met `npm run contrast-media` tot alles ≥ 4,5:1
  haalt, ook over elk beeld van een video.
- **Slot-CTA:** één component voor de afsluitende band, op elke pagina dezelfde vorm (volle breedte of niet, beeld,
  opbouw, kopbreedte), altijd de laatste sectie voor de footer. De kop op een brede maat: liever twee regels dan vier
  regels van drie woorden.
- **Mobiel eerst controleren:** sectiepadding 64–80px, containermarge 20px, kaartpadding 24px, knoppen volle breedte.
  Bekijk ook 320 px (de kleinste telefoons), 768 en 1024 px (tablet) en 1280 px: tussen BYQ's 991 en 1280 px wordt
  een layout vaak krap (een kop die op één woord breekt, een kaart die de kop wegduwt).
- **Geen** pop-ups, cookiebalk, chatwidget, Google Maps-embed, social feeds of Google Fonts.

### Taal

Nederlands (Vlaanderen). Altijd **u**, nooit je. Concreet boven abstract: "binnen twee werkdagen", niet "snel".
Geen claims zonder bewijs. Typografische aanhalingstekens (“ ” ’). Geen placeholdertekst op de live site.
Schrijf gewoon “e-mail”: `src/middleware.ts` zet elk e-mailwoord bij de build in een span die niet afbreekt, zodat
een regel nooit op “e-” eindigt (het harde koppelteken, U+2011, ontbreekt in veel lettertypes).

### Techniek

- Eén `h1` per pagina, koppen in volgorde. Elke afbeelding een beschrijvende `alt`. Linkteksten die op zichzelf
  kloppen.
- Afbeeldingen via Astro `<Image>` (WebP, juiste `widths`/`sizes`, vaste verhouding, lazy onder de vouw).
  Originelen in `src/assets/`, nooit in `public/`.
- Title en meta-omschrijving met de plaatsnaam. Structured data komt vanzelf (zie "SEO en GEO").

## SEO en GEO

GEO (generative engine optimization) is gevonden en geciteerd worden door AI-zoekmachines: ChatGPT search, Perplexity,
Copilot, Claude, Google AI Overviews. Ze lezen dezelfde dingen als Google, plus `llms.txt`, en citeren een bron die een
vraag kort en zeker beantwoordt.

**Wat de starter vanzelf doet** (`Base.astro`, op elke pagina):
- title, meta-omschrijving, canonical, `lang`, hreflang op een meertalige site, `max-image-preview:large`;
- Open Graph en Twitter/X: titel, omschrijving, beeld met type, maten en alt;
- structured data als één `@graph`: de zaak (`LocalBusiness` of `site.schemaType`) met adres, telefoon, uren,
  vestigingen, en wat ingevuld is van `sameAs`, `areaServed`, `geo`, `priceRange`, `foundingDate`, `services`;
  `WebSite`; `WebPage`; en onder de home een `BreadcrumbList`;
- `robots.txt`: alles open, AI-zoekdiensten altijd, AI-training volgens `aiTraining`; in demomodus alle AI-crawlers
  dicht;
- `/llms.txt`: de zaak in het kort voor taalmodellen, uit `site.config.ts`;
- `site.webmanifest` en `theme-color`, en elk icoon dat `npm run icons` maakte.

**Wat u per klant doet:**
- In `site.config.ts` de entiteitsvelden invullen. Alleen wat te staven is:
  - `sameAs`: de deellink van het Google-bedrijfsprofiel en de eigen sociale profielen;
  - `areaServed`: de gemeenten waar de zaak werkt; een provincie of gewest als `{ name: 'Vlaanderen', type:
    'AdministrativeArea' }`, anders staat het als stad in de structured data;
  - `geo`: de coördinaten (rechtsklik op het adres in Google Maps);
  - `foundingDate`: uit de KBO;
  - `services`.
- Naam, adres en telefoon overal letterlijk gelijk: site, Google-bedrijfsprofiel, Facebook.
- Pagina's:
  - een title van hoogstens 60 tekens met de plaatsnaam;
  - een omschrijving van 70 tot 160 tekens;
  - een dienst- of projectpagina krijgt `image` (een eigen foto als linkvoorbeeld; met `imagePosition="top"` blijft
    een hoofd hoog in het kader in beeld) en `schema={[service(…)]}`;
  - een dieper gelegen pagina geeft zijn kruimelpad mee met `crumbs`.
- `npm run icons` (logo, of `--letter=X` zolang er geen logo is) en `npm run og`.

**Schrijven om geciteerd te worden:**
- Begin elke pagina en elke sectie met een zin die op zichzelf de vraag beantwoordt: wie, wat, waar
  (“Tuinaanleg in Kortrijk en omgeving, van ontwerp tot onderhoud.”). Een AI-antwoord citeert zo'n zin letterlijk.
- Concreet en controleerbaar: plaatsnamen, prijzen of “vanaf”, termijnen, jaartallen, aantallen. Geen
  superlatieven zonder bewijs.
- Feiten als tekst, nooit enkel in een afbeelding of achter een tab of knop.
- Een FAQ met de echte vragen van klanten en korte, volledige antwoorden. De FAQ-sectie schrijft zelf geen
  structured data: geef Base dezelfde vragen mee, `schema={[faqPage(vragen)]}`, dan staat FAQPage in dezelfde
  `@graph` als de rest van de pagina.
- Koppen die zeggen wat er staat; een vraag als kop waar dat natuurlijk is.
- Wat wijzigt (prijzen, uren) actueel houden; een verouderde prijs in een AI-antwoord kost vertrouwen.

**Na de livegang** (zie de checklist): Search Console en Bing Webmaster Tools met de sitemap, `npm run indexnow` na
elke push die inhoud wijzigt, het Google-bedrijfsprofiel gelijk met `site.config.ts`, en in Cloudflare **AI Crawl
Control** nakijken: Cloudflare kan AI-crawlers op een domein blokkeren of zelf regels aan `robots.txt` toevoegen,
en dan bestaat de zaak niet voor ChatGPT of Perplexity. Cloudflare's Crawler Hints vervangt IndexNow niet: Pages
serveert HTML zonder cache, dus Cloudflare ziet een gewijzigde pagina nooit.

## Diensten die hergebruikt worden

- **Formulier — Vexio Forms** (`~/Documents/Vexio/vexio-forms`, endpoint `https://forms.vexio.be/<formId>`). Zet een
  regel voor deze klant in `vexio-forms/src/sites.ts` (naam, ontvangers, origins incl. `*.pages.dev` en
  `http://localhost:4321`), dan `npm test`, `npm run deploy`, commit + push daar. Hier: `formId` in
  `site.config.ts`. Extra vragen in een formulier gaan mee als `veld:<label>` (zie README van vexio-forms).
- **Turnstile:** widget per klantdomein in Cloudflare (Turnstile → Add widget, domeinen: live domein +
  `<project>.pages.dev`). Site key in `site.config.ts`; secret in de worker als `TURNSTILE_SECRET_<KLANT>` en
  `turnstileSecret` in `sites.ts`. Eerst de site met widget live, dan pas de worker afdwingen.
- **Statistieken:** Cloudflare Web Analytics aanzetten in het Pages-project (Metrics → Web Analytics). Geen cookies,
  staat al in de privacy policy.

## Nieuwe klant: stappen

1. GitHub → `vexio-starter` → **Use this template** → privé-repo met de korte naam van de zaak (`jt-tuinen`): die
   naam wordt ook het voorbeeldadres `<naam>.pages.dev` dat de klant te zien krijgt.
   - **Snelste weg:** maak een lege map `~/Documents/Vexio/klanten/<naam>`, start daar een sessie en typ
     `/vexio-nieuwe-site <clone-url> <huidige-website>`. Die skill (op Nicolas' Mac, in `~/.claude/skills/`) doet
     stap 2 tot 4 zelf, standaard als next-level demo.
   - **Met de hand:** clonen naar `~/Documents/Vexio/klanten/`, `npm install`, Claude Code openen in die map; één
     sessie per taak.
2. `site.config.ts` invullen (alle `TODO`'s), `package.json` → `name`. Kies daarbij:
   - `contact`: `'form'` (formulier, standaard) of `'phone'` (geen formulier: belknop en adreskaarten; voor zaken die
     bewust telefonisch werken, zoals zorg of dringende vragen). De privacy policy volgt vanzelf.
   - `locations`: alleen bij meer dan één vestiging. Footer, contactsectie en structured data tonen ze dan allemaal,
     elk met een routelink (een link naar Google Maps, nooit een embed).
   - `shortName` als de naam te lang is voor de nav op een telefoon, en `cta.shortLabel` als de knop te lang is voor
     een krappe balk (op desktop tussen 991 en 1280 px).
   - `phone: phone('0470 / 12 34 56')`: zoals de zaak het schrijft; de `tel:`-link en harde spaties (nooit over
     twee regels) volgen vanzelf. Een nummer dat u zelf in een component typt: ook met harde spaties (`&nbsp;`).
   - `booking`: werkt de zaak met online afspraken (Setmore, Calendly, Salonized …), zet dan de link naar hun
     agenda in `url` en de naam van de dienst in `provider`. De CTA gaat dan naar de agenda (geef hem een label als
     “Maak een afspraak”), de contactsectie linkt ernaar, de privacy policy vermeldt de dienst en de structured
     data krijgt een `ReserveAction`.
   - `whatsapp`: het nummer, als de zaak op WhatsApp antwoordt. Footer, gsm-menu en contactsectie tonen het, de
     privacy policy vermeldt WhatsApp.
   - `email` leeg laten als de zaak geen adres toont: footer, contactsectie, privacy policy en structured data laten
     het dan weg. Een formulier zonder `formId` heeft wel een adres nodig (de build zegt het).
3. `theme.css` → de kleuren van de zaak (huidige site en huisstijl, zie "Kleur en achtergrond"); contrast meten. Lettertype met `npm run font` (zie "Lettertype").
   `DESIGN.md` invullen.
4. Secties bouwen via BYQ, inhoud die wijzigt in `src/content/`. Foto's via `npm run photos` (zie "Foto's").
   Favicons en app-icons: `npm run icons` (het symbool uit het logo op een merkkleur; zonder logo `--letter=X`).
   Linkvoorbeeld: pas `og/og-image.html` aan (naam, één zin, foto) en draai `npm run og`. Vul de entiteitsvelden
   in `site.config.ts` in (zie "SEO en GEO").
   Vervangt de site een bestaande site? Zet de oude adressen nu al in `public/_redirects`.
5. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → deze repo. Framework preset **Astro**,
   build `npm run build`, output `dist`, variabele `NODE_VERSION=22`. Stuur de `*.pages.dev`-link als voorbeeld;
   correctierondes in een branch geven elk hun eigen voorbeeldlink. Vanaf nu is pushen naar `main` = live.
   Zet die link als `previewUrl` in `site.config.ts`. Tot de livegang toont het domein nog de oude site (of
   niets): zonder `previewUrl` wijzen linkvoorbeelden (`og:url`, `og:image`) daarheen, en toont een gedeelde link
   geen foto. Canonical, sitemap, `robots.txt` en structured data blijven op `url`.
6. Livegang: checklist hieronder.

## Checklist vóór livegang

- [ ] Geen `TODO` meer: `grep -rn TODO src og`
- [ ] `demo: false`, en de demo-onderdelen weg (zie "Demo uitzetten")
- [ ] Geen placeholdertekst of voorbeeldgegevens (voorbeeld.be, "Naam van de zaak")
- [ ] Contrast gemeten (≥ 4,5:1), accent niet op kleine tekst; `npm run contrast-media` zonder fouten (tekst op
      foto's en video)
- [ ] `npm run qa`: 0 fouten, waarschuwingen opgelost of verklaard, screenshots bekeken
- [ ] Mobiele doorloop van boven tot onder, geen horizontale scroll
- [ ] Telefoon als `tel:`-link, e-mail als `mailto:`
- [ ] Formulier (bij `contact: 'form'`): regel in vexio-forms, `formId` ingevuld, testbericht ontvangen door de klant
- [ ] Turnstile: widget + secret, testbericht vanaf een echte telefoon
- [ ] Privacy policy: datum ingevuld, klopt met wat de site doet; verwerkersovereenkomst met de klant getekend
      (sjabloon: `docs/verwerkersovereenkomst.md`)
- [ ] `npm run icons` en `npm run og` (opnieuw na `demo: false`, dan valt het demolabel weg); linkvoorbeeld getest
      door de link in WhatsApp naar uzelf te sturen
- [ ] Titles met plaatsnaam, omschrijvingen, `sameAs`, `areaServed`, `geo`, `services` ingevuld (QA waarschuwt anders)
- [ ] Domein: DNS in Cloudflare, custom domain op het Pages-project, `www` ↔ apex redirect (301)
- [ ] Zodra het domein deze site toont: `previewUrl` leeg in `site.config.ts`, bouwen, pushen, en de link van het
      domein in WhatsApp naar uzelf sturen (QA waarschuwt zolang linkvoorbeelden naar een ander adres wijzen)
- [ ] Web Analytics aan, Search Console + sitemap ingediend, Google Bedrijfsprofiel gelijk met `site.config.ts`
- [ ] Bing Webmaster Tools: site toegevoegd (kan via import uit Search Console), sitemap ingediend
- [ ] `npm run indexnow` (de eerste keer maakt het een sleutel: committen, pushen, dan opnieuw)
- [ ] Cloudflare → AI Crawl Control: AI-zoekcrawlers niet geblokkeerd, `https://<domein>/robots.txt` is die van de
      site
- [ ] Bestaande site vervangen? Oude adressen redirecten in `public/_redirects`
- [ ] Klant toegevoegd aan de klantenlijst (repo, Pages-project, domein, formId, plan, startdatum)

## Demo / cold mail

Een demo is een ongevraagd voorstel voor een zaak die nog geen klant is, verstuurd met een mail. De zaak weet van
niets. De demo mag dus nooit doorgaan voor hun officiële site, en mag geen verzonnen feiten over hen bevatten.
Bouw alleen voor een zaak die nog bestaat: een demo van een failliete of overgenomen zaak met hun naam, logo en foto's
moet weer offline (zie stap 1).

### Werkwijze

1. **Eerst: is de zaak nog actief?** Doe dit vóór je iets bouwt, en herhaal het op de dag dat de mail de deur uit gaat.
   - KBO (kbopub.economie.fgov.be): bij het ondernemingsnummer staan de *toestand* (Actief of Stopgezet) en de
     *juridische toestand* (Normale toestand, Faillissement, Ontbinding, Vereffening).
   - Faillissementsregister (regsol.be) en het Staatsblad.
   - Levensteken: het copyrightjaar of de laatste wijziging van hun site, het laatste bericht op Facebook of
     Instagram, het Google-profiel (Permanent gesloten?), en of het telefoonnummer nog opgenomen wordt.
   - Overname of nieuwe naam? Zoek de zaak met “nieuwe naam”, “overname” of “opvolger”, en kijk of het oude domein
     doorverwijst. Een opvolger met een recente website heeft geen nieuwe site nodig.
   - **Faillissement, stopgezet of een opvolger met een recente site: stop.** Bouw niets, mail niets, en zeg het aan
     Nicolas. Bij twijfel: eerst aan Nicolas vragen, niet bouwen. Noteer de uitkomst en de datum in `DESIGN.md`.
2. **De oude site analyseren:** sitemap (alle pagina's), titels en meta-omschrijvingen, de mobiele weergave, wat
   ontbreekt (uren, adres, wat te doen bij dringende vragen…). Noteer de oude adressen voor `public/_redirects`.
3. **Twee à drie concurrenten** uit de streek bekijken: wat doen ze beter, wat slechter.
4. **Het plan vastleggen** in `DESIGN.md` (secties, wat er van de oude site komt, wat voorbeeld wordt) en meteen
   verder bouwen. Nicolas ziet het plan bij de oplevering; wacht niet op zijn akkoord, tenzij hij erom vraagt.
5. **Bouwen met de demomodus aan:** in `site.config.ts` `demo: true` en `demoUrl` (de `*.pages.dev`-link).
6. **`/voorstel` maken:** het blok “Per demo” bovenaan `src/pages/voorstel.astro` invullen (voornaam, domein,
   datum, vier verbeterpunten, het geadviseerde plan met de reden, de bronnen), de drie screenshots maken (zie
   hieronder), en `npm run og`: in demomodus krijgt de og-image vanzelf het label “Voorstel van Vexio”. De prijzen,
   voorwaarden en vragen komen uit `src/data/vexio.ts`: zegt QA dat ze verschillen van de Vexio-website, neem dan
   eerst de nieuwe versie over.
7. **De mail opstellen** vanuit `docs/cold-mail.md`, als `mail-<klant>.md` (komt niet in git). De link in de mail
   eindigt op `/voorstel?bron=mail`.
8. **Een flyer?** `npm run qr` maakt de QR-code naar de demo met `?bron=flyer`, als SVG voor de drukker en als PNG, in
   `werk/flyer/`. `--pad=/voorstel` gaat meteen naar het voorstel, `--bron=beurs` noemt een andere bron. Scan hem met
   een gsm voor de flyers gedrukt worden.

**Weten wie keek:** opent iemand de demo via de flyer of de mail (`?bron=…`), dan krijgt Nicolas een mail van
vexio-forms: welke demo, welke bron, welke pagina, wanneer (`DemoVisit.astro`). Op `/voorstel` vraagt de demo onder
de prijs “Wat houdt u nog tegen?”; elk antwoord komt ook als mail (`FeedbackPoll.astro`, de redenen in
`src/data/vexio.ts`). Er wordt niets opgeslagen, en er gaat geen naam, IP-adres of toestel mee. Eigen scans en
testen: open de demo één keer met `?ik=vexio`; die browser stuurt dan niets meer (`?ik=nee` zet het terug).

**Regels:**
- Nooit feiten verzinnen. Alleen overnemen wat op hun huidige site staat, of het duidelijk als voorbeeld markeren.
- Eerlijk vergelijken op `/voorstel`: concreet benoemen wat er nu staat, niet afkraken wat goed is.
- Na het eerste gesprek: de vragenlijst uit `docs/intake-vragenlijst.md` (als `vragenlijst-<klant>.md`).

### Wat `demo: true` doet

- Een zwevend label onderaan elke pagina (`DemoBadge.astro`): “Voorbeeldsite van Vexio voor …”, met een knop naar
  `/voorstel`. Een bezoeker kan het verbergen voor de rest van zijn bezoek; de body krijgt `pb-20`. Niet op
  `/voorstel` zelf (`demoBadge={false}`).
- `noindex` op elke pagina, ook als de demo later op een eigen domein komt.
- Een bezoek met `?bron=…` en een antwoord op “Wat houdt u nog tegen?” komen als mail bij Nicolas (zie “Weten wie
  keek” hierboven).
- `robots.txt` sluit alle AI-crawlers uit en `/llms.txt` zegt enkel dat het een voorstel is: een demo mag niet als
  bron in een AI-antwoord over de zaak belanden.
- Canonical, `og:url`, `og:image`, `robots.txt` en sitemap wijzen naar `demoUrl`: op hun eigen domein staat nog de
  oude site, en een linkvoorbeeld in WhatsApp of mail bleef anders leeg.
- De voorbeeldsecties (`Practical`, `Faq`) verschijnen, met `ExampleLabel` (“Voorbeeld · samen met u in te vullen”).
- `/voorstel` bestaat (zonder demo stuurt die pagina door naar `/`) en staat nooit in de sitemap. Opbouw, naar het
  voorstel voor JT Tuinen: cover met de demo op laptop en gsm, voor/na-schuifbalk, wat de nieuwe site doet, de prijs
  met het geadviseerde plan en wat in elk plan zit, van demo tot online, wie Vexio is (met de getuigenis van
  Argendael), Vexio's FAQ en één oproep.

### Het `todo`-patroon in secties

- Wat vaststaat (van hun huidige site of uit `site.config.ts`) staat er als feit.
- Wat de zaak nog moet vertellen, staat in een `todo`: cursief op een kaart met stippellijn, als beschrijving van wat
  er komt (“Hier komt wat u doet ’s avonds…”), nooit als verzonnen feit.
- Zulke secties staan in `index.astro` achter `{site.demo && …}`. `faqPage()` geeft in demomodus niets terug:
  FAQPage komt pas mee als `demo` false is.

### Screenshots voor `/voorstel`

Drie bestanden in `src/assets/voorstel/`: `oud-desktop.jpg` (hun huidige site), `nieuw-desktop.jpg` en
`nieuw-mobiel.jpg` (de demo). De cover toont de nieuwe site op laptop en gsm zodra `nieuw-desktop.jpg` bestaat; de
voor/na-schuifbalk verschijnt als `oud-desktop.jpg` er ook is. `npm run shot` maakt ze na het doorscrollen (foto's
en animaties geladen), vanaf boven, op 2×: als laptop (1440×900) met `--desktop`, anders als gsm (390 px). De nieuwe
site komt uit `dist/` (eerst `npm run build`, dan staat ook de Astro-dev-toolbar er niet op), zonder het demolabel:

```
npm run shot -- https://www.hun-site.be src/assets/voorstel/oud-desktop.jpg --desktop
npm run shot -- / src/assets/voorstel/nieuw-desktop.jpg --desktop --hide='[data-demo-badge]'
npm run shot -- / src/assets/voorstel/nieuw-mobiel.jpg --hide='[data-demo-badge]'
```

Staat op hun huidige site een cookiebalk of pop-up over de homepage, verberg die dan met `--hide`, zodat de
vergelijking eerlijk is.

### Demo uitzetten (bij ondertekening)

1. Alle `todo`'s vervangen door echte inhoud (`grep -rn "todo:" src`).
2. `demo: false` in `site.config.ts`, en de `demoUrl` als `previewUrl` (zie “Nieuwe klant”, stap 5): anders wijzen
   de linkvoorbeelden vanaf dan naar hun domein, waar tot de livegang de oude site staat.
3. `src/pages/voorstel.astro`, `src/data/vexio.ts`, `src/assets/voorstel/`, `DemoBadge.astro`, `DemoVisit.astro`,
   `FeedbackPoll.astro`, `ui/VexioLogo.astro` en `ExampleLabel.astro` verwijderen (en de imports ervan in `Base.astro`
   en de secties).
4. `npm run og` opnieuw: met `demo: false` valt het label weg.
5. De voorbeeldsecties in `index.astro` buiten de `site.demo`-voorwaarde zetten.

Daarna verder met “Nieuwe klant”, vanaf stap 2 wat nog ontbreekt.

## Foto's

- Foto's van de oude site of van de klant gaan altijd via `npm run photos` naar `src/assets`, nooit rechtstreeks:

  ```
  npm run photos -- ~/Downloads/IMG_4021.HEIC=gazon-voor oude-site/*.jpg --out src/assets/realisaties
  ```

  Het script verwijdert alle metadata, ook de GPS-locatie: bij een tuinaannemer zijn dat de adressen van zijn
  klanten. Het draait de foto zoals de camera hem toonde, verkleint tot 2400 px en geeft een beschrijvende naam.
  `sips -Z` laat de GPS staan. Astro maakt er bij de build zelf WebP of AVIF van.
- Het script toont de opnamedatum van elke foto voor die verdwijnt. Steunt een tekst op een datum ("op één dag van
  kale grond tot gazon"), noteer die datum dan in `DESIGN.md`.
- Fotocredits (bv. Freepik) één keer in de footer, niet op elke pagina.
- **Stockfoto's mogen**, zodat een sectie er niet uitvalt omdat de klant geen foto heeft: een sfeerbeeld bij een
  dienst, een band tussen twee secties, een achtergrond voor de slot-CTA. Liever een goede stockfoto dan een sectie
  schrappen of een lege kaart.
  - **Eigen foto's eerst.** Stock vult aan waar die ontbreken, en krijgt nooit de plaats van hun werk: realisaties,
    projecten, voor/na, het team, hun pand, hun producten en hun voertuigen zijn altijd hun eigen foto's. Een
    stockfoto mag nooit doorgaan voor iets van de zaak (geen “ons team”, geen “onze werf”, geen “ons resultaat”).
  - **Licentie:** gratis voor commercieel gebruik, zonder vermelding of met vermelding: Unsplash en Pexels (niet
    Unsplash+), Freepik met de vermelding die de licentie vraagt. Noteer per foto de bron, de maker en de link in
    `src/assets/stock/CREDITS.md`; een vermelding die de licentie vraagt, komt één keer in de footer.
  - **Echt en passend:** een foto die er in hun streek en sector echt zo uitziet (Belgisch, Vlaams platteland, de
    juiste machines), niet die van een ander land of een gladde studiofoto die niemand gelooft. Geen leesbare
    nummerplaten of oormerken met een buitenlandse landcode, geen merknamen van concurrenten, geen herkenbare
    gezichten die als personeel of klant zouden kunnen lezen. Geen AI-beelden.
  - **Zelfde behandeling als hun foto's:** via `npm run photos` (metadata weg, verkleind), in `src/assets/stock/`,
    met een beschrijvende `alt`. Kies ze met `npm run sheet` en `npm run crops`, zodat de uitsnede klopt.
  - **Vastleggen:** welke foto's stock zijn en waar ze staan, in `DESIGN.md` onder “Foto's”, zodat ze later
    vervangen kunnen worden door eigen beelden. In een demo vermeldt `/voorstel` het eerlijk (`madeWith`:
    “sfeerbeelden”).
- **Kiezen:** `npm run sheet -- <map>` zet alle foto's van een map op één contactblad (`qa/sheet-<map>.jpg`), met
  naam en afmetingen. Handig bij twintig stockfoto's of de beelden van de oude site.
- **Uitsnijden:** `npm run crops -- <foto> --focus="60% 45%"` toont de foto in een gsm-hero, een desktophero, een
  band en drie kaartvormen (`qa/crops-<foto>.jpg`). Een liggende foto wordt op een gsm een smalle strook uit het
  midden: kijk dat na vóór je bouwt, en zet de gevonden focus als `focus` (object-position) op de sectie.

## Controle (QA)

`npm run qa` bouwt de site en controleert `dist/` in headless Chrome, op desktop (1440×900) en op een gsm (390×844):

- axe op elke pagina, na het doorscrollen (animaties klaar) én met reduced motion;
- JavaScript-fouten en mislukte verzoeken;
- horizontale scroll, met de elementen die uitsteken; en op 320, 768, 1024 en 1280 px (met reduced motion) ook tekst
  die van het scherm loopt, ook in een vaste balk zoals de nav (`--no-sweep` slaat die breedtes over);
- horizontale scroll tijdens het doorscrollen, zonder reduced motion: meteen na het laden en bij elke scrollstap,
  vóór de animaties van de volgende sectie spelen, op desktop, gsm en 320, 768, 1024 en 1280 px. Zo vindt de QA een
  pagina die opzij scrolt tot een animatie gespeeld heeft (kaartjes die van opzij binnenschuiven, tegels die verspreid
  starten), wat na het doorscrollen niet meer te zien is. Eén fout per oorzaak, met de grootste breedte en de
  scrollpositie (“horizontal scroll while scrolling: 13 px at y=900, li.mosaic-tile (1051 → 1453 px)”); elementen met
  `position: fixed` tellen niet als oorzaak (een vaste laag groeit mee met de te brede pagina). Oplossing: zie de
  valkuilen van Next level;
- tekst die botst met zijn eigen layout, met reduced motion (elke animatie op haar eindstand), op desktop, gsm en 320,
  768, 1024 en 1280 px (`tools/lib/layout.mjs`): tekst van een grid- of flexitem die over de tekst van het item
  ernaast loopt (een lang woord in een tijdlijn van vijf kolommen), letters die meer dan 3 px buiten hun eigen vak
  lopen (een label breder dan zijn knop), en tekst of een knop die een vak met `overflow: hidden` of `clip` afsnijdt
  (de laatste regel van een te lage kaart, een Franse knop op 320 px, de staart van een g onder een lijnmasker). Het
  rapport geeft per breedte het aantal pixels. Een ellips, een line clamp en wat in een marquee, slider of dicht paneel
  buiten beeld valt, tellen niet: dat is met opzet. Los het op in de component, niet in de controle: een kaart die
  meegroeit (`min-h-` in plaats van `h-`), een kop die de breedte van zijn kolom volgt (`cqi`), een zachte afbreking
  (`&shy;`) in een lang woord, een korter label;
- interne links en #ankers, en of een anker bij het laden nog op zijn doel landt;
- het gsm-menu: de knop opent het, Escape en een link sluiten het, en daarna scrolt de pagina weer;
- de entrances: een sectie waarvan de kop binnenkomt maar de inhoud niet, en een paginahero zonder entrance terwijl de
  andere er één hebben (waarschuwing, zie "Entrances");
- de creditlink naar Vexio in de footer (waarschuwing als hij ontbreekt);
- gegevens van een andere klant: naam, telefoon, e-mail, domein of ondernemingsnummer uit de `site.config.ts` van
  elke andere map in `~/Documents/Vexio/klanten/`. In de gebouwde site is dat een fout, enkel in de broncode (een
  commentaar over waar code vandaan komt) een waarschuwing: zo'n regel reist mee naar de volgende kopie. Mag de site
  een andere zaak noemen (een zusterzaak, een project bij een klant), zet die dan in `related` in `site.config.ts`.
  Schrijf in commentaar en voorbeelden nooit echte gegevens van een klant;
- het formulier: bestaat het `formId` in `vexio-forms/src/sites.ts`, en staan `url`, `previewUrl` en `demoUrl` in de
  origins van die regel? Anders weigert de worker elk bericht van de site, of is het `formId` van een andere klant;
- de paginaovergang `title` enkel op een site met hoogstens vijf pagina's (waarschuwing, zie "Paginaovergangen");
- bij `hero: 'still'`: niets in het eerste scherm dat na het laden nog binnenkomt, op de eerste vijf pagina's
  (waarschuwing, met de elementen; zie "Paginaovergangen");
- de navigatie, het lettertype en de beweging van knoppen en links: niet de Basis-nav, enkel Satoshi of de stille
  hovers op een Next level-site, en niet dezelfde BYQ-nav, lettertypes of hovers als een andere klant (waarschuwing,
  zie "Navigatie", "Lettertype" en "Beweging van knoppen en links");
- de stem en vorm van de knoppen: niet `sentence` op een Next level-site, `mono` enkel met een eigen monospace, en
  niet dezelfde lettertypes, stem en vorm als een andere klant (waarschuwing, zie "Knoppen en labels");
- gems en secties: geen gem die al op een andere klantsite staat (functionele uitgezonderd), en op een Next level-site
  geen gedeelde sectie van de starter meer in de vorm van de starter als andere klanten die ook hebben (waarschuwing, zie
  "Modus" en "Ontwerp"; een oudere site die dat bewust zo houdt, noteert het in `DESIGN.md`);
- zichtbare TODO's, lorem ipsum en op een klantsite de voorbeelden van de starter (voorbeeld.be, “Straat 1”,
  056 00 00 00; de naam “Naam van de zaak” stopt de build al) (fout); gedachtestreepjes, Engelse resten, je/jij/jouw, rechte aanhalingstekens en een
  telefoonnummer zonder `tel:`-link op de pagina (waarschuwing). Een citaat met “je” mag: noteer het in `DESIGN.md`;
- tekst in een systeemletter, omdat het lettertype een teken mist (waarschuwing);
- SEO en GEO per pagina: title (max 60 tekens), omschrijving (70 tot 160), `lang`, canonical, precies één `h1`,
  geen overgeslagen kopniveau, structured data die klopt en de zaak noemt;
- voor de hele site: dezelfde title of omschrijving op meer pagina's, `sameAs`/`areaServed`/`geo` leeg, favicons
  (niet de placeholder), og-image, linkvoorbeelden die nog naar `previewUrl` wijzen, `robots.txt` met sitemap,
  `llms.txt`, het manifest;
- het gewicht per pagina op een gsm (waarschuwing boven 2,5 MB).

Het rapport komt in `qa/report.md`, een screenshot van elke scrollstap in `qa/shots/` (beide niet in git). Bekijk
de screenshots echt: de controle ziet geen lelijke uitsnede of een animatie die blijft hangen. 0 fouten is de norm;
los ook de waarschuwingen op, of noteer in `DESIGN.md` waarom niet.

- Sneller, zonder screenshots en zonder nieuwe build: `node tools/qa.mjs --no-shots`. Enkel enkele pagina's:
  `--only=/,/contact`. Een ander gewichtsbudget: `--budget=3`.
- Eén screenshot van een pagina of van een andere site: `npm run shot` (zie "Screenshots voor `/voorstel`").
- **Tekst op foto's en video** ziet axe niet (het kent de pixels achter de tekst niet). Daarvoor is
  `npm run contrast-media`: het zoekt elke tekst op een foto of video (ook de nav boven de hero), verbergt die, meet
  wat erachter ligt (het lichtste 5 %) en rekent het contrast uit, op vijf schermgroottes, en met ffmpeg ook voor
  een beeld om de 2 seconden van elke video. Rapport in `qa/contrast-media.md`; onder 4,5:1 is een fout. Een variant
  meten vóór je hem bouwt: `--css=werk/variant.css`. Draai het na elke wijziging aan een hero, band of kaart met beeld.
- Waarom niet het browserpaneel of de dev-server: verborgen vertraagt het paneel animaties tot een paar beelden per
  seconde, en Tailwind mist in dev soms klassen uit nieuw aangemaakte bestanden. `astro preview` draait in een
  agentsessie als achtergronddienst; stop hem met `npx astro preview stop`.

## Werkafspraken

- Na elke wijziging: `npm run build` moet slagen. Vóór je pusht: `npm run qa` zonder fouten en de screenshots
  bekeken. Na stap 5 van "Nieuwe klant" is pushen = live.
- Commit per logische wijziging, bericht in het Engels, kort en concreet.
- Beslissingen die afwijken van deze regels: noteer ze in `DESIGN.md` met datum en reden.
