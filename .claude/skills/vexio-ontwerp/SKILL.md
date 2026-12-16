---
name: vexio-ontwerp
description: Tweede fase van een nieuwe Vexio-site. Kiest smaak en referenties uit Eagle, meet de leidende referentie, schrijft het concept in één zin en kiest de BYQ-componenten, nav en gems met hun id's, en kleuren, lettertype, knoppen en beweging. Eindigt met een Ontwerpvoorstel in DESIGN.md plus artboards van elke paginasoort op desktop en gsm en het huisstijlblad. Bij een betalende klant of met het woord poort eerst twee stijlen uit twee Eagle-referenties om uit te kiezen, dan de volledige set, met een poort waar Nicolas goedkeurt of aanpassingen vraagt. Gebruik na vexio-intake of bij /vexio-ontwerp.
argument-hint: [leidend: <link of nummer>] [mood: <links>] [klant]
---

# Fase 2: ontwerp en voorstel

Onderdeel van de Vexio-pijplijn (zie `vexio-project`). Invoer: $ARGUMENTS

Vereist: `vexio-intake` is klaar ("Huidige site" in `DESIGN.md` is ingevuld). Deze fase kiest, tekent en legt vast;
ze bouwt de site niet. De poort in 4b gaat voor op "wacht niet op goedkeuring van een plan" uit de oorspronkelijke
skill, maar enkel in de pijplijn `klant`. De nummering volgt de oorspronkelijke skill.

## 4. Huisstijl

Vertrek van de zaak (CLAUDE.md, "Ontwerp"): een concept uit hun wereld, hun eigen merk behouden en sterker
uitgespeeld, en een compositie uit een leidende referentie. Geen vaste vormen of recepten; niets aan de vorm is
verboden als het uit het concept volgt. Kijk naar de best gelukte sites in `docs/smaak.md` als ijkpunt.

**1. Smaak en referenties (altijd).** CLAUDE.md, "Inspiratie".
1. Lees `docs/smaak.md`: wat Nicolas goed en slecht vond. Dat geldt voor elke keuze hierna.
2. Gaf Nicolas een referentie mee (`leidend:`, of gewoon een link of een nummer), dan is dat altijd de leidende
   referentie: kies geen andere, ook niet als het Eagle-blad iets beters lijkt te hebben. Open de site, maak een
   screenshot met `npm run mood -- <link>`. Een nummer slaat op het blad dat Nicolas al maakte in deze map
   (`werk/inspiratie/blad.png` en `keuze.json`): draai meteen `npm run inspiratie -- --mood=<nummer>,…`, vóór je een
   nieuw blad maakt, want een nieuw blad nummert opnieuw. Staat er geen blad, vraag dan de link. Zijn notitie
   erbij zegt wat je overneemt, en dat weegt het zwaarst: zet ze letterlijk in `mood.md` en in `DESIGN.md` onder
   "Inspiratie", en kijk de site er bij `--naast` (zie 5 in "Vergelijking") eerst tegen na. De typografie en de
   opbouw neem je altijd over (zie 6). Noemt hij er meer, dan is de eerste de leidende; de andere geven elk het detail
   dat hij erbij zegt, of zonder detail erbij secties om uit te kiezen.
   Ga dan naar 4 enkel om er details bij te zoeken.
3. Anders: maak een blad uit zijn Eagle-bibliotheek voor deze zaak: `npm run inspiratie -- --zaak=<soort zaak>`
   (slager, eetcafé, takeldienst, advocaat …). De tool zoekt de Eagle-map op in de tabel, verbreedt zelf als er te
   weinig sites zijn, en toont één site per sjabloonmaker. Staat de zaak niet in de tabel, voeg het woord toe aan
   `tools/lib/eagle-sectors.mjs` in de starter. Bekijk `werk/inspiratie/blad.png`.
4. Kies drie referenties, **de leidende eerst**: `npm run inspiratie -- --mood=4,2,7`. De leidende is de site waarvan
   de compositie (de opbouw van de hero, de volgorde en het ritme van de secties, het raster) het best past bij wat
   deze zaak moet vertellen en tonen, niet de mooiste. Kies bewust een compositie die geen vorige klant heeft (kijk
   naar `npm run compare`, en naar de leidende referentie onder "Inspiratie" in de `DESIGN.md` van de andere
   klanten: een site die al eens leidend was, kies je niet opnieuw, tenzij Nicolas ze zelf meegeeft). Gaf Nicolas `mood:`-links of beelden uit de wereld van de zaak mee, zet die erbij met
   `npm run mood -- <links>`.
5. Schrijf in `werk/mood/mood.md` per beeld wat je overneemt, en vat het samen in `DESIGN.md` onder "Inspiratie": de
   adressen, welke de leidende is en waarom, en wat je van elk neemt.
6. **Meet de leidende referentie:** `npm run referentie -- <link van de leidende> [<extra sites zonder detail>]`
   (een link naar een Framer- of Webflow-template of een Awwwards-pagina volgt de tool zelf naar de live site; een
   Dribbble- of Behance-shot is een beeld en geeft enkel een detail: CLAUDE.md, "Bronnen")
   (`--mood` toont de opdracht met de adressen uit Eagle; een cookiebalk verberg je met `--hide=`). Lees
   `werk/referentie/<site>.md` en neem over (CLAUDE.md, "Wat u overneemt"), ook als je de leidende zelf koos:
   - het lettertype, of de vrije look-alike die het rapport voorstelt (vergelijk twee kandidaten met
     `npm run font -- --specimen` naast `<site>-desktop.jpg`); een echte huisstijlletter van de zaak blijft voor de
     koppen;
   - de maten, gewichten, letterafstand en hoofdletters per rol: de voorgestelde tokens in `theme.css`, en `ui`,
     `shape` en de fijnregeling in `src/design.ts` en `theme.css`, binnen onze grenzen (lopende tekst ≥ 14px,
     knoptekst en labels ≥ 14px in gewone kast en ≥ 12px in hoofdletters, knoppen ≥ 48px hoog);
   - grotendeels de secties uit het rapport, in hun volgorde, vertaald naar de inhoud van de zaak; wat de zaak niet
     heeft, valt weg (niets verzinnen).
   Nooit hun teksten, foto's, logo, illustraties of kleuren: die zijn van de zaak.
Is Eagle niet bereikbaar, kies dan een leidende referentie met `npm run mood -- <link>` uit een site die je kent en
die past, en zeg het in je eindbericht.

**2. Het concept.** Schrijf de design read in één zin, met een concept uit de wereld van de zaak dat in de hele site
terugkomt en iets doet (de verfstreek over een raster bij de schilder, haken en prijskaartjes bij de slager, het
linnen en het bordeaux bij het restaurant). Draai `npm run compare` en bekijk `werk/vergelijk/blad.png`: de
nieuwe site moet niet lezen als een van de andere.

**3. Kleuren van de zaak** (CLAUDE.md, "Kleur en achtergrond"). Vertrek van hun kleuren uit de analyse en hun
huisstijl en uit hun foto's: behoud wat herkenbaar is, verbeter contrast en samenhang. Verschillen de foto's van de
oude site, volg dan de foto's: de site mag er totaal anders uitzien dan de oude, zolang ze bij hun beeld past. Kies
meteen het ritme van de banden: licht als basis, surface als tussenstap, de donkere merkkleur op hoogstens twee banden
(wat de zaak uniek maakt en de slot-CTA), alles uit hetzelfde palet; per band in `DESIGN.md` waarom. Wit is normaal: zuiver wit of een neutrale tint
net ernaast (`#FAFAFA`); crème, beige, warm grijs of donker enkel met een reden uit de zaak of het concept, in
`DESIGN.md`. De skill `design-taste-frontend` verbiedt zuiver wit:
die regel geldt hier niet, net als elke andere regel van die skill die botst met CLAUDE.md.

Schrijf dan de design read in één zin. Dan: het palet (zie 3), contrast gemeten voor elke combinatie (ook hover,
actief en tekst op foto's: die laatste met `npm run contrast-media`, zie 7), vloeiende displaymaten met `clamp()`,
één vormregel.

**Lettertype:** nooit Satoshi laten staan in Next level (dat is het lettertype van de starter, en dan lijken alle
Vexio-sites op elkaar). Neem het lettertype van de leidende referentie, of de look-alike uit `werk/referentie/`
(zie 6 hierboven). Enkel als dat niet lukt, volg "Lettertype" in CLAUDE.md: kies vanuit de design read en de sector, maak een shortlist
van drie (`npm run font -- --search "<woord>"`, dan `--check` en `--specimen` om te schiften en `--try` om ze op de
homepage te zien, desktop en gsm, in `werk/lettertype/`), en kies er één die geen andere klant heeft (`--check` zegt
het, of `grep -h -- "--font-" ~/Documents/Vexio/klanten/*/src/styles/theme.css`). Volg daarna "Na het installeren"
in CLAUDE.md: letterafstand van de koppen, breedtes in `ch`, ontbrekende tekens. Hoogstens twee families: een tekstletter
en eventueel een koplettertype, plus eventueel een monospace enkel voor knoppen en labels (`--mono`, zie verder). Installeer met `npm run font -- "<tekst>" [--display "<koppen>"]`, controleer de
Nederlandse tekens (’ “ ” € é ë), de cursief voor de nadruk en de gsm, en noteer keuze en reden in `DESIGN.md`. Ontbreekt
`tools/font.mjs` (oudere starter), neem het met `tools/lib/font-trial.mjs`, `tools/lib/glyphs.mjs` en de koppeling in
`Base.astro`, `og/og-image.html`, `tools/icons.mjs` en `tools/qa.mjs` over uit de lokale starter. In `Basis` blijft Satoshi.

Favicons en app-icons met `npm run icons` uit `mark.svg` (geen bruikbaar logo: `--letter=X`, in het gekozen
lettertype); daarna `npm run og`. Vul `DESIGN.md` in, met bovenaan de modus: `Next level`, of `Basis` als dat gevraagd is.
In `Basis` gelden de ingetogen regels uit CLAUDE.md: secties uit BYQ, geen gems.


## 4a. BYQ: kies de ingrediënten

Hier kies je de ingrediënten van het ontwerp, vóór het voorstel en de artboards: styles, nav, secties en gems, met hun
BYQ-id's. In deze fase bouw je niets in `src/`: je zoekt, leest de code van wat je kiest en noteert de id's. In
`vexio-bouw` (5) haal je ze op en pas je ze toe. Zo wordt het ontwerp getekend met wat er echt gebouwd wordt, en niet
met wat je er in gedachten bij hebt. Een Next level-voorstel zonder BYQ-id's per sectie en per gem is niet af.

Doel: een site die geen andere Vexio-klant heeft. Zoek altijd eerst met `includeImages: false` (thumbnails vreten
context) en een ruime `limit` (30), en haal pas daarna de volledige prompt op van wat je kiest.

1. **Styles:** `search_byq_styles` met de sfeer en de sector van de zaak. Haal één of twee systemen op
   (`get_byq_style`) als referentie voor schaal, ritme en beeldgebruik. De tokens blijven die van de klant.
2. **Navigatie:** nooit de Basis-nav van de starter laten staan (`hollow-navigation-bar-1`, de zwevende balk):
   elke Vexio-site die hem houdt, lijkt op alle andere. Volg "Navigatie" in CLAUDE.md: zoek op "navigation",
   "navbar", "header", "menu" plus wat bij de zaak past (fullscreen menu, transparant over de hero, logo in het
   midden, menu met contactgegevens…), maak een shortlist van drie en kies er één die geen andere klant heeft
   (`grep -m1 -o "BYQ.*" ~/Documents/Vexio/klanten/*/src/components/Nav.astro`).
   Het vervangen van `Nav.astro` zelf gebeurt in `vexio-bouw`. In `Basis` blijft de Basis-nav staan.
3. **Secties, naar de leidende referentie:** leg eerst de volgorde en het ritme van de secties vast zoals de
   leidende referentie ze heeft, vertaald naar wat deze zaak moet vertellen. Zoek dan per sectie een component die
   dezelfde compositie heeft (beschrijf wat de referentie doet: "split hero with oversized image", "numbered rows with
   hairlines", "full-bleed gallery with captions") en naar het concept. Past niets,
   bouw de sectie zelf naar de referentie, met de tokens van de klant. Daarnaast, per sectietype en op effect: hero, intro/statement, diensten, werkwijze,
   portfolio/galerij, cijfers, verhaal/over ons, referenties, FAQ, CTA, contact, footer; plus effecten zoals
   "hero met tekstmasker", "sticky beeldwissel", "curtain reveal", "expanding panels". Maak per sectie een
   shortlist van drie, kies met de vier vragen uit CLAUDE.md en haal dan `get_byq_component` op. Past er geen
   component, zoek een skelet met `search_byq_wireframes`.
   - **Secties met meerwaarde** (CLAUDE.md): zet er secties bij die de bezoeker helpen en die de huidige site mist
     (uren met vandaag, prijzen of "vanaf", werkwijze, werkgebied, dringend, bereikbaarheid, recensies, FAQ), met
     feiten die vaststaan; wat de zaak nog moet vertellen als `todo`. Noteer per sectie welke vraag ze beantwoordt.
   - **De gedeelde secties van de starter** (werkwijze, FAQ, contact, `Practical`) krijgen in Next level de vorm van
     een sectie uit de leidende referentie of een andere BYQ-component, niet die van de starter (CLAUDE.md, "Ontwerp";
     `npm run gems` toont welke klanten ze nog in de vorm van de starter hebben).
4. **Gems:** zoek per interactie (`Scroll`, `Hover`, `Move`, `Click`, `Loop`) en per effect: tekst-reveal,
   beeld-reveal, hover-preview, sticky scroll-story, teller, magnetische knop, gepind moment, galerij, cursor.
   Minstens acht verschillende gems over de site, elke pagina minstens twee, en elke gem heeft een functie: werk
   tonen, volgorde of voortgang, nadruk, vergelijking. Geen gem die enkel versiert. **Geen gem die al op een andere
   klantsite staat** (`npm run gems`; functionele zoals de fotoviewer mogen): kijk eerst welke beweging de leidende
   referentie zelf heeft, en bouw die na met een gem die nog nergens staat of met eigen code.
   Lees vóór je kiest de code van de gem (`get_byq_gem`), niet enkel de beschrijving:
   - Staat er `pin:` in (ScrollTrigger), dan pint hij vast, ook als de beschrijving het niet zegt
     (`scroll-path-draw-01`). Hoogstens één gepinde sectie per pagina.
   - Laat hij tekst blijvend gedimd of vervaagd staan (lage opacity, `blur`, grijs tot hij in focus komt), kies hem
     dan niet: die tekst haalt het contrast niet en axe geeft fouten in de QA (`focus-frame-text-01`,
     `scroll-progress-nav-01`). Dimmen mag enkel tijdens een overgang, met een leesbare eindtoestand.
   - Zet hij informatie achter wachten (één woord per paar seconden, een tekst die pas na een animatie leesbaar
     is), kies hem niet: het splitflapbord bij De Stoop toonde vijf leveropties één voor één, zes seconden per
     woord. Nicolas vond het traag en zonder meerwaarde; vijf labels in één oogopslag deden het beter.
5. **Afwisseling:** `npm run gems` toont welke gems en starter-secties de andere klanten al hebben, en
   `~/Documents/Vexio/klanten/*/DESIGN.md` hun componenten. Voor de nav en de gems is het geen voorkeur maar een
   regel (zie 2 en 4): `npm run qa` waarschuwt erbij. Voor de andere componenten: kies waar het kan iets anders, of
   zet het duidelijk anders in.
6. Noteer in `DESIGN.md` per sectie de BYQ-component en gems (met hun id's), en onder "Navigatie" welke nav en waarom.


## 4b. Ontwerpvoorstel: de tekst en de artboards

Het voorstel is twee dingen samen: de tekst in `DESIGN.md` **en** een canvas met artboards per pagina. Tot oktober
2026 was het enkel tekst, met de screenshots van de leidende referentie erbij — beelden van een ándere site. Daar kan
Nicolas geen ontwerp op beoordelen; bij de eerste klant vroeg hij terecht waarom er gebouwd werd voor hij het ontwerp
gezien had (Yure, 2026-10-26). Teken het ontwerp dus vóór de poort, niet erna.

**Bij een poort (klant, of demo met `poort`) gaat het voorstel in twee rondes:**

1. **Twee stijlen.** Werk twee varianten uit, elk vanuit een **andere leidende referentie uit Eagle** (of de
   referentie die Nicolas meegaf als A, en een tweede uit Eagle als B). Niet één variant "vanuit jezelf": je eigen
   gemiddelde is wat de sites vlakker maakte (`docs/smaak.md`). Kies twee referenties met een duidelijk andere
   compositie en typografie: A de veilige, die het best past bij wat de zaak moet vertellen, B de gedurfde (grotere
   typografie, meer beweging, een andere opbouw van de hero). Meet beide: `npm run referentie -- <A> <B>` (een herbruikbare Vexio-demo als `github:<repo>`, zie
   CLAUDE.md, "Bronnen").
   - **Gelijk in beide:** het concept uit de wereld van de zaak, de kleuren uit hun foto's en huisstijl, de inhoud.
     Zo vergelijkt Nicolas de vorm, niet twee verhalen.
   - **Per variant verschillend:** lettertype, maten en hoofdletters, `ui` en `shape`, nav, hovers, de opbouw van de
     hero en de volgorde van de secties, zoals de eigen referentie ze heeft.
   - **Wat je toont, per variant:** de homepage op desktop en op gsm, als artboards naast elkaar op één canvas
     (A links, B rechts), en een huisstijlblad: zet de tokens van die variant in `theme.css` en `src/design.ts`,
     installeer het lettertype en draai `npm run huisstijl -- --variant=a --no-serve` (dan `b`). Zet boven elke
     variant de naam van haar referentie (met adres) en één zin wat haar anders maakt.
   - **In `DESIGN.md`**, onder "Ontwerpvoorstel": beide varianten met hun referentie, lettertype, `ui`, `shape`, nav
     en opbouw, en welke je zelf aanraadt en waarom: twee varianten zijn geen manier om zelf niet te kiezen.
   - **Stop**, en vraag Nicolas te kiezen. Hij mag ook mengen ("de hero van A, de knoppen van B"): noteer dan wat van
     welke komt.
2. **De gekozen stijl volledig.** Zet de tokens van de gekozen (of gemengde) variant definitief in `theme.css` en
   `src/design.ts`, en werk de volledige set artboards uit (zie 2 hieronder): elke paginasoort op desktop en gsm, en
   het huisstijlblad opnieuw (`npm run huisstijl`). Leg die voor zoals hieronder bij "De poort", tot Nicolas akkoord
   geeft.

Zonder poort (een gewone demo) kies je zelf één leidende referentie en ga je meteen door: daar is geen tweede ronde.

**1. De tekst**, bovenaan `DESIGN.md`, onder de kop "Ontwerpvoorstel" met de datum:

- de design read in één zin;
- de leidende referentie (adres, waarom die) en wat je van haar overneemt; de andere twee, elk met het ene detail;
- het palet met contrast per combinatie, en per kleurband waarom;
- lettertype, `ui` en `shape`, beweging van knoppen en links, paginaovergang en `hero`, elk met één zin reden;
- de paginalijst en per pagina de volgorde van de secties, met wat uit de leidende referentie komt, wat wegvalt
  omdat de zaak er geen inhoud voor heeft, en welke secties met meerwaarde erbij komen (met de vraag die ze
  beantwoorden);
- per sectie de BYQ-component en per pagina de gems, met hun id's, en de gekozen nav (4a);
- wat nog na te vragen is bij de zaak;
- de link naar het canvas, als `Artboards: <link>` met de datum.

Stuur `werk/mood/blad.png` (`npm run mood`) en de screenshot van de leidende referentie uit `werk/referentie/` erbij
als context, maar ze vervangen de artboards niet: dat zijn beelden van een andere site. Er zijn geen vaste
ontwerprichtingen om uit te kiezen: het voorstel is het concept met de leidende referentie, de kleuren, de typografie
en de artboards.

**2. De artboards.** Eén canvas, met **elke paginasoort van de site op desktop (1440 px) en op gsm (390 px)**,
naast elkaar:

- **Huisstijl:** het palet met de gemeten contrasten, de typeschaal per rol (h1, sectiekop, h3, lopende tekst,
  navlink, knop, label) met maat, gewicht en letterafstand, en de knoppen in de stem en de vorm van de klant
  (`ui`, `shape`), in rust en op hover. Zet de tokens eerst in `theme.css` en `src/design.ts` en draai
  `npm run huisstijl`: stuur `werk/huisstijl/huisstijl-desktop.png` en `-mobiel.png` mee bij de poort.
- **Elke paginasoort**, volledig, van nav tot slot-CTA en footer, op desktop én op gsm (de nav dicht; één extra
  gsm-artboard met het menu open). Een paginasoort is een opbouw: de home, contact, een dienstpagina, een
  projectindex, een projectpagina, de menukaart, over ons. Pagina's met dezelfde opbouw (vijf dienstpagina's) zijn
  één soort: teken er één, met de echte inhoud van de belangrijkste, en zet eronder de lijst van de pagina's die
  dezelfde vorm krijgen. Privacy en 404 volgen de huisstijl en hoeven geen artboard.
- Zet per paginasoort de desktop- en de gsm-artboard naast elkaar, met de naam van de pagina erboven, zodat
  Nicolas per pagina beide ziet en per pagina kan reageren.

Teken ze in de **echte** tokens van de klant (`src/styles/theme.css`, `src/design.ts`), het echte lettertype uit
`public/fonts/` en de echte foto's uit `src/assets/`. Geen neutrale mockupstijl, geen grijze blokjes, geen Lorem:
anders beoordeelt Nicolas iets anders dan wat er gebouwd wordt. Wat de zaak nog moet aanleveren, zet je op de artboard
als `todo`, zoals in de demo: als beschrijving van wat er komt, nooit als verzonnen feit.

**3. De artboards tonen de ambitie van de modus.** Nicolas' eerste reactie op de artboards van Yure was dat het
ontwerp "zeer basis" was, terwijl hij voor architectuur next level verwachtte. Artboards maken dat zichtbaar vóór de
bouw in plaats van erna, maar ze lossen het niet vanzelf op: teken wat je écht wil bouwen. In `Next level` is dat een
compositie die durft — grote vloeiende typografie, beeld in de hoofdrol, en de BYQ-componenten en gems die je in 4a koos (noteer de id bij de artboard; `vexio-bouw` bouwt er rechtstreeks mee). Een gem teken je als het beeld dat hij oplevert, met één
regel eronder wat er beweegt. De ontwerpregels in CLAUDE.md zijn ondergrenzen — contrast, knophoogte, één primaire
actie — en geen stijl: een artboard die enkel aan de ondergrenzen voldoet, is te basis. In `Basis` toont de artboard
wat `Basis` is, en niet meer.

Beweging teken je niet, die kies je op het proefblad. Draai `npm run motion` met de gekozen tokens en het gekozen
lettertype, kies daar de knop, de link, de pijl, de paginaovergang en het gewicht van de iconen (zie `vexio-bouw`, 6),
zet de keuze met haar reden in het voorstel en stuur `werk/beweging/proefblad.png` mee. Zo is ook de beweging
beoordeeld vóór de poort, en niet pas in de bouw.

**4. Twijfel je binnen de gekozen stijl,** zet dan op het canvas van ronde 2 twee hero-varianten (of twee paletten)
naast elkaar, elk met een label en één regel wat het verschil is, en zeg welke je aanraadt en waarom. `docs/smaak.md`:
hij beslist sneller op beeld dan op uitleg.

**5. De artboards zijn de maat voor de bouw.** De link onder het Ontwerpvoorstel is de overdracht: `vexio-bouw` bouwt
ertegen en `vexio-qa` legt de gebouwde pagina's ernaast. Wijkt een gebouwde pagina af van haar artboard, dan noteer je
dat met de reden bij de uitzonderingen in `DESIGN.md`, op dezelfde plek als een afwijking van het voorstel.

### Het canvas maken

Een canvas met artboards is een Artifact uit het Artifact-type **Design**. Werk in een eigen map in je scratchpad.

1. `Artifact` met `action: "quickstart"` en `intent: "design"`. Het antwoord geeft de `type_url` van het type. De
   design systems van het account gebruik je niet: de huisstijl van de klant staat in `src/styles/theme.css` en
   `src/design.ts`, en dat is de bron (`design_systems: false` laat ze weg).
2. Eén publish-call met die `type_url`, een `title` (de naam van de zaak) en `auto_open: "after_first_write"`, zonder
   bestanden. Het antwoord bevat de volledige instructies van het type — lees ze, die gaan voor op wat hier staat —
   en de `url` van het nieuwe canvas. Dat is de link voor `DESIGN.md`.
3. De inhoud zijn je eigen bestanden onder `project/`: `project/canvas.json` is de index, met per artboard zijn kader
   (`x`, `y`, `w`, `h`) op het canvas, en `project/<Naam>.dc.html` is één artboard. `Main.dc.html` is de eerste. Een
   pagina-artboard krijgt `"expand": "fill"` en een vloeiende opmaak. Publiceer `canvas.json` samen met de eerste
   artboard naar de `url` van het canvas, de rest in één of enkele calls daarna.
4. **Foto's en lettertypes gaan als assets:** `action: "publish"` met `asset: true` en `file_paths` (tot 25 per call).
   Het antwoord geeft per bestand een `/_blob/<id>`-url, die je letterlijk in de html zet. Verklein de foto's eerst:
   1500 px breed is ruim genoeg en scheelt een factor tien.
5. **Lettertypes:** een stylesheet mag enkel van Google Fonts komen. Een Google-letter (Jost, Barlow …) haal je dus
   met een `<link>` in `<helmet>`. Een Fontshare-letter (Erode, Switzer, Gambetta …) bestaat daar niet: upload de
   `.woff2` uit `public/fonts/` als asset en zet er een `@font-face` op met de `/_blob/`-url. Zo ziet de artboard
   eruit als de echte site.

**De poort** hangt af van de pijplijn die bovenaan `DESIGN.md` staat (**Pijplijn:**):

- `demo` **met** het woord `poort` in de invoer (`**Poort:** ja` bovenaan `DESIGN.md`): zoals `klant` hieronder,
  met de twee stijlen en daarna alle artboards en het huisstijlblad, en stop. Na het akkoord gaan bouw en QA door
  zoals bij een demo.
- `demo`: geen poort, dus geen artboards nodig. Noteer het voorstel in `DESIGN.md` en ga door naar `vexio-bouw`: bij
  een demo is de gebouwde site zelf het voorstel, en Nicolas ziet ze bij de oplevering. Teken er enkel één waar je er
  zelf iets aan hebt (twee hero-varianten waar je niet uit raakt, een paginasoort die je moeilijk voor je ziet), en
  zet de link er dan ook bij. Laat een demo er nooit op wachten.
- `klant`: **stop twee keer.** Eerst na de twee stijlen (ronde 1): het canvas met beide homepages op desktop en gsm
  en de twee huisstijlbladen, en wacht op zijn keuze. Dan na de volledige set (ronde 2): stuur Nicolas het voorstel
  met de link naar het canvas, het huisstijlblad en het proefblad, en wacht op zijn akkoord of correcties. Bouw niets. Zijn opmerkingen gaan meestal per pagina of per
  sectie ("hero groter", "andere foto in de tweede sectie", "de werkwijze op gsm te lang"): werk de betrokken
  artboards (desktop en gsm), het voorstel en waar nodig de tokens en het huisstijlblad bij, zeg per opmerking wat
  je veranderde, en leg het opnieuw voor. Herhaal tot hij akkoord geeft. Een algemene smaakregel uit zijn feedback
  komt in `docs/smaak.md` van de starter. Zet bij
  akkoord de regel `Akkoord Nicolas: <datum>` onder het voorstel; pas dan mag `vexio-bouw` beginnen. Vraag niet "zal
  ik doorgaan?" in dezelfde beurt: lever het voorstel en eindig.
