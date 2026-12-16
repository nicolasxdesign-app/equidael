# Vexio-starter

Startpunt voor elke klantwebsite van Vexio: Astro 7 + Tailwind v4, gehost op Cloudflare Pages, formulieren via
Vexio Forms. Maak per klant een nieuwe privé-repo met **Use this template**; werk nooit rechtstreeks in de starter
aan een klant.

```
npm install
npm run dev      # http://localhost:4321
npm run build    # moet slagen vóór elke push
npm run qa       # bouwt en controleert de site in headless Chrome: 0 fouten vóór je pusht
npm run photos -- foto.jpg=naam --out src/assets/map   # foto's importeren, zonder GPS en andere metadata
npm run shot -- / scherm.jpg                            # één screenshot, als gsm
npm run icons                                           # favicons en app-icons uit het logo (of --letter=X)
npm run font -- "General Sans" --display "Fraunces"     # lettertype van de klant, op de eigen server
npm run font -- --try "Asap" "Libre Franklin"           # voorstellen op de homepage, desktop en gsm (werk/lettertype)
npm run og                                              # linkvoorbeeld voor WhatsApp en co. uit og/og-image.html
npm run indexnow                                        # nieuwe en gewijzigde pagina's melden bij Bing (live site)
npm run sheet -- src/assets/stock                       # contactblad van een fotomap, in qa/
npm run crops -- foto.jpg --focus="60% 45%"             # hoe een foto valt in een gsm-hero, band en kaarten
```

Snelste start voor een nieuwe klant: een lege map, een sessie, en `/vexio-nieuwe-site <clone-url> <huidige-website>`
(de skill staat op Nicolas' Mac in `~/.claude/skills/`).

Wat erin zit: gegevens van de zaak op één plek (`src/site.config.ts`), design tokens (`src/styles/theme.css`),
Satoshi als lettertype voor Basis (in Next level kiest `npm run font` per klant een eigen lettertype, uit
Fontshare, Fontsource of Google Fonts, altijd op de eigen server), een Basis-nav met mobiel menu en de huidige pagina gemarkeerd (in Next
level krijgt elke klant een eigen nav, op dezelfde gegevens en hetzelfde menugedrag), een knop- en
logocomponent (`src/components/ui/`), contactsectie met formulier en Turnstile (of zonder formulier: belknop en
adressen), meerdere vestigingen met routelink, footer met openingsuren, mededelingen als content collection, privacy
policy-sjabloon, 404, sitemap, `robots.txt` (AI-zoekdiensten welkom), `/llms.txt`, structured data als één graph
(zaak, website, pagina, kruimelpad), volledige Open Graph- en Twitter-tags, noindex op `*.pages.dev`, een
og-image-sjabloon (`og/`, `npm run og`), favicons in alle formaten met manifest, een voorbeeld voor `public/_redirects`, de gedeelde GSAP-module voor Next level
(`src/scripts/motion.ts`), en hulpscripts in `tools/`: foto's importeren zonder metadata, favicon en touch-icon uit
het logo, contactbladen en uitsnedes om foto's te kiezen, en een controle van de gebouwde site (axe, fouten, links,
ankers, horizontale scroll, title, gewicht, screenshots, en of de nav niet die van een andere klant is).

**Meertalig** wanneer de zaak dat vraagt: één regel in `site.config.ts` (`languages: ['nl', 'fr']`) zet routing
(`/fr/…`), hreflang, taalkiezer en de vertaalde woorden van nav, footer en formulier aan. Zie "Meertalig" in
`CLAUDE.md`.

Twee modi, vastgelegd bovenaan `DESIGN.md`: **Basis** (ingetogen, enkel een entrance-animatie) en **Next level**
(BYQ-gems, grote typografie, beweging die iets vertelt).

**Demomodus** voor een ongevraagd voorstel (cold mail): `demo: true` zet een zwevend label “Voorbeeldsite van Vexio”
op elke pagina, noindex overal, voorbeeldsecties met label en een pagina `/voorstel` (naar het voorstel voor JT
Tuinen: demo op laptop en gsm, voor/na, prijs, werkwijze, wie Vexio is, FAQ). Vexio's prijzen en vragen komen uit
`src/data/vexio.ts` en QA bewaakt dat ze gelijk blijven aan de Vexio-website. Sjablonen voor de mail en de
intake-vragenlijst staan in `docs/`.

De werkwijze, ontwerpregels en de checklist vóór livegang staan in [`CLAUDE.md`](CLAUDE.md). De huisstijl per
klant in [`DESIGN.md`](DESIGN.md).

## De starter zelf verbeteren

Verbeteringen die elke klant nodig heeft (een bugfix, een betere sectie) maak je hier. Bestaande klantsites nemen
ze niet automatisch over. Welke klant wat mist, toont `npm run sync-starter` (vanuit de starter, voor elke repo in
`~/Documents/Vexio/klanten`):

- **verouderd:** de klant heeft nog een oudere versie van de starter en veranderde het bestand nooit: veilig te
  vervangen;
- **eigen aanpassing:** de klant paste het bestand zelf aan: nooit vervangen, met de hand vergelijken;
- **ontbreekt:** een nieuwe tool of bibliotheek die de klant nog niet heeft, en bij een demo ook de nieuwe
  demo-onderdelen (`DemoVisit`, `FeedbackPoll`). Demo-onderdelen die bij ondertekening weggingen (voorstel, demolabel)
  komen nooit terug. Een bestand dat een meegebracht bestand importeert (een nieuw UI-onderdeel), komt vanzelf mee.

Ontbrekende npm-scripts en dependencies worden gemeld, en met `--apply` toegevoegd aan `package.json` (met
`npm install`). Een demo waarvan de eigen `voorstel.astro` de vraag “Wat houdt u nog tegen?” nog niet heeft, krijgt
een melding: die zet je met de hand direct na de prijs (`<FeedbackPoll headingClass={h2} />`).

`npm run sync-starter -- <klant>` toont de bestanden van één klant, `-- <klant> --apply` neemt ze over: eerst de
tools, docs en instellingen (die raken de site niet), dan de code van de site, maar die enkel als de site daarna nog
bouwt. Eén commit in de klantrepo, nooit een push. Daarna in die repo `npm run qa` en de screenshots bekijken voor
je pusht. Een repo met niet-gecommitte wijzigingen wordt overgeslagen. Het rapport staat in `qa/sync-starter.md`.

Nieuwe gedeelde code moet ook werken met een oudere `site.config.ts` waarin een nieuw veld nog ontbreekt
(`site.booking?.url`, niet `site.booking.url`): anders kan `--apply` de site-code niet overnemen.
