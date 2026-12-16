# Huisstijl — TODO naam van de zaak

Vul dit in bij de start van een klant. Alleen wat eigen is aan deze klant; de algemene regels staan in `CLAUDE.md`.

**Modus:** TODO — `Basis` of `Next level` (zie "Modus" in `CLAUDE.md`).

**Pijplijn:** TODO — `demo` (cold mail, geen poorten) of `klant` (poorten na het Ontwerpvoorstel en na de QA-review, zie `vexio-project`).

**Moodboard:** optioneel. Is er een (`werk/mood/`, `npm run mood`), noteer dan per beeld wat je overneemt en hoe het
bij het concept past. Geen moodboard: schrap deze regel.

## Merk

- **Kleuren** (waarden staan in `src/styles/theme.css`):

  | Token | Waarde | Waarvoor | Contrast |
  |---|---|---|---|
  | canvas | TODO | paginaachtergrond | — |
  | surface | TODO | kaarten, nav, secties | — |
  | ink | TODO | tekst, donker paneel | TODO : 1 op canvas |
  | ink-muted | TODO | secundaire tekst | TODO : 1 op canvas, TODO : 1 op surface |
  | accent | TODO | primaire knop, één nadruk per sectie | TODO : 1 met on-accent |

- **Lettertype:** TODO — tekst: …, koppen: … (of dezelfde). Basis: Satoshi. Next level: dat van de leidende
  referentie, of de vrije letter die er het dichtst bij ligt (`werk/referentie/<site>.md`, zie "Wat u overneemt" in
  `CLAUDE.md`): noteer het origineel, wat je installeerde en waarom, de maten die je overnam en wat je aanpaste
  (letterafstand, een maat die onder onze grenzen lag); licenties staan in `public/fonts/LICENSES.md`.
- **Knoppen en labels:** TODO — de stem (`ui`: sentence, compact, caps of mono) en de vorm (`shape`: plain, pill,
  pill-icon, split of ring) in `src/design.ts`, met de reden, en wat je fijnregelde in `theme.css` (zie "Knoppen en
  labels" in `CLAUDE.md`). Basis: sentence + plain.
- **Logo:** TODO (SVG in `src/assets/`)

## Pagina-opbouw

TODO — secties van boven naar onder, met de BYQ-component waar elke sectie van afkomstig is en (in Next level) de
gems die erin zitten. Naast elke sectie welke sectie van de leidende referentie ze vertaalt (de lijst in
`werk/referentie/<site>.md`), en welke van hun secties wegvielen omdat de zaak er geen inhoud voor heeft.

## Navigatie

TODO — de BYQ-component van de nav en waarom die bij deze zaak past. In Basis: de Basis-nav van de starter. In Next
level: een eigen nav, anders dan bij de vorige klanten (zie "Navigatie" in `CLAUDE.md`).

## Primaire actie

TODO — wat moet een bezoeker doen (bellen, reserveren, offerte vragen)? Knoptekst: TODO.

Contact: TODO — `form` (formulier) of `phone` (bewust geen formulier) in `site.config.ts`, en waarom.

## Uitzonderingen op de regels

TODO — datum, wat, waarom. Leeg laten als er geen zijn.
