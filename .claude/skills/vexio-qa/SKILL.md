---
name: vexio-qa
description: Vierde fase van een nieuwe Vexio-site. Controleert de gebouwde site onafhankelijk (npm run qa, contrast-media, screenshots, vergelijking met de leidende referentie, docs/smaak.md) en levert op. Bij een betalende klant in een verse sessie die rapporteert in werk/review.md. Gebruik na vexio-bouw of bij /vexio-qa.
argument-hint: [klant]
---

# Fase 4: QA en oplevering

Onderdeel van de Vexio-pijplijn (zie `vexio-project`). Invoer: $ARGUMENTS

Vereist: een gebouwde site (`npm run build` slaagt) en een Ontwerpvoorstel in `DESIGN.md`. De nummering (7 en 8)
volgt de oorspronkelijke skill. Welke pijplijn geldt, staat bovenaan `DESIGN.md` (**Pijplijn:**).

**Pijplijn `demo`:** zoals voorheen. Controleer en verbeter zelf tot alles klopt (7) en lever op (8).

**Pijplijn `klant`:** jij bent niet de bouwer.
- Begin in een verse sessie. Lees `DESIGN.md` (vooral het Ontwerpvoorstel en de afwijkingen), `docs/smaak.md` en wat
  `dist/` en de screenshots tonen, niet de redenering van de bouwsessie. Een bouwer die zichzelf nakijkt, leest zijn
  eigen bedoeling in het resultaat.
- Voer 7.1 tot 7.6 uit, maar los ontwerpkeuzes niet zelf op. Schrijf wat je vindt naar `werk/review.md`, in vier
  lijstjes: fouten, waarschuwingen, afwijkingen van het Ontwerpvoorstel, schendingen van `docs/smaak.md`. Per punt de
  pagina, de breedte en het bestand. Triviale fouten (een typfout, een ontbrekende `alt`) herstel je wel meteen en
  noteer je erbij.
- De bouwer verwerkt de lijst. Daarna controleer je opnieuw, tot de lijsten leeg zijn.
- Pas dan de oplevering (8). Nicolas bekijkt de preview en keurt goed vóór er naar `main` gepusht wordt.

## 7. QA op de productiebuild

1. `npm run qa` (zie "Controle" in CLAUDE.md): axe na het scrollen en met reduced motion, JS-fouten, links en
   ankers, horizontale scroll (ook op 320, 768, 1024 en 1280 px, en tekst die uit een vaste nav loopt), het
   gsm-menu, TODO's, gedachtestreepjes, gewicht, of de nav eigen is aan deze klant, en een screenshot per scrollstap
   in `qa/shots/`. Doel: 0 fouten, en de waarschuwingen opgelost of verklaard in `DESIGN.md`. Een waarschuwing over
   de nav los je op, die verklaar je niet weg.
2. `npm run contrast-media`: alle tekst op foto's en video ≥ 4,5:1, over elk beeld van een video (ffmpeg). 0 fouten.
   Ontbreekt het script (oudere starter), neem `tools/contrast-media.mjs` over uit de lokale starter.
3. Bekijk de screenshots echt, desktop en gsm: uitsnedes, leesbaarheid op foto's, animaties die blijven hangen,
   witruimte, ritme. Verbeter wat niet op bureauniveau is. Bekijk ook 320, 768, 1024 en 1280 px, niet enkel 390 en
   1440: tussen 991 en 1280 px wordt een layout vaak krap (bij De Stoop brak de homekop op "Where" alleen).
4. Test daarna zelf wat eigen is aan deze site: filters, lightbox, voor/na, formulier (in demo: de uitleg),
   toetsenbordfocus, en elke gem met muis én tik (puppeteer `tap` op de gsm-viewport), gepinde secties op gsm en met
   reduced motion. Ook: de hover van knoppen en links (vulling en lijn), een hoverlaag met foto bij de allereerste
   hover, tellers die na een resize nog op hun cijfer staan, en de hamburger ingezoomd op een 1x-scherm (beide
   lijnen even dik). En de paginaovergang: een paar keer na elkaar naar een andere pagina, op desktop en gsm, via de
   nav, via het menu, via een link met #anker en met de terugknop: nooit twee pagina's tegelijk in beeld, geen sluier
   die blijft hangen, geen fout "duplicate view-transition-name". Met puppeteer-core en `tools/lib/browser.mjs` gaat
   dat in een paar regels.
4b. **Naast de artboards.** Staat er een canvas in `DESIGN.md` (`Artboards:`), leg dan per paginasoort de gebouwde
   pagina naast haar artboard, op desktop en op gsm (`npm run shot -- /<pagina> werk/qa/<pagina>-desktop.jpg
   --desktop` en zonder `--desktop` voor gsm). Een afwijking zonder notitie onder "Afwijkingen van het voorstel" is
   een bevinding.
5. **Naast de referenties.** `npm run inspiratie -- --naast` zet de homepage (uit `dist/`) naast de referenties,
   de leidende eerst: `werk/inspiratie/naast.png`. Schrijf in `DESIGN.md` onder "Vergelijking":
   - de **compositie en typografie** naast de leidende referentie: klopt de opbouw van de hero, de volgorde en het
     ritme van de secties, het raster? Staan lettertype, maten en hoofdletters zoals in `werk/referentie/<site>.md`?
     Waar wijkt de site af zonder reden?
   - de vijf grootste verschillen in **afwerking**: typografie (maat, contrast tussen kop en tekst, letterafstand),
     witruimte, beeldgebruik (grootte, uitsnede), details (lijnen, randen, kleine labels), beweging;
   - **minstens drie aanpassingen** die je daarna echt deed, met wat er veranderde. "Bewust zo gelaten" mag, met de
     reden, maar telt niet mee.
   Kwam de leidende referentie niet uit Eagle (een link via `leidend:`), dan toont `--naast` enkel de Eagle-keuzes:
   leg dan zelf `werk/mood/` naast een screenshot van de homepage (`npm run shot -- / werk/eigen.jpg --desktop`).
   Gebruik daarbij de skill `design-critique` of `design-taste-frontend` als die beschikbaar is (waar die botst met
   CLAUDE.md, wint CLAUDE.md). Niet: de identiteit van de referentie overnemen.
6. **Zelfreview tegen `docs/smaak.md`** en Nicolas' eerste feedback (De Stoop, oktober 2026), vóór je oplevert: geen streepje voor een
   eyebrow; alle slot-CTA's dezelfde vorm; knoppen en links met de rijke beweging,
   ook telefoon en e-mail; geen gem die laat wachten; tellers, hoverfoto's en hamburger zoals in punt 4; geen krappe
   layout op 320 tot 1280 px. Wat je hier nog vindt, vindt hij ook.
7. Geen `tools/qa.mjs` (oudere starter)? Doe hetzelfde met puppeteer-core en axe-core in `werk/` (buiten git).
   Nooit via het verborgen browserpaneel (animaties lopen er op een paar beelden per seconde) en nooit op de
   dev-server (Tailwind mist er soms klassen).

Herhaal tot alles klopt.

**Vergelijk voor de oplevering:** `npm run compare` opnieuw. Leest de nieuwe site op het blad als een van de
andere (zelfde opbouw van de hero, zelfde ritme, zelfde soort beeld), pas dan eerst de hero en de banden aan.

## 8. Oplevering

- Commit per logische stap op `nieuwe-site`, met berichten in het Engels.
- Eindbericht:
  - wat er per pagina gebouwd is;
  - welke nav (BYQ-id) en welk lettertype, telkens met de reden, en welke BYQ-componenten en gems waar zitten;
  - de drie referenties uit Eagle (met adres), welke de leidende is en waarom, en wat je van elk nam; stuur
    `werk/inspiratie/blad.png` (met de nummers) en `werk/inspiratie/naast.png` mee, en zeg: "Liever een andere
    leidende? Geef het nummer, dan bouw ik de hero en het ritme daarnaar." Kiest Nicolas er een, doe dat dan in een
    correctieronde;
  - de kleuren van de zaak (zoals hun huidige site ze heeft) en wat je ervan maakte;
  - wat nog na te vragen is bij de zaak;
  - waar de mail staat, en waar de QR-code voor de flyer staat (`werk/flyer/`, SVG en PNG), met het adres waar hij
    naartoe gaat; stuur de PNG mee;
  - of de repo van de nieuwste starter kwam, en zo niet, met welke commit `sync-starter` hem bijwerkte;
  - de uitkomst van de controle of de zaak nog actief is, met datum.
- Twijfel je bij een visuele keuze (de sterkte van de schaduw op een foto, een gem), stuur dan een voor/na of de
  varianten als één afbeelding mee, met labels: Nicolas beslist sneller op beeld dan op uitleg.
- Vraag dan één keer: "Push ik de branch voor een previewlink?" Is de repo nog niet aan Cloudflare Pages gekoppeld,
  geef de instellingen mee: preset Astro, `npm run build`, output `dist`, `NODE_VERSION=22`.
- **Correctierondes** daarna: per ronde een branch (`correcties-1`, …), elke opmerking afzonderlijk opgelost en
  gecommit, met de oorzaak in het eindbericht (niet enkel "aangepast"), en pushen of mergen pas na akkoord.
  Zegt Nicolas iets over smaak (dit vind ik mooi, dit niet), zet het dan als regel in `docs/smaak.md` van de starter,
  met het voorbeeld en de datum, en vraag of je het mag pushen.
