---
name: vexio-intake
description: Eerste fase van een nieuwe Vexio-site. Zet de repo klaar, controleert of de zaak nog bestaat, analyseert de huidige website (pagina's, teksten, kleuren, entiteitsvelden, concurrenten) en verzamelt foto's en logo. Bouwt niets. Gebruik na het klaarzetten van een klantrepo of bij /vexio-intake.
argument-hint: <huidige-website> [klant]
---

# Fase 1: intake

Onderdeel van de Vexio-pijplijn (zie `vexio-project`): intake, ontwerp, bouw, QA. Deze fase bouwt niets. De
nummering (1 tot 3) volgt de oorspronkelijke skill `vexio-nieuwe-site`, zodat verwijzingen kloppen.

Invoer: $ARGUMENTS (de URL van de huidige website van de zaak; `klant` als de zaak getekend heeft).

Heeft de opstart-skill de repo al klaargezet (geclonet, branch `nieuwe-site`, `npm install`, `sync-starter`), sla dan
hoofdstuk 1 over en begin bij 2.

**Klaar als:** de zaak bestaat nog (uitkomst met datum in `DESIGN.md`), "Huidige site" staat ingevuld in `DESIGN.md`
(pagina's, teksten, kleuren, entiteitsvelden, concurrenten), de eigen foto's en het logo staan in `src/assets/`, en
`werk/` bevat de downloads. Ga dan naar `vexio-ontwerp`.

## 1. Opzet

1. Is de huidige map leeg: `git clone <repo> .`. Staat de sessie in `~/Documents/Vexio/klanten`: clone naar
   `klanten/<repo>` en verplaats de werkmap van de sessie daarheen. Dan `git checkout -b nieuwe-site` en `npm install`.
   Werkbestanden (downloads van de oude site, stock-originelen, logo-werk, onderzoek, testscripts) horen in
   `klanten/<repo>/werk/`. Die map staat in de `.gitignore` van de starter; bij een oudere repo zet je `werk/` in
   `.git/info/exclude`. Nooit een map naast `klanten` (zoals `Vexio/werk`): alles van een klant zit in zijn map.
2. Lees `CLAUDE.md`, `DESIGN.md` en `README.md` van de repo volledig. Ze zijn niet automatisch geladen, want de repo
   verscheen pas na de start van de sessie. Ze gelden, aangevuld met deze skill. Bij een botsing wint deze skill
   voor de werkwijze, en CLAUDE.md voor de regels van de site.
3. Komt de repo van de nieuwste starter? Een repo die met "Use this template" werd gemaakt vóór de laatste
   wijzigingen aan de starter, mist die (een template deelt geen geschiedenis: `git pull` van de starter werkt niet).
   Breng hem altijd bij, op de branch `nieuwe-site`, vóór je iets bouwt:
   - `git -C ~/Documents/Vexio/vexio-starter pull --ff-only` (de lokale starter eerst bij);
   - vanuit de starter: `npm run sync-starter -- <repo>` (overzicht), dan `npm run sync-starter -- <repo> --apply`.
     Dat vervangt de verouderde bestanden, voegt wat ontbreekt toe (ook npm-scripts en dependencies), bouwt en
     commit; het pusht nooit. In een verse repo zijn er geen "own changes"; staan er toch, lees ze na.
   - `npm install` opnieuw als `package.json` veranderde, en `npm run build`.
   Meld in je eindbericht dat de repo bijgewerkt werd, met de commit.
4. Laad de skill `design-taste-frontend` en volg hem waar hij niet botst met CLAUDE.md.

## 2. Analyse

**Eerst: bestaat de zaak nog?** Bouw niets voor je dat weet. Volg stap 1 van "Demo / cold mail" in CLAUDE.md: KBO
(toestand en juridische toestand bij het ondernemingsnummer), het faillissementsregister (regsol.be), levenstekens
(copyrightjaar of laatste wijziging van de site, laatste bericht op Facebook, Google-profiel, telefoon) en een
mogelijke opvolger of nieuwe naam met een recente site. Noteer de uitkomst met datum in `DESIGN.md`.

- **Actief, met levenstekens:** ga verder.
- **Faillissement, stopgezet, of een opvolger met een recente website:** stop hier. Maak geen demo en geen mail, en
  meld aan Nicolas wat je vond en waar. Bij twijfel: vraag het hem voor je bouwt.
- Dit geldt ook met `klant`: een ondertekende klant die niet meer bestaat, wil je meteen weten.

Start daarna twee achtergrondagents, met `klanten/<repo>/werk/` als hun werkmap:
- **Foto's:** per onderwerp waarvoor eigen foto's ontbreken, gratis stockfoto's (Unsplash of Pexels; Freepik met
  vermelding), als sfeerbeeld, met `src/assets/stock/CREDITS.md` (CLAUDE.md, "Foto's" → "Stockfoto's mogen"). Een
  sectie valt nooit weg omdat de klant er geen foto voor heeft: zoek dan een goede stockfoto die echt in hun streek
  en sector past. Unsplash+-foto's (403 op de downloadlink) overslaan. De zoek-API
  van Unsplash weigert curl; WebFetch werkt wel. Vee en landbouw: geen leesbare oormerken met een landcode (FR,
  DE…), een boer ziet dat meteen.
- **Logo:** bestaat het logo enkel als bitmap, vectoriseer het tot een schone SVG (zwarte delen volgen
  `currentColor`, de merkkleur een CSS-variabele). Kijk ook naar de profielfoto op Facebook: daar staat vaak het
  volledige logo, scherper dan de bitmaps op de site. Bewaar in `src/assets/logo/`: `logo.svg` (het geheel, voor
  `ui/Logo.astro`), `mark.svg` (het symbool, voor `npm run icons`) en eventueel `wordmark.svg`.

Intussen zelf:
- Crawl de huidige site volledig: elke pagina (sitemap, nav, footer), alle teksten, diensten, contactgegevens,
  openingsuren, alle afbeeldingen in de grootste versie (srcset), het logo, en elke oude URL voor
  `public/_redirects`.
- **Hun kleuren, zoals ze er staan:** lees in de browser (`getComputedStyle`) de achtergrond van de pagina en van de
  banden, de vlakken, de tekst, het accent van knoppen en links, en noteer de hexwaarden in `DESIGN.md` onder
  "Huidige site". Kijk ook naar de huisstijl buiten de site: logo, gevel, voertuigen, drukwerk, werkkleding (foto's
  op de site en op Facebook). Wit op hun site is een gegeven, geen tekort. Noteer apart welke kleuren hun foto's
  tonen (de ruimte, het interieur, de producten, het werk): die kunnen anders zijn dan de site, zoals bij Argendael
  (site donkerbruin, zaal wit linnen, donkergroen en bordeaux). Kijk ook de externe links na (curl): een dode link neem je niet over, je meldt hem.
- Zoek online: KBO (juridische naam, ondernemingsnummer, startdatum), Facebook en Google (adres, uren). Neem enkel
  over wat je kunt staven, en noteer twijfels als "na te vragen".
- Verzamel meteen de entiteitsvelden voor `site.config.ts` (zie "SEO en GEO" in CLAUDE.md): `sameAs` (deellink van
  het Google-bedrijfsprofiel en de eigen sociale profielen), `areaServed` (gemeenten uit hun teksten of profiel),
  `geo` (coördinaten van het adres), `foundingDate` (KBO), `services`. Niets gevonden = leeg laten, niet raden.
- En wat de zaak al gebruikt om bereikt te worden: een link naar online boeken (Setmore, Calendly, Salonized …) gaat
  in `booking` (`url` en `provider`; de CTA gaat er dan naartoe), een WhatsApp-nummer in `whatsapp`, het
  telefoonnummer als `phone('…')` zoals zij het schrijven. Geen e-mailadres op hun site? Laat `email` leeg.
  Publiceren ze prijzen, zet ze in `src/content/prijzen.yaml` (structured data en `llms.txt` volgen vanzelf).
- Bekijk twee à drie concurrenten uit de streek: wat doen ze beter, wat slechter.

## 3. Foto's

- Download alles eerst naar `werk/` in de klantmap (buiten git, zie Opzet). Importeer dan met
  `npm run photos -- <bron>=<naam> ... --out src/assets/<map>`: dat strip alle metadata (ook GPS), draait, verkleint
  tot 2400 px en hernoemt, en toont de opnamedatums. Noteer in `DESIGN.md` elke datum waar een claim op steunt
  ("op één dag"). Geen `tools/photos.mjs` (oudere starter)? Doe hetzelfde met sharp; `sips -Z` laat GPS staan.
- Realisaties zijn altijd hun eigen foto's. Stock is sfeer, nooit hun werk. Voor/na-paren (zelfde plek, EXIF-tijd)
  worden een voor/na-vergelijking.
- Kiezen en uitsnijden vóór je bouwt: `npm run sheet -- <map>` zet een map op één contactblad, `npm run crops --
  <foto> --focus="60% 45%"` toont de foto als gsm-hero, band en kaart. Een liggende foto wordt op een gsm een smalle
  strook uit het midden; de gevonden focus gaat als `focus` op de sectie.

