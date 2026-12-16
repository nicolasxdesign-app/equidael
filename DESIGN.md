# DESIGN.md: Equidael

**Fase:** bouw

**Pijplijn:** klant (Charlotte Vanlerberghe is klant; poort 1 gepasseerd: Akkoord Nicolas: 16-12-2026)

**Modus:** Next level

---

## Huidige site

Intake op 28-11-2026. Er is geen repo: de bron is de live Webflow-site (www.equidael.be), de nieuwe tekst van
Charlotte (`werk/content/equidael website.docx`), het nieuwe logo (`werk/logo/equidael.eps`) en de foto's in `werk/`.
Screenshots: `werk/intake/` (390 en 1440 px, volledige pagina).

### De situatie in één alinea

De live site is sinds maart 2023 een "Onder constructie"-pagina met een e-mailformulier. De vorige site (2021,
door Nicolas in Webflow) staat nog online op `/old-home` en in de sitemap, maar beschrijft een ander aanbod:
training & instructie, behandeling (nog in opleiding), bewegingsstal (Stal Argendael), hoef- en beenbalans, "Peirde
daiza" (pony's en kinderen). Het oude logo zegt "Revalidatie • Training • Pension". Equidael is intussen
**myofasciale release therapie aan huis** geworden, met een nieuw logo (mei 2026). Dit is dus inhoudelijk een
nieuwe site op een bestaand domein, geen herontwerp van een levende site.

### Paginasoorten

| Soort | Pagina | Secties (volgorde) | Taal | API |
|---|---|---|---|---|
| Wachtpagina | `/` "Coming soon" | titel "Onder constructie", tekst, e-mailformulier, beeld paarden in de wei onderaan | nl | Webflow Forms |
| One-pager (oud) | `/old-home` | nav (anker) · hero "Passie voor paarden & natuur" + 2 knoppen op wei-foto · 01 Over mezelf (foto + tekst) · 02 Diensten (5 kaarten met icoon, zigzag) · CTA "Graag meer weten?" + formulier op groen · footer (logo, nav, adres, mail, telefoon, socials) · cookiebanner | nl | Webflow Forms |

Geen juridische pagina's, geen 404 op maat, geen blog. "Lees meer" in de cookiebanner leidt nergens heen.

### Talen

Enkel Nederlands, geen i18n. `<html>` heeft geen `lang`-attribuut.

### Gedeelde componenten

- **Header**: logo links, ankerlinks, omlijnde CTA-knop "Contacteer me". Geen gsm-menu (de links verdwijnen).
- **Footer**: logo met "Balance is the key", navigatie, contact (adres Doornikserijksweg 195, 8510 Bellegem;
  mail; telefoon), Facebook en Instagram, "Made by Nicolas".
- **Formulieren**: e-mailinschrijving (`/`) en contact (e-mail + bericht, `/old-home`), beide Webflow Forms.
  Succes-/foutmeldingen staan in het Engels ("Thank you! Your submission has been received!").
- **Cookiebanner**: cookieconsent 3 (jsDelivr), enkel informatief ("Ik begrijp het"), geen keuze.
- **Dienstkaart**: omlijnde kaart, icoon in een kader dat over de rand steekt, wisselt links/rechts.
- **Ornament**: getekende takken in crème op de achtergrond (zelfde idee als het nieuwe logo).

### Wat vastligt (inpassen, niet veranderen zonder beslissing)

- Domein `www.equidael.be` (`equidael.be` → 301 naar www). Google Search Console-verificatie in de `<head>`.
- Contactgegevens zoals op de oude site (te bevestigen, zie open vragen).
- Instagram `@equidael` en de Facebook-pagina.
- Het nieuwe logo en de naam (zie profiel › Blijft).
- De tekst in het docx: de site herschrijft die niet. Inclusief het voorbehoud "vervangt geen diergeneeskundig
  onderzoek of behandeling", dat zichtbaar moet blijven.

### Tokens en lettertypes

Volledige lijst: [`werk/equidael-tokens.md`](werk/equidael-tokens.md). Kort:

- Kleur: olijfgroen `#4f533a` en koper `#b4722b` op wit en crème `#faf6f1`; tekst `#363636`. Het nieuwe logo
  gebruikt dezelfde twee merkkleuren: die lijn kan blijven.
- Letters: Gilroy (body, nav) en Palatino als systeemletter (koppen, geen webfont).
- Buiten de tokens: ± 12 font-sizes in px/rem/vw, acht grijzen zonder rol, titels in `vw`.

### Merk

- **Nieuw** (EPS, mei 2026): paard getekend als takken/wortels (fascia als netwerk), woordmerk EQUIDAEL in koper
  (EQU) en olijf (IDAEL), "by Charlotte Vanlerberghe", "MYOFASCIAL RELEASE THERAPY". Enkel als EPS: er zijn
  nog geen SVG, PNG, favicon of OG-beeld. Preview: `werk/intake/logo-preview.png`.
- In dezelfde EPS staat ook het **oude** logo ("Equidael Charlotte Vanlerberghe, Revalidatie • Training • Pension"),
  rechtsboven op het artboard: niet gebruiken.
- Favicon en apple-touch-icon nu: JPG's van het oude logo. Geen OG-beeld (og:title = "Coming soon").

### Beeld

- `werk/foto's/`: 6 foto's (1500–1920 px breed). Twee paarden in de wei (gsm-foto, harde lucht), paard in tegenlicht
  in de wei (sterk, sfeervol), rijder in de piste, paarden op de weide. Bruikbaar als sfeer.
- `werk/backup-foto's/`: ± 190 foto's in mappen 27 mei, 28 mei, 9 juni, Amigo, kids, selectie (incl.
  `frontpage-horses.psd`, het wei-beeld van de oude hero).
- **Wat ontbreekt**: geen enkel beeld van een behandeling (handen op het paard), en geen portret van Charlotte. Voor
  een therapie-site zijn dat de twee beelden die het meeste vertrouwen geven.

### Sterk (huidige / oude site)

1. Duidelijke merkkleuren (olijf + koper) die het nieuwe logo bevestigt: een warme, natuurlijke basis.
2. Het takken-ornament: een eigen grafisch idee dat nu in het logo terugkomt.
3. Persoonlijke ik-toon met een gezicht achter de zaak.
4. Contact is overal dichtbij (knop in de header, CTA-blok, mail en telefoon in de footer).
5. De wei-foto in de hero geeft meteen plaats en sfeer.

### Zwak

1. **Inhoud**: aanbod, logo en ondertitel zijn achterhaald; de live homepage is al 3,5 jaar een wachtpagina.
2. **Hiërarchie en typografie**: Palatino-systeemletter in kapitalen met één koperen woord, titels in `vw`, veel
   kleine body-tekst (14 px) met vette woorden middenin; geen typeschaal.
3. **Vertrouwen**: geen opleidingen/certificaten, geen werkwijze of verloop van een behandeling, geen tarief of
   werkgebied, geen getuigenissen, geen behandelbeeld.
4. **Gsm**: geen menu, de hero-knoppen worden volle balken, de cookiebanner duwt de inhoud weg.
5. **Techniek en privacy**: GA laadt zonder toestemming (ook op de wachtpagina), geen privacyverklaring, geen
   `lang`, Engelse formulierberichten, `/old-home` met verouderde inhoud nog indexeerbaar.

### Ontwerpbestand

Geen Figma-bestand. Het Webflow-project van de huidige site staat niet in de gekoppelde workspace (404).
Artboards worden lokale HTML in `werk/ontwerp/` (nog leeg).

### Concurrenten

Screenshots in `werk/intake/concurrenten/`. Enkel compositie als referentie; geen tekst, beeld of identiteit overnemen.

| Site | Beter | Slechter | Bruikbaar voor `site-ontwerp` |
|---|---|---|---|
| [equina.be](https://equina.be/paardentherapeut-oost-vlaanderen) (shiatsu, Oost-Vlaanderen, aan huis) | heel duidelijk: klachten waarvoor je terechtkan, werkgebied als plaatsnamen, "in drie stappen", telefoon/WhatsApp bovenaan, SEO-pagina's per regio | generiek SaaS-gevoel, felroze CTA past niet bij paarden, geen beeld | de structuur *klachten → werkgebied → verloop in stappen → CTA*; werkgebied als tags |
| [helenjones.nl](https://helenjones.nl/) (paardenmassage + EMFR, NL) | warme serif + salie-groen, portret met paard, getuigenis, logo's van beroepsverenigingen, per techniek een kaart met foto | druk, lage contrasten (witte tekst op lichtgroen), veel kleine tekst, hero rommelig | portret + paard als vertrouwensblok; rij met erkenningen/opleidingen; één getuigenis als rustig tussenblok |
| [pureequi.nl](https://pureequi.nl/) (training + behandeling, NL) | sterke, grote foto's van handen op het paard en van de eigenaar | rauwe template, golfranden, tekst over de volle breedte, geen ritme | het beeld van handen op de vacht als hoofdbeeld van "Behandeling" (vraagt een eigen fotoshoot) |

In de zoektocht vond ik geen Vlaamse aanbieder van myofasciale release voor paarden met een sterke site: er ligt
een open plek om de duidelijkste te zijn.

### Voorstel kernpagina's

De inhoud in het docx bestaat uit vier blokken (intro, visie, behandeling, over mezelf) plus contact. Dat is genoeg
voor een **one-pager met ankers** of een **kleine site van 4 pagina's**. Mijn voorstel: kleine site, omdat aparte
pagina's beter vindbaar zijn op "myofasciale release paard" en een eigen plek geven aan het verloop van een
behandeling.

| Pagina | Waarom | Inhoud uit |
|---|---|---|
| **Home** | eerste indruk, het idee "het paard als één geheel", doorverwijzen | docx › intro + visie (kort) |
| **Behandeling** | de kernvraag van elke bezoeker: wat is het, hoe verloopt het, voor welk paard | docx › Behandeling |
| **Over Charlotte** | vertrouwen: wie, welke opleidingen | docx › Over mezelf |
| **Contact / afspraak** | de conversie: formulier, telefoon, werkgebied | oude site (contactgegevens) |
| Privacy | nodig zodra er een formulier en analytics zijn | juridische tekst (beslisser **?**) |
| 404 | basis | – |

Buiten de kern (later of niet): tarieven-pagina, getuigenissen, blog/kennis, Franstalige versie, online boeken.
De oude `/old-home` verdwijnt; wat er eventueel naar moet redirecten beslist Nicolas bij de bouw.

### Waar een nieuw ontwerp om nieuwe tekst vraagt (voor Charlotte)

- Een korte hero-zin en een CTA-tekst ("Afspraak maken"?).
- Voor welke paarden of signalen een behandeling zinvol is (zonder medische claims).
- Het verloop in stappen (eerste contact → behandeling ± 90 min → nazorg/opvolging).
- Werkgebied en verplaatsingskost; tarief.
- Opleidingen en certificaten met namen (de tekst noemt ze enkel in het algemeen).
- Eventueel 1–3 getuigenissen van klanten, met hun toestemming.

## Huisstijl

Akkoord stijl: A en B naar ronde 1, Nicolas, 28-11-2026

Fase stijl, 28-11-2026. Huisstijlbladen (lokale HTML, geen JavaScript nodig):
[`werk/stijl/huisstijl-a.html`](werk/stijl/huisstijl-a.html) en [`werk/stijl/huisstijl-b.html`](werk/stijl/huisstijl-b.html),
tokens in [`werk/stijl/tokens.css`](werk/stijl/tokens.css) (`[data-style="A"]` / `[data-style="B"]`, zelfde namen).
Screenshots op 1440 en 390 in `werk/stijl/screens/`. Nagekeken: geen horizontale overloop op 390, 768 en 1440.

### Stijl A: huidig, opgeschoond

- **Bron:** de Webflow-CSS van equidael.be (2021) en de merkkleuren van het nieuwe logo (koper `#ba8748`, olijf `#58634c`).
- **Wat ze uitdrukt:** wit en crème, olijfgroen en koper, Palatino in kapitalen met één koperen woord, Gilroy als
  tekstletter. Herkenbaar en warm, nu met een typeschaal en knoppen die leesbaar zijn.
- Grootste ingrepen: de koperen knop was te licht voor witte tekst (3,9:1) en wordt `#9a5f22` (5,2:1); het licht
  koper blijft voor grote tekst en ornament. Acht grijzen worden drie rollen. ± 12 losse maten worden 9 rollen.

### Stijl B: nieuw, "linnen en mos"

- **Richting** (Eagle, enkel palet, letter en vorm; screenshots in `werk/stijl/referenties/`):
  Vitalis `MLRQ3L058A5VU` (wellness: fijne serif, donkergroene pil-knop, gebroken wit),
  KALEO `MH877H9IXHOB7` (zand, landschap, rust), Montegrappa `MH87AD2CIMDDH` (steen, salie, veel ruimte),
  Harbor `MH6TE84JV6N4P` (serif met cursief accentwoord naast een sans).
- **Wat ze uitdrukt:** rustig en redactioneel. Linnen en mos, een fijne serif die ademt, Jost als geometrische
  tekstletter die het woordmerk van het logo echoot, en het koper als dunne lijn die alles verbindt, zoals fascia.
- **Waarom beter voor de markt:** de concurrenten zijn ofwel generiek (equina.be) ofwel druk (helenjones.nl,
  pureequi.nl). Paardeneigenaars die een therapeut zoeken, kiezen op vertrouwen en zorgvuldigheid; B oogt als een
  praktijk die tijd neemt (90 minuten per paard), A nog als de manege van vroeger.

### Kleur

| Token | Huidig | A | B | Rol | Status A | Contrast A / B |
|---|---|---|---|---|---|---|
| `--color-bg` | `#fff` | `#ffffff` | `#f4efe6` | achtergrond | behouden | – |
| `--color-surface` | `#faf6f1`, `#fffbf7`, `#fafafa` | `#faf6f1` | `#ebe4d7` | vlak, sectie | samengevoegd | 11,2 / 12,5 (tekst erop) |
| `--color-surface-raised` | `#fff` | `#ffffff` | `#fbf8f2` | kaart, veld | toevoegen | 12,1 / 14,9 (tekst erop) |
| `--color-text` | `#363636`, `#333`, `#222` | `#363636` | `#1f241c` | tekst | samengevoegd | 12,1 / 13,8 |
| `--color-text-muted` | `#6d6d6d`, `#999` | `#6d6d6d` | `#5d6152` | gedempte tekst | samengevoegd | 5,2 / 5,6 |
| `--color-line` | `#ddd`, `#ccc`, `#C8C8C8` | `#dddddd` | `#ddd5c6` | lijn (decor) | samengevoegd | – |
| `--color-line-strong` | `#999` | `#8a8a8a` | `#857f70` | veldrand, sterke lijn | contrast hersteld (2,9 → 3,5) | 3,5 / 3,5 |
| `--color-brand` | `#4f533a` | `#4f533a` | `#2c3524` | merkvlak | behouden | 8,0 / 11,2 (tekst erop) |
| `--color-brand-strong` | `#3d412e` | `#3d412e` | `#1f261a` | merkvlak donker, veld op groen | behouden | 10,5 / 13,6 |
| `--color-on-brand` | `#fff` | `#ffffff` | `#f4efe6` | tekst op merkvlak | behouden | 8,0 / 11,2 |
| `--color-on-brand-muted` | `rgba(250,246,241,.24)` | `#e8d9c3` | `#b8bfae` | gedempt op merkvlak | contrast hersteld | 5,8 / 6,8 |
| `--color-accent` | `#b4722b` | `#b4722b` | `#ba8748` | ornament, lijn, logo | behouden | 3,9 / 2,8: enkel decor |
| `--color-accent-heading` | `#b4722b` | `#b4722b` | `#8a5a2b` | accentwoord in koppen | toevoegen | 3,9 / 5,1 (grote tekst) |
| `--color-accent-text` | – | `#9a5f22` | `#8a5a2b` | accent in kleine tekst, links | toevoegen | 5,2 / 5,1 |
| `--color-action` | `#b4722b` | `#9a5f22` | `#2c3524` | primaire knop | contrast hersteld (3,9 → 5,2) | 5,2 / 11,2 |
| `--color-action-hover` | `#72481b` | `#72481b` | `#1f261a` | knop hover/actief | behouden | 7,9 / 13,6 |
| `--color-on-action` | `#fff` | `#ffffff` | `#f4efe6` | tekst op knop | behouden | – |
| `--color-focus` | – | `#4f533a` | `#8a5a2b` | focusring | toevoegen | 8,0 / 5,1 |
| `--color-error` | – | `#b3261e` | `#a1301f` | fout | toevoegen | 6,5 / 6,2 |
| `--color-success` | – | `#2f6b3a` | `#2f6b3a` | succes | toevoegen | 6,4 / 5,6 |
| `--color-warning` | – | `#8a5a00` | `#7a5300` | waarschuwing | toevoegen | 5,9 / 6,0 |
| `--color-chip-bg` / `-text` | – | `#faf6f1` / `#4f533a` | `#e3e5d6` / `#3f4a33` | chip (merkidee) | toevoegen | 7,4 / 7,3 |
| `--color-ornament` | `rgba(250,246,241,.24)` | `#f3ece2` | `#ba8748` | takken-ornament | samengevoegd | – |
| – | `#5d6c7b`, `#000`, `#fafafa`, `rgba(117,134,150,0)` | – | – | Webflow-resten | uitfaseren | – |

Contrast is gemeten tegen `--color-bg`, tenzij anders vermeld. Op het merkvlak (`.on-brand`) wisselen de rollen:
tekst wordt `on-brand`, de knop wordt licht met donkere tekst, de focusring wordt licht.

### Typeschaal

Zelfde namen in A en B. `clamp()` voor display, h1 en h2. Body ≥ 16 px (17 px).

| Token | A: letter · maat · lh · gewicht · spatiëring | B: letter · maat · lh · gewicht · spatiëring |
|---|---|---|
| `--text-display` | Palatino, kapitalen · clamp(2.75rem, 1.9rem + 3.6vw, 4.5rem) · 1.05 · 700 · .01em | Instrument Serif · clamp(3rem, 1.6rem + 6vw, 6.5rem) · 1 · 400 · −.01em |
| `--text-h1` | Palatino, kapitalen · clamp(2.25rem, 1.7rem + 2.4vw, 3.5rem) · 1.1 · 700 · .01em | Instrument Serif · clamp(2.5rem, 1.7rem + 3.4vw, 4.25rem) · 1.05 · 400 · −.01em |
| `--text-h2` | Palatino · clamp(1.75rem, 1.4rem + 1.5vw, 2.5rem) · 1.2 · 400 | Instrument Serif · clamp(2rem, 1.5rem + 2vw, 3rem) · 1.1 · 400 |
| `--text-h3` | Palatino · 1.5rem · 1.3 · 400 | Jost · 1.375rem · 1.3 · 500 |
| `--text-lead` | Gilroy · 1.25rem · 1.55 · 300 | Jost · 1.25rem · 1.55 · 400 |
| `--text-body` | Gilroy · 1.0625rem · 1.65 · 300 | Jost · 1.0625rem · 1.65 · 400 |
| `--text-small` | Gilroy · .875rem · 1.5 · 300 · .01em | Jost · .875rem · 1.5 · 400 · .01em |
| `--text-label` | Gilroy, kapitalen · .8125rem · 1.2 · 800 · .08em | Jost, kapitalen · .8125rem · 1.2 · 500 · .14em |
| `--text-mono` | ui-monospace · .875rem · 1.5 · 400 | idem |

Accentwoord in koppen: A koper, recht; B cursief in `--color-accent-heading`.

**Letters en laden**
- **A:** Gilroy Light (300) en ExtraBold (800), de twee gewichten die nu in Webflow staan (OTF; voor de site om te
  zetten naar woff2). Er is geen Regular: de lopende tekst staat in Light. Licentie van Gilroy is na te kijken
  (de gratis gewichten van Fontfabric). Palatino is een systeemletter: geen webfont, rendert verschillend per toestel
  (op Android valt hij terug op een andere serif). Uitfaseren: niets geladen dat ongebruikt is.
- **B:** Instrument Serif (Regular + Italic) en Jost (400, 500), beide **SIL OFL 1.1**, zelf gehost als woff2.
  Op het huisstijlblad laadt Jost voor de preview van Google Fonts; de site zelf gebruikt geen CDN. Tekens voor
  nl en fr (é è ë ê ç à â ï ô ù û ’ « » €) gecontroleerd op het blad.

### Vorm, ruimte, beeld, iconen, beweging

| | A | B |
|---|---|---|
| Radius | sm 4 · md 12 · lg 20 · pill; knop = sm | sm 2 · md 6 · lg 14 · pill; knop = pill |
| Schaduw | `--shadow-sm`, `--shadow-md`, bijna nooit gebruikt | idem namen, enkel op wat zweeft |
| Spacing | `--space-1` … `--space-10` (4 → 128 px), gedeeld | idem; secties ruimer (`--section-y` 128 i.p.v. 96) |
| Beeld | foto's met afgeronde hoek, sfeer van de wei | grote, rustige foto's met lucht, documentair, warm licht |
| Iconen | lijntekening in kader, zoals de dienstkaarten nu | geen; de vertakte lijn en cijfers doen het werk |
| Beweging | 200 ms ease-out op hover en focus, geen scrollanimatie | 600 ms ease-out-expo; de lijn tekent zich bij het scrollen, beelden komen zacht binnen |
| Reduced motion | eindtoestand | eindtoestand |

**Merkidee (blijft in beide):** het paard als één geheel, getekend als een netwerk van takken (het logo).
A gebruikt het als zacht crème ornament in de marge, zoals nu. B maakt er één koperen lijn van die vertakt en de
secties verbindt.

### Buiten de scope

Er is geen deel buiten de scope dat dezelfde stijl deelt (geen app, geen login). Niets te beslissen.

### Aanbeveling

**B.** Het nieuwe logo is fijn en lijnvormig; A's zware Palatino-kapitalen en koperen knoppen vechten ertegen en
dragen nog het gevoel van de vroegere manege. B laat het logo de hoofdrol en vertaalt het merkidee (de takken, de
fascia) naar één lijn die door de hele site loopt. De merkkleuren blijven herkenbaar: koper en groen, enkel dieper
en rustiger. B heeft ook geen licentievragen: beide letters zijn OFL.

Een mix is mogelijk: het palet en de letters van B, met A's crème wit als achtergrond als Charlotte het linnen te
warm vindt.

### Open bij de stijl

- Licentie van Gilroy (enkel van belang als A gekozen wordt).
- Logo als vector (SVG) en een beeldmerk-variant (enkel het paard) voor favicon en het ornament; de huisstijlbladen
  gebruiken een PNG uit de EPS. Wie levert die: de ontwerper van het logo?
- Behandelbeelden en een portret blijven het grootste gat; B leunt sterker op goede foto's dan A.

## Ontwerpvoorstel

Artboards: `werk/ontwerp/pages/index.html` (via `http://127.0.0.1:8765/werk/ontwerp/pages/index.html`), 28-11-2026.
Ook als Design-canvas op claude.ai (privé, op vraag van Nicolas): https://claude.ai/artifact/AQLMSBFxqpTkvKHhna1zVT.
Daar staat de lijn van B statisch getekend (geen scrollanimatie op het canvas).
Bron in `werk/ontwerp/src/` + `partials/`, gebouwd met `python3 werk/ontwerp/bouw.py`. Screenshots in
`werk/ontwerp/screens/`. Referenties en beeldkeuze: [`werk/ontwerp/mood.md`](werk/ontwerp/mood.md).

### Design read

**Eén lijn verbindt alles.** Zoals fascia het paardenlichaam verbindt, verbindt één lijn de site: van "het paard als
één geheel" via de behandeling en Charlotte tot bij contact. In A is dat een genummerd lijntje (01 → 05) met
takken in de marge; in B een koperen lijn die links langs de secties loopt, bij elke sectie een knoop heeft en
zich tekent terwijl je scrolt.

### Ronde 1: homepage in twee varianten

Gelijk in beide: het concept, de echte tekst uit het docx, de foto's, het contactformulier (naam, e-mail,
telefoon optioneel, bericht), de footer. De volgorde van de inhoud: wat het is → behandeling → visie → over
Charlotte → contact.

**Variant A · stijl A** · leidend: KALEO (https://kaleotemplate.webflow.io/, Eagle `MH877H9IXHOB7`).
Dicht bij de huidige site, strakker.
1. Header wit, logo links, nav, omlijnde knop "Contacteer me".
2. Hero: de wei met galopperende paarden over de volle breedte, titel in kapitalen gecentreerd erboven, twee knoppen. *(KALEO: beeld + kapitalen.)*
3. 01 Equidael: gecentreerd statement in Palatino, korte tekst. *(KALEO/Montegrappa: statement.)*
4. 02 Behandeling: foto links, tekst rechts, drie feiten (± 90 minuten, bij jou thuis, droog en schoon), voorbehoud.
5. 03 Visie: olijfgroene band met het citaat, takken-ornament.
6. 04 Over mezelf: tekst links, foto rechts, disciplines als chips. *(helenjones: persoon met paard.)*
7. 05 Contact op crème: gegevens links, formulier in een kaart rechts.
8. Footer op olijf.
Beweging: enkel hover en focus (200 ms). Geen script.

**Variant B · stijl B** · leidend: Vitalis (https://vitalis-wellness.aura.build/, Eagle `MLRQ3L058A5VU`).
Gedurfder en rustiger.
1. Header op linnen, logo links, nav, pil-knop.
2. Hero zonder foto: grote serif, cursief accent, één knop; eronder drie tegels: schimmel, kaart met de feiten,
   paard in tegenlicht. *(Vitalis: serif + één knop + drie tegels.)*
3. De lijn begint. Intro: kop links, tekst rechts. *(Harbor: kop links met cursief, tekst rechts.)*
4. Behandeling: kop links, rechts vier rijen tussen haarlijnen (fascia, de techniek, voor wie, praktisch), voorbehoud.
5. Beeldband: de wei over bijna de volle breedte.
6. Visie: het citaat groot in de serif, gecentreerd.
7. Over mezelf op mosgroen: foto links, tekst rechts.
8. Contact: gegevens links, formulier in een zwevende kaart rechts. De lijn eindigt hier.
9. Footer op mosgroen.
Beweging: de lijn tekent zich bij het scrollen; blokken komen zacht binnen (opacity + 8 px, 600 ms). Eén extern
script (`js/lijn.js`). Zonder JS en met reduced motion staat alles er meteen, met de lijn volledig getekend.

### Ronde 1b: variant C en D (na feedback, 28-11-2026)

Feedback Nicolas: A en B lijken te veel op de vorige site; vertrek van Eagle (favorieten KALEO en Montegrappa,
ook Furna en Vitalis), bouw secties op basis van BYQ Supply, wees origineel. A en B blijven staan om te vergelijken.
Beide nieuwe varianten gebruiken de tokens van stijl B (stijl A is de oude look).

**Variant C · KALEO** (https://kaleotemplate.webflow.io/, Eagle `MH877H9IXHOB7`; ook Furna en BYQ `presence-intro-text-2`)
1. Ingezette foto (10 px marge, ronde hoeken) met de header erover, reuzegrote serif "één *geheel*", lead, "Ontdek".
2. Manifest gecentreerd in Jost met een klein vertakt teken in de zin. *(KALEO, Furna)*
3. Drie gestapelde, gekantelde foto's. *(KALEO)*
4. Beeldband met het woord "Fascia" en een knop. *(KALEO "Breath")*
5. Twee grote beeldkaarten met titel in kapitalen: ontspanning en beweeglijkheid, in zijn vertrouwde omgeving; voorbehoud.
6. Drie rijen Begrijpen · Voelen · In balans brengen (letterlijk uit de visie). *(KALEO The Land / Spirit / Vision)*
7. Over mezelf: label, foto, citaat, naam, daaronder een groot ingesprongen statement. *(BYQ Presence Intro & Text 2)*
8. Beeldband "Equidael komt naar jou". *(KALEO "Western Beauty")*
9. Slot: zin + knop, gegevens rechts, reuzegroot woordmerk "Equidael". *(KALEO footer)*

**Variant D · Montegrappa** (https://montegrappa-template.webflow.io/, Eagle `MH87AD2CIMDDH`; ook BYQ `kelvin-process-1`, `presence-intro-text-10`)
1. Ingezette foto, kop linksonder in Jost met een label erachter, tekst en knop rechtsonder.
2. Chip + gecentreerd statement + rij van drie: zandkaart, foto, moskaart. *(Montegrappa)*
3. Twee beeldtegels: "Fascia verbindt alles" en "90 min". *(Montegrappa stat-tegel)*
4. Tijdlijn "Vier stappen, één paard" met knopen op een koperen lijn. *(BYQ Kelvin Process 1; de lijn als concept)*
5. Visie in drie beeldkaarten met bijschrift. *(Montegrappa)*
6. Over mezelf: klein portret met naam links, grote serif-kop en tekst rechts. *(BYQ Presence Intro & Text 10)*
7. FAQ met vier vragen; de antwoorden komen letterlijk uit het docx. *(Montegrappa)*
8. Contactband op een foto met gegevens en een glazen kaart. *(Montegrappa)*
9. Mosgroene footer met reuzegroot woordmerk EQUI·DAEL in de twee logokleuren.

Nagekeken: geen overloop op 390, 768, 1024 en 1440; contrast op foto's verhoogd (donkerdere overlay).
Foto's (na feedback): 20 verschillende beelden, geen enkele dubbel per pagina, C en D delen er geen; zie `werk/ontwerp/mood.md`.
Screenshots: `werk/ontwerp/screens/home-c-*.png`, `home-d-*.png`. Op het canvas onder A en B.

Nieuwe tekst in C/D, ter goedkeuring door Charlotte: de tijdlijn (stap 01 "Je vertelt kort over je paard, via het
formulier of de telefoon"; de titels Contact, Voorbereiding, Behandeling, Het geheel), "Vier stappen, één paard",
"Fascia verbindt alles", "Equidael komt naar jou", "Alles wat je wil weten voor de eerste behandeling", de vragen
van de FAQ (de antwoorden komen uit het docx). Wie staat er op `foto's/equidael-3` (lachende ruiter op een schimmel) en op 9 juni/IMG_4942? Als dat Charlotte is, gebruiken we die als portret. Ook: mag de naam als groot woordmerk in een letter die niet die
van het logo is (C: Instrument Serif; D: Jost in kapitalen)?

### Lettercombinaties (28-11-2026)

Op vraag van Nicolas: vijf combinaties op dezelfde hero en sectie eronder (compositie variant D, kleuren stijl B).
Lokaal `werk/ontwerp/pages/letters-1.html` … `letters-5.html`, vergelijking in
`werk/ontwerp/screens/letters-vergelijking.png`; op het canvas als rij "Lettercombinaties" (per artboard aan te
passen via Tweaks). Alle letters SIL OFL, in productie zelf te hosten als woff2.

| # | Display + tekst | Karakter |
|---|---|---|
| 1 | Instrument Serif + Jost | huidig B: hoog contrast, smal, elegant |
| 2 | Fraunces (300) + Manrope | zacht, organisch, warm |
| 3 | Cormorant Garamond (500) + Hanken Grotesk | klassiek en verfijnd, het meest "luxe" |
| 4 | Josefin Sans (300, kapitalen) + Raleway | echoot het logo: geometrische kapitalen, ondertitel lijkt Raleway |
| 5 | Newsreader + Instrument Sans | rustig, redactioneel, het best leesbaar |

Nagekeken: alle letters laden, geen overloop op 390 en 1440. De gekozen combinatie vervangt de lettertokens
van stijl B (`--font-display`, `--font-body`); de typeschaal blijft.

### Ronde 1c: variant E en F, nieuwe stijlen (28-11-2026)

Vraag Nicolas: twee nieuwe homepages met een nieuwe stijl en andere foto's, één met letters 1 en één met letters 5,
de inhoud uit het Word-document, en eerst goed nadenken over wireframes en secties. Wireframe vanuit de inhoud:
[`werk/ontwerp/wireframe.md`](werk/ontwerp/wireframe.md). Beide varianten volgen dezelfde inhoudsvolgorde
(hero, intro, wat is myofasciale release, voor wie, praktisch, visie, citaat, over mezelf, contact) en gebruiken alle
tekst van het document letterlijk; nieuw zijn enkel knoppen en labels (Contacteer me, Voor elk paard, Praktisch,
De behandeling, Aan huis) en de formuliervelden.

**Stijl E "Avondweide"** (letters 1: Instrument Serif + Jost): donker espresso `#191812`, crème tekst `#f1eadb`,
koper `#c99a5f` als vlak en accent; boogvormige foto's (Furna), foto-hero over de volle breedte (KALEO).
Contrast: tekst 14,9:1, gedempt 7,8:1, koperen accenttekst 8,6:1, donker op koper 7,0:1, sterke lijn 3,9:1.

**Stijl F "Ochtendlicht"** (letters 5: Newsreader + Instrument Sans): kalkwit `#f7f6f1`, salie `#e8ece4`,
mosgroen vlak `#3f4f3c`, koper accent `#b57d40` en accenttekst `#8a5a2b`; gecentreerde hero met brede foto
(BYQ Babka Hero 4), indexrijen (Harbor), fotostrook (BYQ Presence Hero 3), oprichter (BYQ Babka Team Grid 2).
Contrast: tekst 14,8:1, gedempt 6,2:1, accenttekst 5,4:1, tekst op mosgroen 8,1:1, sterke lijn 3,3:1.

Foto's: 22 nieuwe, nergens anders gebruikt (zie `werk/ontwerp/mood.md`). E: avond- en staldonker; F: blauwe lucht.
Nagekeken: geen overloop op 390, 768, 1024 en 1440; alle letters laden. Op het canvas onder de lettercombinaties.

### Knopvariaties (28-11-2026)

**Canvasfout knoptekst (28-11):** op het canvas overschreef de algemene regel `.pagina a { color: inherit }` de
knopkleur, waardoor de tekst van volle knoppen de kleur van de omgeving kreeg (F: donker op donker; E: licht op koper).
Hersteld in `equidael.css` van het canvas met sterkere regels voor `a.btn-primair` en `a.btn-secundair`, ook bij
hover; de header-knop op een foto houdt zijn eigen kleur. Lokaal speelde dit niet. Bij de bouw: knopkleur nooit laten
verliezen van een algemene linkregel.

**Keuze knopvorm: 2, zinsvorm pil (Nicolas, 28-11-2026).** Toegepast via knoptokens voor elke stijl:
`--button-font: var(--font-body)`, `--button-size: 1rem`, `--button-weight: 500`, `--button-tracking: 0`,
`--button-case: none`, `--radius-button: 999px`, padding 0,85 × 1,5 rem (E: 1,05 × 1,9 rem, 52 px hoog). Geldt voor
alle knoppen en het gsm-knopje "Menu", in A tot en met F, de huisstijlbladen en op het canvas. Let op bij stijl A:
Gilroy heeft enkel Light en ExtraBold, dus de knoptekst valt daar terug op Light.

Vraag Nicolas: waarom altijd kapitalen, en de knoppen in variant E waren niet goed zichtbaar.
- **Kapitalen** kwamen uit één token: knoppen gebruikten de labelstijl (`--text-label-case: uppercase`, spatiëring
  0,08 tot 0,16 em), overgenomen van de oude site. Zes vormen naast elkaar op licht (F) en donker (E), elk primair,
  hover, focus en secundair: 1 kapitalen pil, 2 zinsvorm pil, 3 zinsvorm met pijlcirkel (BYQ Presence),
  4 afgeronde rechthoek, 5 serif cursief, 6 tekstlink met lijn. Lokaal `werk/ontwerp/pages/knoppen.html`,
  op het canvas als artboard "Knopvariaties". Voorstel: 2 of 3 als primaire knop, 6 voor tweede acties.
  Na de keuze komen er knoptokens: `--button-font`, `--button-size`, `--button-case`, `--button-tracking`.
- **Focus** (feedback): een rand van 2 px op de knop zelf, aan de binnenkant, zonder tussenruimte
  (`box-shadow: inset 0 0 0 2px`). Nieuwe token `--color-focus-knop` voor volle knoppen, gekozen op contrast met de
  vulling: A wit op koper 5,2:1 · B `#c9a274` op mos 5,4:1 · E espresso op koper 7,0:1 · F koper op mosgroen-zwart 4,6:1.
  Omlijnde knoppen gebruiken `--color-focus` (contrast met de achtergrond). Tekstlink: dikkere onderlijn + lichte tint.
  Geldt in alle varianten, de huisstijlbladen en het knoppenblad, lokaal en op het canvas.
- **Variant E**: de primaire knop is nu vol koper `#c99a5f` met donkere tekst (7,0:1; hover 8,6:1), 52 px hoog,
  en de header-knop is gevuld crème in plaats van een dunne omlijning op de foto.

### Keuze homepage en beweging F (28-11-2026)

**Nicolas: "doe eens F", met beweging zoals in de BYQ-secties.** Enkel de homepage; nog geen andere pagina's.
D vindt hij "ook wel goed": D blijft in beeld als alternatief of als bron voor een mix. Dit is nog geen
`Akkoord ontwerp`.

Beweging op F, alles in CSS (`werk/ontwerp/css/beweging-f.css`, op het canvas `project/beweging-f.css`), geen script
en geen pakket. Zonder ondersteuning van scroll-tijdlijnen of met `prefers-reduced-motion: reduce` staat alles in de
eindtoestand; geen tekst wacht op een animatie.

| Waar | Wat beweegt | Bron (BYQ Supply) |
|---|---|---|
| Hero | chip, titel, ondertitel en knoppen komen gespreid binnen (0,9 s, 0,12 s na elkaar); de brede foto zet uit van 58 % naar de volle breedte | Babka Hero 4 en 7 (expanding image) |
| Secties | koppen, kaarten, rijen en alinea's schuiven 28 px op en vervagen in bij het scrollen (`animation-timeline: view()`), gespreid per kolom | Babka / Presence "scroll into" |
| Foto's intro en over | lichte parallax binnen een kader 4:5 (±6 %) | Omnera parallax |
| Citaat | fotostrook van acht: één foto groot (448×332, gsm 280×208), de strook schuift elke 3,1 s één plaats op (2,2 s stil, 0,9 s overgang); pauzeert bij hover en met de knop "Fotostrook pauzeren" | Presence Hero 3 (slider) |
| Knoppen | de tekst schuift omhoog en de kopie komt van onder bij hover en toetsenbordfocus; de focusrand blijft op de knop | Presence knop |
| Voor wie, kaarten | foto zoomt licht in (1,08 / 1,04), de titel schuift 8 px op (enkel met een muis) | Harbor index / Babka Team Grid 2 |

Afwijking van de regel "geen lussen": de fotostrook loopt door, maar heeft een pauzeknop (≥ 44 px, met focusrand)
en staat stil onder reduced motion. Lokaal nagekeken: hero-animatie, doorschuiven van de strook, onthullen bij
scrollen, reduced motion, geen overloop op 390, 768, 1024 en 1440. Op het canvas zelf kan ik het niet nakijken.

### Prototype F met BYQ-secties (28-11-2026)

Nicolas: "ik heb het gevoel dat je niet de byq componenten gebruikt … er zitten geen next level geanimeerde secties in?"
Klopt: de eerste versie nam enkel de timing van twee BYQ-secties over, en een canvas-artboard scrollt niet, dus
scrollbeweging is daar niet te zien. Daarom een **scrollbaar prototype** naast het canvas:
`Prototype: https://claude.ai/artifact/H5iPw3udqcXHfKK2A5h8gC` (privé), lokaal `werk/ontwerp/proto/`
(`index.html`, `proto.css`, `proto.js`, verkleinde foto's in `proto/beeld/`; testpagina `_test.html`).

De BYQ-code is herschreven in gewone JavaScript met dezelfde waarden (geen GSAP, geen pakket). Per sectie:

| Sectie | BYQ | Beweging (waarden uit de BYQ-code) |
|---|---|---|
| Hero | Babka Hero 7 | kop laadt gespreid; daaronder een gewone brede foto die bij het laden openzet van 58 % naar de volle breedte (0,9 s). Eerst was dit het woordmasker (gem Text Mask Zoom); Nicolas: "past niet, gebruik een gewone foto" (28-11-2026) |
| Intro | gem Scroll Blur Reveal | de kernzin begint licht gekanteld (2,5°) en wazig; woord per woord scherp (blur 10 px → 0, stagger 0,16) |
| Intro, Over | gem Curtain Image Reveal | foto opent als een gordijn (0,9 s) en zoomt uit van 1,25 naar 1 |
| Behandeling | Reforma Value & Features 2 | kaarten Fascia en De behandeling blijven staan en schuiven over elkaar (sticky 120/200 px); kop komt op (700 ms) |
| Voor wie | gem Hover Peek List | foto zweeft mee met de muis (lerp 0,16, kantelt tot 8°), andere rijen dimmen; op gsm en touch staan de foto's in de lijst |
| Praktisch | Stringer Process 1 + gem Curtain Image Reveal | kop gecentreerd; drie stappen onder elkaar tussen dunne lijnen, elk met een vierkante foto die bij de stap past (rustend paard in het gras bij ± 90 minuten, paard in de staldeur bij vertrouwde omgeving, verzorgde schimmel in de stal bij droog en schoon); rijen komen op, foto's openen als een gordijn. Eerder: polaroidstapel, dan drie kolommen met liggende lijn; Nicolas: foto's passen niet per stap en de layout mocht anders (28-11-2026) |
| Visie | Presence Image & Gallery 3 + gem Sticky Media Swap | vastgezet podium (340vh): Begrijpen, Voelen, In balans brengen worden om beurt scherp; het beeld wisselt met een veeg die afwisselend van boven en onder komt (0,85 s), groot cijfer 01–03 schuift mee; klik op een stap springt erheen. Responsive nagekeken (29-11-2026): het podium staat nu onder de kop (76px) en enkel de actieve stap toont haar tekst, scherp; de andere tonen hun titel. Zo past alles ook op 1280×720 en 1024×768, waar de kop eerst onder de navigatie viel en de wazige tekst niet te lezen was |
| Koppen (alle h2) | zelfde als prototype D+F | woord per woord in met fade en blur (12px → 0) en 0,35em omhoog, 0,06 s per woord, zodra de kop 20 % in beeld is. Vervangt in de intro de scroll-gestuurde blur (die blijft enkel voor het citaat); de sectiekoppen schuiven niet meer als blok op. Nicolas: dezelfde kopanimatie als D+F (29-11-2026) |
| Citaat | gem Velocity Skew Marquee | twee fotobanden lopen tegen elkaar in (55 px/s), versnellen en hellen tot 8° met je scrolsnelheid, veren terug; knop "Fotobanden pauzeren" |
| Knoppen | Presence knop | tekst schuift omhoog bij hover en focus; focus blijft de rand op de knop |

Gsm: geen vastgezette visie en geen zwevende foto; het woordmasker en de rest werken wel. Reduced motion of geen
JavaScript: alles staat stil in de eindtoestand (foto in plaats van het woordmasker, één visiebeeld).
Nagekeken in headless Chrome op 1440 en 390 en met reduced motion: geen overloop, geen scriptfouten.
Nieuwe tekst enkel in het prototype: de melding na
"Verzenden" ("Dit is een prototype: er wordt niets verzonden.").
Open: GSAP of gewone JavaScript voor de echte site (Nicolas beslist); de Q-holte is per letter gemeten, een ander
woord vraagt een letter met een gesloten holte (O, Q, D, A).

### Woordmerk en prototype D+F (28-11-2026)

**Woordmerk.** Nicolas: "gebruik ook voor de navigatie bovenaan enkel de naam van het logo". Bron `werk/logo/equidael-only-name.eps`
(EQUI koper, DAEL mosgroen), omgezet met Ghostscript en bijgesneden naar `werk/stijl/merk/equidael-naam.png`
(2258 × 328; webversie 1600 × 232 in de prototypes). In beide prototypes staat het in de kop (20 px hoog, gsm 16 px).
In prototype D+F gebruikt het woordmasker (bij contact) het echte woordmerk in plaats van letters uit Newsreader; je duikt door de holte van
de Q (middelpunt 306,5 / 115,5, binnenstraal 98 in het beeld van 1600 breed). Voor de echte site is een SVG van het
woordmerk beter dan een PNG: vragen aan wie het logo maakte. Op het canvas (alle varianten A–F en de letterproeven) en in de
lokale artboards staat het woordmerk nu ook in de kop (22 px, gsm 17 px); in de voet blijft het volledige logo.

**Prototype D+F.** `Prototype D+F: https://claude.ai/artifact/2aDHFoYNGgtEyKwAKFWbrq` (privé), lokaal `werk/ontwerp/proto-df/`.
De opbouw en teksten van D (Montegrappa), in de stijl van F (Ochtendlicht, Newsreader + Instrument Sans), met de
foto's van D. Andere BYQ-secties dan in prototype F, zodat de twee echt verschillen:

| Sectie | BYQ | Beweging |
|---|---|---|
| Hero (D: kop linksonder op de foto) | Babka Hero 7, op de scroll | regels rijzen op bij het laden; de ingezette foto zet open tot de volle breedte en zoomt van 1,12 naar 1 |
| Intro + drie blokken | gem Scroll Text Reveal | woorden rijzen op (115 % → 0, power3.out, stagger 0,35); blokken komen gespreid op; foto met parallax |
| Fascia verbindt alles | eigen sectie, richting B uit het storyboard (`proto-df/storyboard-fascia.png`), gekozen door Nicolas op 29-11-2026 | vastgezet podium (320vh): links kop en tekst vast, rechts drie uitsneden van hetzelfde paard in galop (hals, schouder, achterhand) in een zigzag. Een koperen lijn tekent zich op de scroll van detail naar detail; elk detail wist open als de lijn er aankomt, met een stip waar de lijn het lichaam raakt. De tweede alinea komt in bij de schouder. Op gsm staan de uitsneden onder de tekst, de lijn tekent mee met de scroll zonder vastzetten. Reduced motion: alles staat er, de lijn volledig. Vervangt de acht stroken (Stringer Hero 14), die Nicolas anders wou (29-11-2026). Foto's: drie scherpe close-ups uit de shoot van 27 mei, elk een ander paard: hals (IMG_4374), schouder (IMG_4383), achterhand (IMG_4349). Eerst drie uitsneden uit één galopfoto (28 mei/IMG_4459); Nicolas: betere foto's (29-11-2026) |
| Vier stappen (D-tijdlijn) + 90 min | gem Expanding Image Panels + Babka Stats 1 | vanaf 768px een vastgezet podium (320vh): kop en vier fotopanelen blijven staan, elke stap krijgt ongeveer een halve schermhoogte scroll; het actieve paneel klapt open (flex-grow 4,2, 0,7 s) en toont tekst. Klik of pijltjes openen een stap en laten de pagina naar dat punt glijden. In stap 3 telt 90 min op (1,4 s). Op gsm vier gewone kaarten onder elkaar (foto boven, tekst eronder), niets klapt dicht. Reduced motion: niet vastgezet, panelen blijven klikbaar. Eerder liepen de panelen mee met de gewone scroll; Nicolas: te rap, kaarten niet te lezen op gsm (29-11-2026) |
| Visie | Nextwell Image & Gallery 1 (zonder vastgezette kop) | kop gewoon bovenaan; de drie beelden in een verspringend raster wissen open (0,7 s) en drijven elk op een eigen snelheid (parallax). Eerst bleef de kop vastgezet achter de beelden staan; Nicolas: "teksten door elkaar als je scrollt, achtergrond heading blijft tonen" (28-11-2026) |
| Over mezelf | (Nextwell-wis) | foto van Charlotte te paard, lachend (Amigo/IMG_5162), opent vanuit het midden |
| Vragen (D-FAQ) | Kelvin FAQ 1 | antwoord schuift open in 0,5 s, het plusje draait 45° |
| Contact (D: band op een foto; foto: twee paarden met de hoofden tegen elkaar in de zon, 27 mei/IMG_4323, in plaats van de schimmel in de wei) | gem Text Mask Zoom | vastgezet podium (380vh): door de Q van het woordmerk de wei in, dan verschijnt de contactband; knoppen naar #contact springen naar het einde |
| Voet | — | groot woordmerk in licht |

Koppen (alle h2 behalve contact, 28-11-2026): woord per woord in met fade, blur 12 px → 0 en 0,35em stijging (0,9–1,1 s,
expo, 0,06 s na elkaar) zodra de kop 20 % in beeld is. Eerst rezen de woorden op de scroll; bij stilstaan bleef een kop
half verschoven staan.

Op gsm: de fascia-sectie wordt niet vastgezet en er is geen parallax in de visie.

Navigatie (beide prototypes, 28-11-2026): elke link naar een sectie scrolt vloeiend (eigen tween, ease-in-out, 0,7–1,6 s
naargelang de afstand, stopt bij scrollen met wiel of vinger) en landt net onder de kop; focus gaat mee naar de sectie.
In D+F gaan links naar #contact naar het einde van de duik. Met reduced motion springt de pagina meteen.

Na feedback (28-11-2026): de losse 90-min-sectie stond alleen met veel ruimte eronder, en vier kaarten waren te weinig
voor een zijwaartse baan. Beide zijn samengevoegd tot de uitklappende panelen hierboven; nieuwe foto's daarin:
bruin-frontaal, schimmel-stal, kudde-graast (tegenlicht schoof mee naar stap 3). Reduced motion en
zonder JavaScript: alles in de eindtoestand. Nagekeken op 1440 en 390 en met reduced motion: geen overloop, geen
scriptfouten. De teksten komen uit D (ronde 1b); de nieuwe zinnen van D staan al bij "Open bij het ontwerp".

### Prototype D+F met inhoud F (06-12-2026)

Feedback van Charlotte (via Nicolas, 06-12-2026): het ontwerp van D+F is mooi, maar ze wil de inhoud van F; "de 4
stappen mogen weg"; andere foto's. Ze schrijft de teksten mogelijk zelf nog uit; deze versie gebruikt de teksten van
F letterlijk, zodat haar tekst er later in kan.

`Prototype D+F met inhoud F: https://claude.ai/artifact/T4Ts4XoBRCy9ZwCHakMhiB` (openbaar gedeeld),
lokaal `werk/ontwerp/proto-mix/` (`mix.css`, `mix.js`, vertrokken van `proto-df`).

| Sectie (volgorde van F) | Vorm (D+F) | Beweging |
|---|---|---|
| Hero | ingezette foto, kop linksonder; tag, sub, Contacteer me en "Wat is myofasciale release?" uit F | foto zet open bij het scrollen (Babka Hero 7) |
| Intro | drie blokken: tekst (lucht), foto met parallax, feiten ± 90 minuten / Aan huis (salie) | kop woord per woord, blokken komen op |
| Behandeling | de fascia-sectie van D+F met kop "Wat is myofasciale release?"; 01 Fascia en 02 De behandeling op dezelfde plek, voorbehoud eronder | vastgezet (320vh) vanaf 1100 × 700: lijn en uitsneden zoals D+F, 01 gaat over in 02 bij de schouder. Smaller of lager: niet vastgezet, beide stappen onder elkaar |
| Voor elk paard | nieuw: de zin van F over drie staande foto's (recreatief, sport, in zijn vel) | kaarten komen na elkaar op, foto's met parallax |
| Praktisch | nieuw: drie kolommen met foto, nummer, titel en tekst van F, voorbehoud eronder | foto's wissen open (Nextwell, 0,12 s na elkaar), 90 telt op |
| Visie | mozaïek van D+F met de volledige teksten van F | wissen open, drijven op eigen snelheid |
| Citaat | nieuw: groot citaat op merkvlak (zonder de fotobanden van F) | woord per woord zoals de koppen |
| Over mezelf | D+F-opbouw met alle tekst van F (h3, drie alinea's, citaat) | foto wist open vanuit het midden |
| Contact | woordmasker van D+F, band met "Graag meer weten?" en de gegevens van F | duik door de Q |
| Formulier | het formulier van F op een witte kaart (verstuurt niets) | komt op |

Weg: "Vier stappen, één paard" (de panelen), de FAQ (die bestond enkel in D+F) en "Vragen" in de nav. Nagekeken op 390,
768, 1024 en 1440 en met reduced motion: geen overloop, geen scriptfouten.

Open bij deze versie:
- Bedoelt Charlotte met "de 4 stappen" enkel de panelen van D+F, of ook de drie praktische punten van F (nu wel
  behouden, als kolommen)?
- Mag de FAQ echt weg? De antwoorden staan nu al in Praktisch.
- De foto's zijn een voorstel tot Charlotte kiest (zie `werk/ontwerp/mood.md`). De fascia-close-ups zijn behouden.
- Haar eigen tekst vervangt later de tekst van F.

**Feedback Charlotte (07-12-2026), verwerkt op dezelfde link (nu openbaar):**
1. "Naast Equidael mijn paardje van het logo" → in de kop staat het paard uit het logo naast het woordmerk
   (`beeld/paard-logo.png`, uitgesneden uit `werk/stijl/merk/logo-equidael.png`; 38px hoog, 30px op gsm).
2. "Voor elk paard" en "Praktisch" zonder foto's, bij de tekst van Behandeling → beide zijn nu tekst op hetzelfde
   donkergroene vlak, direct onder Behandeling, met een haarlijn ertussen. Voor elk paard: kop links, de drie regels
   rechts. Praktisch: drie kolommen tekst, 90 telt nog op. Het dubbele voorbehoud onder Praktisch is weg (het staat al
   bij Behandeling). Zes foto's minder op de pagina.
3. Het blok ± 90 minuten / Aan huis naast de foto van het bruine paard is weg; de intro is nu tekstblok + foto. De chip
   "Equidael" boven de kop staat er nog (lezing: enkel het blok moest weg).
4. Andere foto's: Charlotte stuurt ze door, in de volgorde van de site. Nog niet verwerkt.

Nagekeken op 390, 768, 1024 en 1440: geen overloop, geen scriptfouten.

**Feedback Charlotte, deel 2 (07-12-2026), verwerkt op dezelfde link:**
- Foto's in de volgorde van de site: hero `hero-schimmel` (9 juni/IMG_4983), intro `bruin-bles-paddock` (27 mei/IMG_4340),
  Visie `vos-gras`, `neus-aan-neus` (foto's/equidael-5), `twee-bruinen-paddock` (27 mei/IMG_4324), contact achter het
  woordmerk `kudde-hoeve` (selectie/IMG_4491, "die moet als laatste achter dat woord"). De hero kreeg een donkerder
  verloop links, anders leest de witte kop niet op de lichte schimmel.
- **Open:** de vos in het hoge gras die Charlotte stuurde, staat niet in de fotomappen en draagt de handtekening van
  een fotograaf. `vos-gras` (9 juni/IMG_4917) staat er voorlopig in de plaats. Nodig: het origineel zonder
  handtekening, of de naam van de fotograaf voor een vermelding.
- Spierlijnen op de drie close-ups bij Behandeling: dunne lichte lijnen (SVG over de foto) die zich tekenen zodra de
  foto openwist. Hals: rand van de splenius, de halsgroef langs de brachiocephalicus, de rand van de kaakspier. Schouder:
  brachiocephalicus, trapezius, schouderblad, rand van de triceps. Achterhand: kruis (gluteus), biceps femoris,
  semitendinosus. **Een schets, niet nagekeken:** Charlotte moet de ligging goedkeuren of aanduiden wat anders moet
  (bv. met Markeer in Foto's op haar gsm); de lijnen zijn eenvoudig te verleggen.
  **Bijgewerkt (07-12-2026):** de lijnen komen nu uit de tekeningen die Nicolas via ChatGPT liet maken
  (`werk/spier-lijnen/`), overgetrokken als vectorpaden op de originele foto's (27 mei/IMG_4374, IMG_4383, IMG_4349).
  De foto's van ChatGPT zelf zijn niet gebruikt: bij hals en schouder had het de foto opnieuw getekend en was de
  "transparante" versie een ingebakken dambord. Hals: 4 lijnen, schouder: 6, achterhand: 6; ze tekenen zich na
  elkaar. Anatomie nog na te kijken door Charlotte.
  **Variant met opvulling (08-12-2026):** hals en achterhand gebruiken nu de echte transparante PNG's uit
  `werk/spier-lijnen/variant-spierlijnen/` (`paard_hals_transparant.png`, `achterhand_spieren_transparant.png`) als
  laag over de originele foto (`beeld/spier-hals.png`, `beeld/spier-achterhand.png`; past exact). Vlakken wit op 16 %,
  lijnen #F7F6F1. De andere achterhand-variant ("Anatomical Muscle Overlay Horse") is niet gebruikt: ChatGPT tekende
  de foto opnieuw met een andere uitsnede. Voor de schouder was er geen variant: daar staan de lijnen van gisteren
  (SVG) met het schouderblad opgevuld in dezelfde stijl. Beweging: de laag wist van links naar rechts open zodra de
  foto open is (geen lijn-voor-lijn meer, want de PNG's zijn beelden).
  **Nieuwe hals (08-12-2026, keuze Nicolas):** de hals gebruikt nu "Horse Neck Muscle Contour Overlay" uit dezelfde
  map: een extra band op de hals, een lijn binnenin de wang en een wang die verder doorloopt. De transparantie van dat
  bestand was een geschilderd dambord, dus de lijnen zijn met de hand overgetrokken als SVG in dezelfde stijl als de
  schouder (`beeld/spier-hals.png` is weg). Waar ChatGPT de opvulling liet vervagen, loopt ze zacht uit via een masker.
  "Anatomical Muscle Map of a Horse" is niet gebruikt: dat is een opnieuw getekende foto. Vergelijking:
  `werk/spier-lijnen/hals-vergelijking.jpg`.
  **Schouder met opvulling (08-12-2026):** `paard_schouder_transparant.png` (echte transparantie, past exact op de
  originele foto) vervangt de zelf getekende SVG, als `beeld/spier-schouder.png`. Daarmee gebruiken hals, schouder en
  achterhand alle drie de ChatGPT-lijnen met opvulling; de hals als overgetrokken SVG, de andere twee als PNG.
  **Gelijke lijnen (08-12-2026, opmerking Nicolas: hals leek dikker):** de hals-SVG volgt nu exact de PNG's: lijn
  #F7F6F1 die meeschaalt met de foto (geen vaste schermdikte meer), even dik op het scherm als de PNG-lijnen (±3,5 px op
  2048, rekening gehouden met de kleinere zoom 1,2 van de hals), en vulling rgb(249,243,243) op 17 % zoals in de PNG's.
- Ritme van de achtergronden (08-12-2026, opmerking Nicolas: Behandeling, Voor elk paard en Praktisch waren drie
  donkergroene secties na elkaar). Voor elk paard en Praktisch staan nu samen op één zandkleurige band (`--zand`,
  donkere tekst), met een dunne lijn ertussen. Drie varianten vergeleken (beide zand / zand + salie / zand + groen);
  gekozen voor beide zand: één rustige band, duidelijk anders dan het crème van Visie. Volgorde nu: crème (intro),
  groen (behandeling), zand (elk + praktisch), crème (visie), groen (citaat), salie (over), foto (contact), salie
  (formulier), groen (footer). Contrast op zand: tekst 12,98, gedempt 5,46, nummers 4,75.

**Feedback Charlotte, deel 3 (08-12-2026, WhatsApp via Nicolas), verwerkt op dezelfde link:**
- Behandeling, 02 De behandeling: haar nieuwe tekst ("Door gerichte manuele technieken wordt gewerkt aan het
  verminderen van spanningen en bewegingsbeperkingen in het weefsel. Zo ondersteunen we de natuurlijke soepelheid en
  beweeglijkheid van het lichaam, met aandacht voor het comfort en het bewegingspatroon van het paard.") vervangt
  "Het doel is ontspanning en een betere weefselbeweeglijkheid te ondersteunen." De eerste zin (wat MFR is) blijft.
  **Na te vragen:** of ze die eerste zin ook weg wil (beide zinnen zeggen "gerichte").
- Voor elk paard: "Da hoeft nie met die 1,2,3" → geen genummerde lijst meer maar één zin, elk zinsdeel op een eigen
  regel, zonder nummers en zonder lijnen (`.elk-zin`).
- "Voor de tweede foto zoek ik nog andere, die van nu past niet binnen de afmeting" → de tweede foto in haar volgorde is
  de intro-foto. `bruin-bles-paddock` (paardenhoofd dat het kader vult, oren tegen de rand) is vervangen door haar
  voorstel `bruin-graast-wei` (selectie/IMG_4948: bruin paard graast, hoeve en tweede paard achteraan), uitsnede 38 %
  horizontaal zodat het paard heel blijft op gsm.
- **Spierlijnen weg (08-12-2026):** Charlotte: "die getekende spieren gaan best weg. Het is totaal niet realistisch.
  Ligging vd spieren klopt niet." Alle drie de overlays (hals-SVG, `spier-schouder.png`, `spier-achterhand.png`) zijn
  uit de pagina, net als hun CSS, de `spier-aan`-toggle in `mix.js` en de vermelding in de aria-label. De close-ups en
  de koperen draad blijven zoals voorheen. Geen spierlijnen meer voorstellen zonder dat Charlotte de ligging zelf
  aanlevert of nakijkt. De bronbestanden staan nog in `werk/spier-lijnen/` en lokaal in `proto-mix/beeld/`.
- Intro-kop, nieuwe formulering van Charlotte: "Het paardenlichaam is een complex samenspel van spieren, fascia, botten,
  gewrichten en andere lichaamsstructuren. Alles staat met elkaar in verbinding en beïnvloedt elkaar voortdurend."
  Omdat de kop zo twee zinnen lang wordt, begint de tweede zin op een eigen regel in de gedempte kleur (`.kop-vervolg`,
  contrast 6,3). De tekst zelf is ongewijzigd.
- Voor elk paard en Praktisch elk een eigen vorm (08-12-2026, opmerking Nicolas: de twee leken te veel op elkaar). Zelfde
  zandband, andere compositie:
  - **Voor elk paard** = één grote uitspraak (BYQ Kelvin Intro Text 4, https://app.byq.supply/sections/kelvin-intro-text-4):
    chip, de kop als display (tot 5,5rem), de zin schuin en gedempt eronder, op desktop naar rechts verschoven, met een
    kort koperen streepje. Beweging (BYQ Stringer Intro Text 2): de woorden van kop en zin kleuren één voor één in van
    15 % naar vol op de scroll; de kop is vol rond het midden van het scherm. Reduced motion en zonder JS: alles vol.
  - **Praktisch** = bento van kaarten (BYQ Presence Value Features 2, https://app.byq.supply/sections/presence-value-features-2,
    en Avenir Bento 3 voor het grote getal): links een donkergroene kaart met "± 90" groot (telt op), "minuten" als label
    en de tekst onderaan; rechts twee crème kaarten met een lijnicoon (huis, druppel), kop en tekst. Geen 01/02/03 meer.
  - Teksten ongewijzigd. Contrast: eenheid 6,3, tekst groene kaart 7,39, getal 10,75, iconen 5,42, kaarttekst 6,24,
    zin op zand 5,46. Getest op 390, 768, 1024, 1440 en reduced motion: geen overloop, geen fouten.
- Contactsectie, vijf varianten (08-12-2026, opmerking Nicolas: het formulierblok na de duik is saai). Vergelijkingspagina
  `werk/ontwerp/proto-mix/contact-varianten.html` (link onderaan de homepage), de huidige versie bovenaan als vorige. De
  duik door de Q en de contactband blijven; enkel het formulierblok verandert. Enkel bestaande tekst.
  1. **Persoonlijk** (BYQ Presence Contact 1): de zin uit het berichtveld als grote kop, Charlotte met foto, naam en
     e-mail, formulier zonder kaart. **Aanrader.**
  2. **Tegels** (BYQ Butterfly Contact 1): vier tegels met icoon (e-mail, WhatsApp, waar, volg), formulier in witte kaart.
  3. **Donker met foto** (BYQ Nextwell Contact 2): op donkergroen een crème formulierkaart naast een schimmelportret.
  4. **Redactioneel** (BYQ Rise n Shine Contact 2 + Echo Contact 3): het woord Contact groot, gegevens als lijst, velden
     als lijnen in Newsreader.
  5. **Gecentreerd met wei** (BYQ Baseframe Contact 4): smal formulier in het midden, brede foto eronder.
  **Gekozen: variant 1** (Nicolas, 08-12-2026), nu in de homepage: crème achtergrond, kop "Vertel kort over je paard en
  wat je opvalt." (de zin uit het berichtveld, dat nu geen placeholder meer heeft), Charlotte met foto, naam en e-mail,
  velden op salie. De vergelijkingspagina blijft als archief.
  Onderrand van de velden weg (opmerking Nicolas, 08-12-2026: past niet). **Let op:** een veld is nu enkel herkenbaar aan
  het salievlak (contrast met crème 1,1:1, WCAG 1.4.11 vraagt 3:1 voor de rand van een veld); de labels erboven en de
  focusrand dragen het. Na te kijken in de QA.
  **Open:** wie staat op `schimmels-persoon.jpg` (variant 5), mag die foto online? Varianten 2 en 4 herhalen de gegevens
  uit de contactband; bij die keuze gaan ze uit de band.
- Footer, vijf varianten (08-12-2026, vraag Nicolas). Vergelijkingspagina `werk/ontwerp/proto-mix/voet-varianten.html`
  (link onderaan de homepage), de huidige als vorige. Enkel bestaande tekst, behalve "Naar boven" in variant 3 (open).
  1. **Grote navigatie** (BYQ Kelvin Footer 7): de vier secties als grote serif-links met pijl en lijnen, zin en contact
     links, woordmerk onderaan. **Aanrader.**
  2. **Woordmerk dat meeschuift** (BYQ Kelvin Footer 1): bijna zwart, één rustige rij met knop, het woordmerk reusachtig
     op 10 % dat zijwaarts meeschuift op de scroll (stil onder reduced motion).
  3. **Licht en gestructureerd** (BYQ Stringer Footer 2): op zand, paardlogo en zin, drie kolommen, knop naar boven.
  4. **Woordmerk en zin bovenaan** (BYQ Kelvin Footer 4): woordmerk klein links, zin groot schuin rechts, contact met
     knop "Contacteer me", twee kolommen.
  5. **Kaart met foto** (BYQ Altrum Footer 1): afgeronde groene kaart op crème met `twee-bruinen-wei.jpg` links.
  **Gekozen: variant 4** (Nicolas, 08-12-2026), nu op de homepage (`footer.voet` met `.voet-boven`, `.voet-midden`,
  `.voet-contact`). Nieuw t.o.v. de vorige footer: het e-mailadres is een mailto-link en er staat een knop
  "Contacteer me" naar het formulier (bestaande tekst van de site). "Naar boven" (variant 3) valt weg, dus geen open vraag
  meer. De vergelijkingspagina blijft als archief; de vorige footer daar houdt zijn oude regels via `.voet-oud`.
- Tekst Behandeling (Nicolas, 08-12-2026): "fasciaal netwerk" wordt "fasciaal systeem" in `proto-mix`. De oudere
  prototypes (`proto`, `proto-df`) en de huisstijlbladen houden de oude tekst; neem de nieuwe mee in de bouw.
- Foto Over mezelf: volledige foto (3:2) in plaats van een staande uitsnede, zodat het hoofd van het paard zichtbaar is.
- Visie, Begrijpen: "op het eerste gezicht zichtbaar is" → "op het eerste zicht waarneembaar is".
- Contact: geen telefoon meer. Contactband en footer tonen WhatsApp (`wa.me/32468126815`, link "Stuur een bericht" =
  nieuwe tekst, na te kijken), het telefoonveld is uit het formulier. **Open:** is 0468 12 68 15 ook het
  WhatsApp-nummer?

### Aanbeveling

**Na ronde 1b: D**, met de hero en de beeldstapel van C als mogelijke mix. D vertelt het meest (verloop, FAQ,
praktische feiten) en heeft de lijn als tijdlijn; C is het mooiste beeldverhaal maar zegt minder over de behandeling.

Eerder, tussen A en B: **B.** Het concept (de lijn) leeft daar echt: het beweegt, verbindt en eindigt bij contact. De hero zonder foto
laat het logo en de boodschap ademen, en de drie tegels geven meteen de praktische feiten. A is veilig en
herkenbaar, maar de zware kapitalen en de wazige hero lijken nog op de oude site. Mengen kan, bv. B met A's
genummerde secties, of B met de foto-hero van A.

### Nagekeken (ronde 1)

- Geen horizontale overloop op 390, 768, 1024 en 1440 (A had 96 px door de ornamenten: opgelost).
- Contrast volgens de tokens; focusring zichtbaar op knoppen, links en velden.
- Gsm-menu werkt zonder JavaScript (`<details>`). Knoppen en velden ≥ 44 px.
- Zonder JS (B): alle tekst en beelden zichtbaar. Reduced motion: eindtoestand.

### Nieuw in code (als het zo blijft)

- Token `--color-accent-heading` (al in `tokens.css`).
- Componenten: header met `<details>`-menu, feitenrij, voorbehoud, chip, contactkaart, footer op merkvlak;
  A: genummerde sectiekop, ornament; B: tegelrij, haarlijnlijst, lijn met knopen + `lijn.js`.

### Open bij het ontwerp

- Voorgestelde nieuwe tekst (Charlotte keurt goed): "Bij jou thuis", "Zo is het paard klaar voor de behandeling",
  "Vertel kort over je paard. Ik neem contact op om samen te bekijken wat het nodig heeft.", "Je gegevens
  gebruiken we enkel om je te antwoorden.", formulierlabels. De rest komt letterlijk uit het docx of de oude site.
- Is de vrouw op `schimmel-wei-persoon.jpg` (9 juni/IMG_4942) en de ruiter op Amigo/IMG_5162 (prototype D+F, Over mezelf) Charlotte? De alt-teksten gaan daar nu van uit.
- Een liggende (horizontale) versie van het logo voor de header: het staande logo is op 64–80 px nauwelijks leesbaar.
- Behandelbeeld (handen op het paard) en een portret: nu vervangen door paardenportretten.

### Akkoord en overdracht naar de bouw (16-12-2026)

Akkoord ontwerp: Nicolas, 16-12-2026. Het goedgekeurde ontwerp is `werk/ontwerp/proto-mix/` (homepage D+F met
inhoud F, contact variant 1, footer variant 4), gedeeld op https://claude.ai/artifact/T4Ts4XoBRCy9ZwCHakMhiB.
De vergelijkingspagina's (`contact-varianten.html`, `voet-varianten.html`) zijn archief en gaan niet mee.

Beslist door Nicolas (16-12-2026):
- Platform: de Vexio-starter in een eigen repo (niet Webflow). Start met `vexio-nieuwe-site` in een verse sessie.
- Scope eerste livegang: de one-pager uit het prototype, plus een privacypagina en een 404. Aparte pagina's
  (Behandeling, Over Charlotte, Contact) kunnen later.
- Geen tracking: Google Analytics verdwijnt, geen cookiebanner nodig.

Voor de bouw (uit het prototype, niet één op één kopiëren):
- Letters Newsreader en Instrument Sans (SIL OFL) zelf hosten als woff2; het prototype laadt ze nog van Google Fonts.
- Beelden: `proto-mix/beeld/` weegt 8,6 MB (tot 750 kB per foto). Omzetten naar AVIF/WebP met `srcset` en vaste
  maten. Enkel de beelden die `index.html` gebruikt; `spier-*.png` gaan niet mee (anatomie niet nagekeken).
- Weg uit de code: de prototypebalk onderaan (links naar varianten), `contact-var.*`, `voet-var.*`, `_test.html`.
- Toevoegen: `<title>`, meta description, Open Graph-beeld, favicon uit het beeldmerk, `lang="nl"`, structured data
  (LocalBusiness) enkel met gegevens die Charlotte bevestigt.
- Beweging: `mix.js` als eigen extern bestand, alles achter `.js.beweeg`, eindtoestand onder reduced motion (zoals nu).
- Formulier: het prototype verstuurt niets (`action="#"`). Er moet een verwerking komen (zie open vraag 15); bedank-
  en fouttoestand ontwerpen volgens de bestaande `[data-melding]`.
- CSP zonder inline scripts; geen externe diensten behalve wat de formulierverwerking vraagt.
- Na de bouw: `site-qa` in een verse sessie. Live zetten doet Nicolas, na akkoord van Charlotte.

Moet rond zijn vóór live (blokkerend):
- Charlotte keurt alle tekst op de pagina goed, ook de voorgestelde nieuwe tekst (zie "Open bij het ontwerp" en de
  notities bij proto-mix), of levert haar eigen tekst.
- Contactgegevens bevestigd (vraag 1) en of 0468 12 68 15 het WhatsApp-nummer is.
- Wie op `charlotte-schimmel.jpg`, `ruiter-schimmel.jpg` en `schimmels-persoon.jpg` staat, en of die foto's online mogen.
- Privacyverklaring: tekst en wie ze goedkeurt (vraag 12), ook zonder tracking nodig voor het formulier.
- Formulierverwerking gekozen en getest (vraag 15).

## Bouw (16-12-2026)

Gebouwd op de branch `nieuwe-site`, vanuit `werk/ontwerp/proto-mix/`. De starter was al bij (`npm run sync-starter`:
104 bestanden gelijk, niets verouderd).

### Lettertype

Newsreader (koppen, met de italic als nadruk) en Instrument Sans (tekst), SIL OFL, zelf gehost via `npm run font --
"Instrument Sans" --display "Newsreader"` (60 + 120 kB). Satoshi is weg. Geen andere klant heeft deze combinatie.
Stem `compact` (knoppen 16px medium, labels 15px), vorm `pill`: zo stond het in het prototype.

### Knoppen en beweging

`src/design.ts`: knop `stagger`, link `center`, pijl `nudge`, pagina `fade`, hero `intro`, iconen `light`. De
combinatie staat bij geen andere klant. `hero: 'intro'` omdat de hero-rise uit het prototype de binnenkomst is.

`ui/Button.astro` (eigen wijziging t.o.v. de starter):
- de lichte primaire knop vult bij hover met mos (`--color-brand`);
- de donkere knop is canvas, met een witte vulling;
- de focus is een lijn binnen de knop (`-outline-offset-5`) in koper (`smaak.md`).

### Navigatie

Navigatie uit BYQ `presence-navigation-bar-1`, door geen andere klant gebruikt. Op desktop staan het paardje en het
woordmerk, drie links en de CTA. Onder 991 px enkel het merk en een knop "Menu"/"Sluiten" (`menu.ts`). Het paneel
heeft grote links, de CTA over de volle breedte en WhatsApp. Bij het scrollen krijgt de balk een vlak
(`is-gescrold`).

### Pagina-opbouw

Eén pagina, zoals beslist, plus `/privacy` en 404. De secties staan in `src/components/sections/equidael/`, met de
herkomst bovenaan elk bestand:
Hero → Intro → Behandeling (drie details) → Elk paard → Praktisch → Visie → Citaat → Over mezelf → ContactBand
(de koperen lijn tekent de Q van het woordmerk, de Q gaat open als lens op de wei; eigen code sinds 16-12-2026) → Contact (BYQ `presence-contact-1`) →
Footer (BYQ `kelvin-footer-4`).

De CSS staat in `src/styles/equidael.css`: `mix.css` op de tokens, met de resets in `@layer base`. De beweging
staat in `src/scripts/equidael.js`, de port van `mix.js`: één rAF-lus, alles achter `.js.beweeg`, en de eindtoestand
onder reduced motion of zonder JS. De entrances van het prototype (`data-op`) zijn `data-entrance` geworden, met
100 ms vertraging voor het tweede blok.

Het logo is uit de EPS overgetrokken naar SVG (`src/assets/logo/wordmark.svg` en `mark.svg`). De kleuren zijn uit de
EPS gemeten en volgen `--logo-copper`/`--logo-green`. Favicons: het paardje in koper op papier (`npm run icons`). Op
16 en 32 px is het fijn en vaag; een vereenvoudigd beeldmerk zou beter zijn (open vraag 13).

De foto's gingen via `npm run photos` (metadata weg) naar `src/assets/foto/`, uit de originelen in
`werk/backup-foto's`. Het linkvoorbeeld (`og/og-image.html`) gebruikt de hero-schimmel, het woordmerk en "Een paard
als één geheel."

### Primaire actie

"Contacteer me" in de nav gaat naar `/#contact`, en daar staat het formulier. Er is nog geen `formId`: zonder een
formId opent het formulier het mailprogramma met het bericht ingevuld (de fallback van de starter). Vexio Forms of
een andere verwerking blijft open (vraag 15).

### Afwijkingen van het prototype

- Het bolletje voor de chip/eyebrow is weg: CLAUDE.md verbiedt een streepje of bolletje voor een eyebrow.
- De demo-onderdelen van de starter zijn verwijderd (voorstel, DemoBadge, Practical, Faq …), want dit is een klant.
- De velden hebben een onderlijn van 1px in `--color-ink-muted` (QA 16-12-2026, op vraag van Nicolas): het
  saliegroene vlak alleen haalde 1,11:1 tegen het canvas, onder WCAG 1.4.11 (≥ 3:1). De lijn haalt 5,6:1 tegen het veld
  en 6,2:1 tegen het canvas. Ze is een achtergrond, geen `border-bottom`: een rand volgt de ronde hoeken en krult op.
- De fout- en bedanktoestand van het formulier is nieuwe tekst, in de je-vorm. Charlotte moet die goedkeuren.
- Sterker verloop onder de tekst op de hero en de contactband, en de hero-tag als donkere chip in plaats van wit
  (QA 16-12-2026, op vraag van Nicolas): de tekst haalde 1,5 tot 4,2:1 op de foto's. Nu alles ≥ 4,5:1 (hero laagste
  7,2:1, band 4,8:1). De band meet `contrast-media` enkel met `--css=werk/qa/band-eind.css` (eindtoestand: lens open).
  Op gsm (< 600 px) begint het verloop van de band hoger en donkerder, op 320 px ook dat van de hero: daar staat de kop
  op de lucht of de mist (QA 16-12-2026, ook gemeten op 320×700: alles ≥ 5,0:1).
- **Contactband: de beweging is anders, het idee blijft** (16-12-2026, Nicolas: "keep the idea, change the movement").
  De gem `text-mask-zoom-01` (vastgezet podium van 380vh, duik door de Q) stond ook op twee andere klantsites. Nu,
  in eigen code: de koperen lijn van het concept tekent de ring en de staart van de Q, de andere letters wijken, en het
  oog van de Q gaat open als een lens tot de hele band, met de koperen rand mee; dan komt de band met de gegevens.
  Geen pin (Behandeling blijft de enige vastgezette sectie), de pagina is 2,8 schermen korter. Op de scroll terwijl de
  band binnenkomt, klaar als de band bovenaan staat; daar landen ook de links naar `#contact`. Charlotte zag de duik;
  zij ziet dit op de preview.

### Uitzonderingen

- **Je-vorm:** de site spreekt in de ik-vorm van Charlotte en zegt "je" tegen de lezer, zoals haar eigen tekst
  (projectprofiel, "Blijft"). QA waarschuwt hiervoor; dat is bewust.
- **CSP:** de overdracht vraagt een CSP zonder inline scripts. De starter zet zeven kleine inline scripts in de
  build: de `<head>`-gating van de overgang en de entrances, en Astro's eigen scripts. Een CSP vraagt dus hashes of
  `unsafe-inline`. **Ingevoerd 16-12-2026 (QA, op vraag van Nicolas):** `security.csp` in `astro.config.mjs`, een
  `<meta>` met hashes per build, scripts zonder `unsafe-inline`. Uitzonderingen: `style-src-attr 'unsafe-inline'` (de
  `style="--i: …"`-attributen), en de hashes van de twee `is:inline`-scripts en het `@view-transition`-blok met de hand;
  `cspCheck()` stopt de build als er een ontbreekt. Wie `PageTransitions.astro`, `Base.astro` of `page`/`hero` in
  `src/design.ts` wijzigt, zet de nieuwe hash uit de foutmelding in de config. De tools die een `<style>` in de pagina
  zetten (`contrast-media`, `shot`, `compare`, `motion`) omzeilen de CSP met `setBypassCSP`; `qa.mjs` niet.
- **Privacyverklaring:** het starter-sjabloon, gedateerd 16 december 2026. Het vermeldt Cloudflare Web Analytics
  (zonder cookies). Charlotte keurt goed (vraag 12).

### QA (bouw)

`npm run qa`: 0 fouten, 4 waarschuwingen, allemaal hierboven verklaard of open (je-vorm, gem, `areaServed` en `geo`
leeg). Op een gsm weegt de pagina 0,74 MB. Links en ankers zijn OK. De screenshots op desktop en gsm zijn
nagekeken tegen het prototype. Nog te doen in de QA-fase: `npm run contrast-media` (tekst op de hero en het
contactbeeld) en het contrast van de velden.

- **Footer-credit (16-12-2026):** “Website door Nicolas” naar https://www.nicolas.design/ in plaats van “Website door Vexio”, op vraag van Nicolas. `npm run qa` waarschuwt dat de Vexio-link ontbreekt: dat is bewust.

- **Behandeling, typografie (16-12-2026):** mix van variant A en D (`werk/varianten/`), gekozen door Nicolas. Op gsm: het stapcijfer in de italic van het koplettertype in de tussenkop, “release?” cursief in licht koper, de eerste alinea van elke stap als lead in het koplettertype. Vanaf 1100 px: het cijfer groot (5rem) in een eigen kolom naast de stap, de tekstkolom breder (6fr tegen 5fr), en op lage laptopschermen (≤ 820 px hoog) een compactere kop en tekst zodat alles in het vastgezette scherm past (gemeten op 1440×900, 1280×720, 1100×700). Het voorbehoud is een kader met koperen rand, info-icoon en het label “Goed om te weten” (label 5,1:1, tekst 8,8:1). Het label is nieuwe tekst: Charlotte keurt het nog goed.

- **Verfijning 16-12-2026 (Nicolas):** hero-kop op gsm hoogstens 10vw (op 390 px raakte "als één geheel." de rand); meer lucht onder de kop van Behandeling; de onderlijn onder de formuliervelden is weg. Die lijn gaf de rand van het veld 5,6:1 (WCAG 1.4.11); zonder haalt het vlak 1,11:1 tegen het canvas. Bewust aanvaard: elk veld heeft een zichtbaar label erboven en een focusring.

## Open vragen

Voor **Charlotte** (inhoud, zakelijk):
1. Kloppen de contactgegevens nog: Doornikserijksweg 195, 8510 Bellegem; charlotte@equidael.be; 0468 12 68 15?
   Is het adres een bezoekadres of enkel een maatschappelijke zetel (ze komt aan huis)?
2. Werkgebied en verplaatsingskost? Tarief op de site of niet?
3. Welke opleidingen en certificaten mogen we noemen?
4. Zijn er foto's van een behandeling en een portret, of plannen we een korte fotoshoot? (grootste gat in het beeld)
5. Getuigenissen van klanten, met toestemming?
6. Alleen Nederlands, of ook Frans?
7. Hoe wil ze afspraken: formulier, telefoon, WhatsApp, of een boekingstool?
8. Blijven Facebook en Instagram `@equidael` actief?
9. Komen training, pension of "Peirde daiza" nog ergens terug, of is het enkel myofasciale release?

Voor **Nicolas** (techniek, scope):
10. ~~Platform~~ beslist 16-12-2026: Vexio-starter. Was: verder in Webflow (bestaand project, buiten de gekoppelde workspace) of de Vexio-starter in een eigen
    repo? Dat bepaalt de bouwfase en het profiel.
11. ~~Scope~~ beslist 16-12-2026: one-pager + privacy + 404. Was: kleine site (4 pagina's + privacy + 404) zoals voorgesteld, of een one-pager? Deadline en budget?
12. Wie beslist over de privacyverklaring en de cookie-instellingen? Blijft Google Analytics?
13. Lettertypes uit het logo (naam en licentie) opvragen bij de ontwerper, en het logo als SVG/PNG plus een
    beeldmerk-variant voor favicon?
14. Mag `/old-home` uit de index (en eventueel doorverwijzen naar de nieuwe home)?
15. Formulier: waar komen de berichten terecht (mail via de host van de starter, een formulierdienst)? Beslist Nicolas
    bij de bouw.
16. Domein: equidael.be wijst nu naar Webflow. Waar komt de nieuwe site te staan en wie verhuist de DNS? Het
    Webflow-abonnement kan pas weg na de verhuis.
