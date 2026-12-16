# Projectprofiel: Equidael

> Opgemaakt bij de intake (28-11-2026) uit de werkmap en de live site. Velden met **?** zijn open vragen
> (zie `DESIGN.md` › Open vragen).

## Project
- Wat: Equidael, myofasciale release therapie voor paarden aan huis, door Charlotte Vanlerberghe (Bellegem).
- Site: https://www.equidael.be (nu een "Onder constructie"-pagina; de oude site staat nog verborgen op `/old-home`)
- Taal: Nederlands. Andere talen: **?** (Bellegem ligt tegen de taalgrens: Frans?)
- Soort werk: nieuwe site op een bestaand domein. De oude site (2021) beschrijft een ander aanbod (training,
  pension, bewegingsstal) en is inhoudelijk achterhaald. Oplevering: **?**

## Mensen en wie beslist
| Wie | Beslist over |
|---|---|
| Nicolas | ontwerp, keuze van de stijl |
| Charlotte Vanlerberghe | zakelijk, scope, budget, inhoud en copy, logo en naam |
| Nicolas **?** | techniek, platform, wanneer live |
| **?** | juridische tekst (privacy, cookies) |

Het nieuwe logo is ontworpen door Caroline Op de beeck (EPS, 27-05-2026).

## Repo
- Er is nog geen repo. De huidige site draait op Webflow (site-id `5ff1ce1398f9f9001cc4900e`, laatst gepubliceerd
  07-03-2023, "Made by Nicolas"). Dat project staat **niet** in de Webflow-workspace die aan Claude gekoppeld is.
- Platform van de nieuwe site: de Vexio-starter in een eigen repo (beslist door Nicolas, 16-12-2026). Repo: **?**
- Staging: **?** · Live: Nicolas, na akkoord van Charlotte. Wij zetten niets live.

## Techniek
- Framework en commando's: die van de Vexio-starter (aan te vullen bij `vexio-nieuwe-site`)
- Tokens en stijl nu: Webflow-CSS `equidael.8b9d7593c.css`, zonder CSS-variabelen. Tokenlijst: `werk/equidael-tokens.md`
- Letters nu: Gilroy (sans) en Palatino Linotype (systeemserif). Merk: `werk/logo/equidael.eps`
- Teksten: `werk/content/equidael website.docx` (nieuw, van Charlotte). Beeld: `werk/foto's/` (6, selectie) en
  `werk/backup-foto's/` (± 190).
- Beveiliging nu (verdwijnt: geen tracking op de nieuwe site): Google Analytics (G-YW5E00WQ6H) laadt zonder toestemming, `anonymize_ip: false`. Cookiebanner
  (cookieconsent 3 via jsDelivr) enkel op `/old-home`.
- Formulieren die je nooit verstuurt: het e-mailformulier op `/` en het contactformulier op `/old-home` (Webflow Forms).

## Scope
- In (eerste livegang): de one-pager uit `werk/ontwerp/proto-mix/`, privacy, 404 (Nicolas, 16-12-2026)
- Uit: aparte pagina's (later), online boeken, blog, shop, analytics en cookiebanner

## Blijft
- Naam Equidael en het nieuwe logo (paard uit takken, "EQUIDAEL by Charlotte Vanlerberghe", "Myofascial release
  therapy"). Merkkleuren uit het logo: koper en olijfgroen.
- Toon: persoonlijk, in de ik-vorm, rustig en zorgvuldig; met het voorbehoud dat de behandeling geen
  diergeneeskundig onderzoek vervangt.

## Ontwerpgereedschap
- Artboards: lokale HTML in `werk/ontwerp/`; goedgekeurd ontwerp `werk/ontwerp/proto-mix/` (16-12-2026). Geen Figma.

## Inspiratie
- Concurrenten: zie `DESIGN.md` › Concurrenten. Enkel compositie, nooit tekst of beeld.

## Vertrouwelijkheid
- Niets naar externe diensten (Claude Design, Artifacts, …) zonder akkoord van Nicolas.
