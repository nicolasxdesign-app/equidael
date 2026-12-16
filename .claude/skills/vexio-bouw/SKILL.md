---
name: vexio-bouw
description: Derde fase van een nieuwe Vexio-site. Bouwt de site naar het Ontwerpvoorstel in DESIGN.md met BYQ-componenten en gems, tokens en content collections, tot een volledige build. Bij een betalende klant pas na akkoord van Nicolas op het voorstel. Gebruik na vexio-ontwerp of bij /vexio-bouw.
argument-hint: [klant] [extra wensen]
---

# Fase 3: bouw

Onderdeel van de Vexio-pijplijn (zie `vexio-project`). Invoer: $ARGUMENTS

Vereist: een "Ontwerpvoorstel" in `DESIGN.md`. In de pijplijn `klant` moet daaronder `Akkoord Nicolas: <datum>`
staan; staat die regel er niet, stop dan en vraag om het akkoord. Begin bij een betalende klant in een verse sessie:
`DESIGN.md` is de overdracht, niet het gesprek van de vorige fase.

Het voorstel bevat de BYQ-keuzes met hun id's (4a). Ontbreken ze, ga dan eerst terug naar 4a in `vexio-ontwerp`.

**Laad de skill `design-taste-frontend`** en volg hem waar hij niet botst met CLAUDE.md. Doe dat ook in een verse
sessie: hij is dan niet vanzelf geladen.

**Het voorstel is het vertrekpunt, geen plafond.** Het ontwerp ontstond op artboards, zonder echte beweging, echte
componenten of foto's op schaal. Zie je tijdens het bouwen dat het beter kan (een sterker ritme, een gem die meer doet,
een hero die groter mag), verbeter het dan, zolang het concept, het palet en de typografie van het voorstel blijven
staan. Noteer elke verbetering onder "Afwijkingen van het voorstel", met de reden. Wat het concept, het palet of de
leidende referentie zelf zou veranderen, leg je eerst voor aan Nicolas (pijplijn `klant`) of noteer je (pijplijn
`demo`). Gebruik `npm run motion`, `npm run compare` en `npm run inspiratie -- --naast` al tijdens het bouwen, niet pas
bij de QA: zo schaaf je het ontwerp bij tot het op niveau is.

Bouw naar het voorstel. Wijk je af (een component past niet, een gem werkt niet), noteer het onder "Afwijkingen van
het voorstel" in `DESIGN.md`, met de reden. Eindig met een `npm run build` zonder fouten en ga naar `vexio-qa`. Zelf
`npm run qa` draaien tijdens het bouwen mag; de eigenlijke review is aan `vexio-qa`. De nummering (5 en 6) volgt de
oorspronkelijke skill.

## 5. BYQ: de gekozen onderdelen ophalen en overnemen

De keuzes zelf (styles, nav, secties en gems, met hun BYQ-id's) zijn gemaakt in `vexio-ontwerp` (4a) en staan in het
Ontwerpvoorstel in `DESIGN.md`. Hier haal je ze op en bouw je ze. Ontbreken de id's, of past een gekozen component of
gem toch niet, volg dan de werkwijze van 4a (zoeken met `includeImages: false` en een ruime `limit`, de code van een
gem lezen vóór je kiest) en noteer de wijziging onder "Afwijkingen van het voorstel".

Bouw elke pagina naar haar artboard, op desktop én op gsm: de gsm-artboards zijn even goed het ontwerp als de
desktop. Drie dingen die QA nakijkt, en die je dus meteen goed doet:
- **Secties met meerwaarde** uit het voorstel (CLAUDE.md), met feiten die vaststaan en hun bron; wat de zaak nog moet
  vertellen als `todo` in een demo, als vraag aan Nicolas bij een klant.
- **De gedeelde secties van de starter** (werkwijze, FAQ, contact, `Practical`) in de vorm uit het voorstel, niet die
  van de starter: pas het bestand aan, houd gegevens en gedrag (`site.config.ts`, het formulier, `faqPage()`), en
  vervang de BYQ-id in de kop.
- **Geen gem die al op een andere klantsite staat** (`npm run gems`; functionele zoals de fotoviewer mogen). Moet je
  een gem vervangen, kies er een die nog nergens staat, of bouw de beweging van de leidende referentie zelf na.

1. **Navigatie:** vervang `Nav.astro` door de nav uit het voorstel en houd de
   gegevens uit `navModel()` (`src/lib/nav.ts`) en het gsm-menu uit `src/scripts/menu.ts`. Zet de BYQ-id in de kop
   van `Nav.astro`; `npm run qa` waarschuwt als het toch de Basis-nav is of die van een andere klant. Ontbreken die
   twee bestanden (oudere starter), neem ze over uit de lokale starter. In `Basis` blijft de Basis-nav staan.
2. **Overnemen:** de structuur van de component, nooit de stijl (tokens uit `theme.css`). Gem-beweging verbatim
   (timings, easing, triggers). Elk bestand begint met een herkomstblok: BYQ-id, wat behouden, wat veranderd.
   Onder `prefers-reduced-motion` een statische eindtoestand; cursor-effecten enkel met een muis
   (`(hover: hover) and (pointer: fine)`). Zonder JavaScript staat alle tekst er. Een gem die op hover werkt, krijgt
   op touch een tik (`pointerType`): daar duurt een hover maar zolang de vinger.
   Iconen in de component (Lucide, Heroicons, losse SVG's) worden hun Phosphor-equivalent via `ui/Icon.astro`
   (`<Icon name="map-pin" />`, CLAUDE.md "Iconen"): één set per site. Decoratieve iconen gaan weg.

## 6. Bouwen

- Pagina's volgens de zaak: wat de oude site heeft plus wat een bezoeker zoekt (meestal home, diensten, realisaties
  met filter en lightbox, over ons, contact, privacy, 404).
- Inhoud die wijzigt in content collections, met een `order`-veld (de `file()`-loader bewaart de volgorde niet).
- Astro `<Image>`/`<Picture>` met kloppende `sizes`, ook voor staande uitsneden van liggende foto's
  (`(orientation: portrait) 190vh, 100vw`).
- Volg "SEO en GEO" in CLAUDE.md. Structured data, `robots.txt` en `llms.txt` komen vanzelf uit `site.config.ts`.
  Per pagina een title van max 60 tekens met de plaatsnaam, een omschrijving van 70 tot 160 tekens, en elke pagina
  en sectie begint met een zin die op zichzelf de vraag beantwoordt (wie, wat, waar). Dienst- en projectpagina's
  krijgen `image` (eigen linkvoorbeeld) en `schema={[service(…)]}`. Linkvoorbeeld: `og/og-image.html` invullen en
  `npm run og` (in demo vanzelf met label). WhatsApp kun je zelf niet testen: controleer de og-tags in `dist/` en
  vraag Nicolas in het eindbericht de link in WhatsApp naar zichzelf te sturen. En `_redirects` voor elke oude URL
  (met en zonder slash).
- Teksten in het Vlaams, altijd "u", concreet, zonder gedachtestreepjes, en niets verzonnen. Wettelijke feiten
  (chipplicht, vergunningen, premies) eerst nakijken bij de overheid, vóór ze in een FAQ komen.
- Hero op gsm: staat er veel op de foto (label, kop, knop, rijen), dan bedekt het verloop de foto helemaal. Geef de
  foto op gsm een eigen blok met kop en knop, en zet de rest eronder.
- **Hero:** tekst op de foto met een verloop eronder kan, en tekst naast of boven het beeld ook: redactioneel (de kop
  op een effen achtergrond, het beeld breed en vrij eronder, zoals BYQ `reforma-hero-5` bij De Stoop), gesplitst
  (tekst op een effen paneel naast het beeld) of een effen tegel. Twijfel je, maak mockups van de opties op de echte
  pagina's en laat Nicolas kiezen. Moet de klant zelf kiezen, bouw de versies dan achter één instelling in
  `site.config.ts` (bij De Stoop `heroStyle`). `main` toont de ene, een branch de andere: elke branch krijgt op
  Cloudflare Pages een eigen voorbeeldlink.
- **Tekst op beeld** (een hero, of een band met een eigen kleurlaag zoals een slot-CTA): een verloop onder de tekst,
  nooit een wolk enkel achter het tekstblok (dat past niet). Meet hem met `npm run contrast-media`.
- **Footer:** de creditlink "Website door Vexio" naar https://www.vexio.be blijft staan, ook in een eigen footer
  (in de starter `ui.madeBy`, in de taal van de pagina). `npm run qa` waarschuwt als hij ontbreekt.
- **Eyebrows:** enkel tekst. Nooit een streepje, lijntje of bolletje ervoor: dat is herkenbaar AI-design en voor
  Nicolas een no-go.
- **Slot-CTA:** één component voor de afsluitende band, op elke pagina dezelfde vorm (breedte, beeld, opbouw), altijd
  de laatste sectie voor de footer, de kop op een brede maat (twee regels, geen vier). Bij De Stoop was de ene band
  ingekaderd met een foto en de andere volle breedte met een video: dat zag Nicolas meteen.
- **Stem en vorm van de knoppen:** kies samen met het lettertype en de beweging `ui` (sentence, compact, caps of
  mono) en `shape` (plain, pill, pill-icon, split of ring) in `src/design.ts` (CLAUDE.md, "Knoppen en labels"). In
  Next level nooit `sentence`: 18px bold in gewone kast maakt elke site gelijk, ook met een eigen lettertype. Bekijk
  ze op het proefblad (`npm run motion`, "Knoppen en labels" en "Knopvormen"), regel de maat fijn in `theme.css`
  (14 tot 18px; in hoofdletters vanaf 12px, zoals de referentie), en gebruik `.ui-button` en `.ui-label` in een eigen nav of sectie. `mono` vraagt een eigen
  monospace: `npm run font -- "<tekst>" [--display "<koppen>"] --mono "<mono>"`. Leg de keuze vast in `DESIGN.md`.
- **Iconen:** kies het gewicht in `src/design.ts` (`icons`: thin, light, regular, bold, fill of duotone) bij het
  concept en het lettertype, en bekijk ze op het proefblad (`npm run motion`, "Iconen"). `thin` enkel op iconen van 24 px of
  groter. Leg de keuze vast in `DESIGN.md`.
- **Knoppen en links:** kies per klant een eigen combinatie in `src/design.ts` (knop, link, pijl; CLAUDE.md,
  "Beweging van knoppen en links"). Draai `npm run motion`, bekijk `werk/beweging/proefblad.png`, en kies wat bij de
  zaak past en wat geen vorige klant heeft (`npm run qa` waarschuwt). Niet de oude `roll` + `draw` + `shoot`: die
  hebben al zeven sites. "8% donkerder" (`basis`) vond Nicolas matig voor Next level. `ui/Button.astro` volgt de keuze
  vanzelf; tekstlinks en de kleine links (telefoon en e-mail in het menu, footerlinks, downloads) krijgen
  `.link-motion`, pijlen `.arrow-motion`, de nav-CTA, een submit en een knop in een kaart `.btn-motion` (de kaart
  `.motion-host`). Leg de keuze en de reden vast in `DESIGN.md`.
- **Paginaovergang:** kies `page` in `src/design.ts` naar de zaak en het concept (CLAUDE.md, "Paginaovergangen"):
  rustig (`fade`, `scale`) waar bezoekers snel iets zoeken, meer karakter (`curtain`, `columns`, `wipe`, `iris`) waar
  beleving telt. `title` enkel bij hoogstens vijf pagina's. Probeer ze op het
  proefblad (`npm run motion`, onderaan “Tussen pagina's”), en leg de keuze en de reden vast in `DESIGN.md` onder
  “Beweging”. Bij `curtain`, `columns` of `title` een eigen `--page-curtain` in `theme.css` als ink niet bij de zaak past
  (een merkkleur, geen accent als vlakvulling).
- **Eén binnenkomst per pagina:** kies `hero` in `src/design.ts` (CLAUDE.md, "Paginaovergangen"). Standaard `still`:
  het eerste scherm staat er meteen, de paginaovergang is de binnenkomst, en enkel wat lager staat speelt zijn
  entrance bij het scrollen. `intro` enkel als de intro iets vertelt; die speelt dan alleen bij een rechtstreeks
  bezoek. Elke gem of GSAP-intro in het eerste scherm (SplitText-kop, hero die binnenschuift) begint met
  `if (!heroIntro()) return;` (uit `src/scripts/motion.ts`), zodat hij bij `still` en na een overgang op zijn
  eindstand staat. Zonder dat duurde het bij Takeldienst 1,8 s van klik tot leesbare kop, met 0,6 s.
- **Moderne webplatform-API's:** vóór je een interactief onderdeel bouwt of uit een gem overneemt (gsm-menu,
  fotoviewer, dialoog, tooltip, uitklapper, tabs, formuliervalidatie, scroll- of entry-animatie), vraag je de gids op
  bij Modern Web Guidance (van de Chrome-, Edge-, Firefox- en MDN-teams):
  `npx modern-web-guidance@latest search "<onderwerp>"`, dan `npx modern-web-guidance@latest retrieve <id>`. Volg
  die: liever `<dialog>`, de Popover API, `details`/`summary`, `:user-invalid`, `text-wrap: balance` of een
  scroll-driven animation dan eigen JavaScript, met de terugval die de gids geeft waar Safari of Firefox het nog
  niet kan. De beweging van een gem (timings, easing) blijft verbatim. Na de build:
  `npx modern-web-guidance@latest legacy-scan src` en los op wat klopt volgens de "Keep/Drop"-regels die hij toont.
- **Valkuilen uit CLAUDE.md** (Modus → Valkuilen) gelden vanaf de eerste versie: een teller in procent of em, een
  foto in een hoverlaag vooraf geladen, dunne lijnen (hamburger) op hele pixels.
- **Demo** (standaard): volg "Demo / cold mail" uit CLAUDE.md: `demo: true`, `demoUrl` = `https://<repo>.pages.dev`,
  het todo-patroon, `/voorstel` invullen: het blok "Per demo" (voornaam van de zaakvoerder, domein, datum,
  `madeWith` en `sources` eerlijk: eigen foto's of sfeerbeelden, vier concrete verbeterpunten, het geadviseerde plan
  met de reden: Business als er projecten, kaarten of prijzen wijzigen, anders Starter) en de drie screenshots in
  `src/assets/voorstel/` met `npm run shot` (zie CLAUDE.md). Geeft QA een verschil met vexio-website, neem dan de
  nieuwe prijzen en vragen over in `src/data/vexio.ts`. Daarna de mail als `mail-<klant>.md` (“en foto’s” enkel als het hun foto's zijn), met de link naar `/voorstel?bron=mail`. Maak altijd ook de QR-code voor de flyer: `npm run qr` (de demo met
  `?bron=flyer`, als SVG voor de drukker en PNG, in `werk/flyer/`). Controleer dat `demoUrl` in `site.config.ts`
  klopt (`https://<repo>.pages.dev`) en dat de QR-code die opent: lees hem terug van de PNG (met `zbarimg` als dat
  er is), anders zeg je in het eindbericht dat Nicolas hem met zijn gsm moet scannen voor het drukken. Het plan komt in
  `DESIGN.md`; wacht niet op akkoord. Is de zaak een eenmanszaak, of staan er enkel persoonlijke adressen
  (naam@zaak.be), zeg dan in je eindbericht dat bellen vóór mailen veiliger is (opt-in-regels voor natuurlijke
  personen).
- **Met `klant`:** geen demomodus. Volg "Nieuwe klant" in CLAUDE.md; formulier, Turnstile en livegang horen bij de
  checklist en gebeuren pas na akkoord van Nicolas.

