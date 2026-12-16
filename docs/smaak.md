# Smaak van Nicolas

Wat Nicolas goed en slecht vond, met het voorbeeld erbij. Lees dit vóór het ontwerp van een site, en kijk er bij de
oplevering de site tegen na: wat hier staat, ziet hij meteen. Na elke feedbackronde komt er een regel bij, met de datum.
Een regel die in CLAUDE.md al een vaste regel werd, staat hier enkel als herinnering.

Inspiratie zelf komt uit Eagle (`npm run inspiratie`, zie CLAUDE.md "Inspiratie"); dit bestand zegt hoe hij kijkt.

## Ja

**De best gelukte sites** (oktober 2026): Schilderwerken Blondeel, D&D Vlees, Argendael, Angus Grand Cru,
Varkensversnijderij De Stoop, VG Vastgoed, Belgian Seed Company en DAP Okapi. Bekijk ze (hun `DESIGN.md`, op GitHub
als ze niet lokaal staan, en `npm run compare`) als ijkpunt. Wat ze gemeen hebben:

- **Een concept uit de wereld van de zaak, dat overal terugkomt en iets doet.** Blondeel: rasterlijnen door de hele
  pagina en foto's als vlakken die eerst met inkt bedekt zijn en dan vrijkomen, zoals een laag verf. D&D Vlees: haken
  aan een rail, prijskaartjes, een weegschaaldisplay, volgnummers, het OPEN-bord van de stand. Argendael: het witte
  linnen van de tafels, het groen van de banken, het bordeaux van de winkelmuur. Angus: het verhaal van embryo tot bord.
  Belgian Seed Company: de precisie van een zadencatalogus (samenstelling in procenten, Latijnse namen, doseringen,
  seizoenen) naast grote veldfoto's, en beweging die toont wat er in een mengsel zit en hoe het bemestingsjaar
  verloopt. DAP Okapi: beweging die de twee werelden (huisdier en boerderij) en het OKAPI-verhaal vertelt.
- **Het eigen merk behouden en sterker uitgespeeld.** De Stoop: “behoud zo goed mogelijk het design van de huidige
  site, geen rounded corners, dezelfde kleuren”. Angus: het koperrood uit hun eigen huisstijlgids, de serif van hun
  woordmerk. Blondeel: de smalle hoofdletters van het logo, zwart-wit zoals hun huisstijl. VG Vastgoed: zwart en geel
  zoals hun te-koopborden en visitekaartje. Belgian Seed Company: het roodbruin en grasgroen van het logo. DAP Okapi:
  het marineblauw en cyaan van de praktijk.
- **Een achtergrond met een reden uit de zaak**: “een witte muur, neutraal, geen crème” (Blondeel), “wit
  slagerspapier” (D&D Vlees), “wit als een gereinigde snijzaal” (De Stoop), “het witte linnen” (Argendael), en
  “bewust geen crème” bij VG Vastgoed, Belgian Seed Company en DAP Okapi.
- **Een palet uit hun foto's, ook als de oude site anders was**: Argendael was donkerbruin met beige, de nieuwe site
  is licht met het linnen, het groen en het bordeaux uit hun zaal. Ze lijkt totaal niet op de oude site, en dat is
  goed: ze past bij de foto's. (2026-10-22)
- **Banden die van kleur wisselen, met een betekenis**: bij Argendael meestal linnen, een tint donkerder voor de
  recensies, en het groen van de banken enkel voor de eigen kweek en de reserveerband. Alle kleuren uit dezelfde zaal,
  dus het blijft één plek. (2026-10-22)
- **Bewijs als tekst**: wat de zaak deed, in cijfers en feiten (VG Vastgoed: wat ze verkochten, waar en hoe snel;
  Belgian Seed Company: samenstelling en dosering per mengsel), niet in bijvoeglijke naamwoorden.
- **Een design read met de schalen van `design-taste-frontend`** (variatie 7, beweging 6, dichtheid 4 à 5): gedurfd in
  vorm, met beweging die iets vertelt, zonder volgepropt te zijn.
- **Hun eigen foto's en film in de hoofdrol**, groot.
- **Een eigen nav en lettertype** per site, gekozen bij het concept (een slab bij de slager, een serif bij het merk).

- **Geen gems of secties die op andere sites al staan**: dezelfde tijdlijn, hetzelfde gordijn over een foto, dezelfde
  teller en dezelfde werkwijze- en FAQ-sectie op vijf sites maakt ze herkenbaar als één sjabloon. Liever de beweging
  van de leidende referentie nabouwen. (2026-10-26)
- **Secties die de bezoeker helpen, ook als de oude site ze niet had**: uren met vandaag, prijzen of “vanaf”, de
  werkwijze, het werkgebied, wat bij dringend, bereikbaarheid, recensies, veelgestelde vragen. Enkel de inhoud van de
  oude site in een nieuw jasje is te weinig. Wat de zaak nog moet vertellen, als voorbeeld met `todo`. (2026-10-26)
- **De leidende referentie echt overnemen**: haar lettertype (of het dichtstbijzijnde vrije), de maten, de hoofdletters
  en grotendeels haar secties, in de kleuren en met de inhoud van de zaak. Een referentie waar enkel “de sfeer” van
  overblijft, levert een site die op de andere lijkt. Meerdere sites zonder detail erbij: secties uit elk. (2026-10-23)
- **Kleine tekst met een eigen stem**: knoppen en navlinks kleiner (14 à 16px), in hoofdletters met letterspatiëring
  of in een monospace, en knoppen met een eigen vorm (een pil met de pijl in een rond vak, label en pijl in twee
  vakken). Een ander lettertype alleen is niet genoeg: zolang elke knop 18px bold in gewone kast is, lijken de sites
  op elkaar. (2026-10-22)
- **Op gsm in de balk enkel logo en hamburger**: de offerteknop staat in het menu, over de volle breedte onder de
  links, en vanaf 991 px weer in de balk. De primaire actie blijft in het eerste scherm van elke pagina. (2026-10-21)
- **Nooit twee pagina's tegelijk in beeld** tussen pagina's: de oude is weg voor de nieuwe er echt staat. Zoals de
  Framer-sites Hanza en Fabrica. (2026-10-18)
- **`fade` zoals bij Argendael is goed, en de standaard**: geen sluier bij de klik, de oude pagina gaat in 0,1 s weg en
  de nieuwe komt in 0,3 s binnen. Die korte overdracht van 0,05 s is geen “twee pagina's door elkaar”; dat was de trage
  kruisovergang van 0,3 s. Kies `fade` tenzij het concept echt om een doek vraagt, en stel het niet opnieuw in vraag.
  (2026-10-21)
- **Een doek dat over het scherm schuift en weer optrekt**, zoals Fabrica: voelt als een bureau, niet als een sjabloon.
  Enkel waar het concept het draagt; het is trager dan `fade`. (2026-10-18)
- **Een knop die recht van links naar rechts vult** (0 tot 100 %, snel vertrekken, zacht landen), zoals de navknop van
  een restaurantsite. (2026-10-17)
- **Rijke beweging op knoppen en links, ook op de kleine links** (telefoon, e-mail, footer): elke klant zijn eigen
  combinatie. (2026-10-16)
- **Hover-out even vloeiend als hover-in**: een lijn die terugloopt, niet verspringt. (2026-10-16)
- **Een lijn rond een knop die linksboven begint** en de hoeken volgt, ook bij een pil. (2026-10-16)
- **Informatie in één oogopslag**: vijf labels naast elkaar deden het beter dan een bord dat ze één voor één toont.
  (2026-10)
- **Varianten op beeld**: bij twijfel een voor/na of de opties naast elkaar als één afbeelding, met labels. Hij beslist
  sneller op beeld dan op uitleg. (2026-10)
- **Eén vormregel tot in de navigatie**: heeft de site rechte hoeken, dan ook de actieve link, het menu en de tags. Een
  effect dat hoeken rondt (de goo-filter van een gooey-indicator) past dan niet: pas het effect aan, zoals een recht
  blok dat naar de volgende link rekt, de voorste rand eerst (nicolas.design). (2026-10-28)
- **Een menu dat opent en sluit in de taal van de site**, met easing: bij een raster de stroken van het raster die na
  elkaar binnenvallen en de links die uit hun regel opkomen, en het sluiten even verzorgd (nicolas.design). (2026-10-28)
- **Het logo in de header, niet de naam in tekst**, en het logo creatief laten terugkomen: als letter in het
  woordmerk, in de footer, in de favicon (nicolas.design: de isometrische N als N van de naam). (2026-10-28)
- **Entrances overal, uit één familie**: koppen die per regel opkomen, beelden die openen, lijsten die na elkaar
  binnenkomen, blokken die opstijgen, allemaal op dezelfde curve en hetzelfde ritme. Een sectie die gewoon stilstaat
  terwijl de rest beweegt, valt op. (2026-10-28)
- **Beweging tussen de items van een reeks** (projecten, realisaties): een overgang van het ene naar het volgende,
  zoals panelen die over elkaar schuiven terwijl het vorige terugwijkt, niet enkel blokken onder elkaar. (2026-10-28)
- **Kaarten die iets doen bij het scrollen**: een werkwijze waarvan de stappen na elkaar aangaan (een lijn die van
  kaart naar kaart loopt, een kaart die oplicht als ze aan de beurt is) leest beter dan stilstaande blokken. (2026-10-28)
- **Elke verandering van grootte met easing**: een kaart die groeit omdat er iets bijkomt (een review in een demo),
  groeit naar haar nieuwe hoogte, en een tekst die wisselt, schuift weg voor de nieuwe opkomt. Nooit een sprong.
  (2026-10-28)
- **Een footer met evenveel ontwerp als de hero**: het laatste scherm blijft hangen. Een onthulling (de pagina die
  eraf schuift), het merk groot en levend, en een index met plaats voor de pagina's die nog komen. (2026-10-28)

## Nee

- **Een gsm-menu dat eerst sluit en dan pas de nieuwe pagina toont**: de oude pagina komt nog even terug en het
  voelt traag (Argendael). Een tik in het menu gaat meteen naar de volgende pagina. (2026-10-22)
- **Een streepje, lijntje of bolletje voor een eyebrow**: herkenbaar AI-design, een no-go. (2026-10, eerste
  feedbackronde)
- **Sites die op elkaar lijken**: dezelfde hero met een label in kapitalen, de laatste woorden cursief of in kleur, foto
  rechts en een bolletje "Nu open". Elke site een eigen richting. (2026-10-16)
- **Twee pagina's tegelijk in beeld** (overvloeien tussen pagina's): voelt alsof de oude pagina blijft hangen.
  (2026-10-18)
- **Een overgang én een entrance in het eerste scherm na elkaar**: te traag voor je iets ziet. Eén binnenkomst per
  pagina. (2026-10-18)
- **"8 % donkerder" als hover op een Next level-site**: matig, te stil. (2026-10)
- **Een knop die omhoog komt bij hover (lift)**: ouderwets. (2026-10-16)
- **Een dubbele rand** rond een knop met een lijn erover. (2026-10-16)
- **Een schuine vulling** die van links over een knop veegt: vervangen door de rechte. (2026-10-17)
- **Een slot-CTA die op elke pagina anders is** (de ene ingekaderd met een foto, de andere volle breedte met een
  video): ziet hij meteen. (2026-10, eerste feedbackronde)
- **Een gem die laat wachten**: een splitflapbord dat vijf woorden één voor één toont, zes seconden per woord. Traag en
  zonder meerwaarde. (2026-10, eerste feedbackronde)
- **Een krappe layout tussen 320 en 1280 px**: een kop die op één woord breekt. (2026-10, eerste feedbackronde)
- **Keuzeknoppen die niet opvallen** (een vraag met antwoordknoppen op `/voorstel`): een knop moet er als knop uitzien.
  (2026-10)
- **Overal crème of gebroken wit als achtergrond**, ook waar de zaak zelf wit gebruikt: een architectensite kreeg een
  grijsbeige achtergrond en kleuren die niets met hun huidige site te maken hadden. De kleuren vertrekken van de zaak;
  wit is normaal, of een neutrale tint net naast wit, niet crème. (2026-10-22)
- **Een ontwerp vanuit een vaste richting** (acht recepten zoals `poster`, `zwitsers`, `stil`): de sites werden er
  vlakker van, en de inspiratie uit Eagle bleef afwerking op een skelet dat al vastlag. Weg sinds 2026-10-22: het
  concept komt uit de zaak, de compositie uit een leidende referentie. (2026-10-22)
- **Een tekst die iets belooft wat niet klopt** (een bedrag of voorwaarde die Vexio niet hanteert): enkel wat in
  `src/data/vexio.ts` staat. (2026-10)
- **Een raster van verticale haarlijnen dat door de inhoud loopt**: het raster is achtergrond, maar het sneed door
  koppen, kaarten en cijfers, en dan leest het als een fout. Zet zo'n blok op een eigen vlak (een tint naast de band,
  met padding), dan stopt het raster aan de rand. (2026-10-23)
- **Twee lijnrichtingen over dezelfde inhoud**: een haarlijn boven en onder elke rij, bovenop een verticaal raster,
  maakt er ruitjespapier van. Kies één richting, en laat de horizontale weg waar het raster al structuur geeft. In
  één feedbackronde was dit de oorzaak van vier van de elf punten. (2026-10-23)
- **Een gem die vier korte stappen over vier schermen uitsmeert**: een gepinde scrollsectie voor vier zinnen is
  trager dan de genummerde lijst die hij vervangt, en vecht met de nummering. (2026-10-23)
- **Twee onderdelen die hetzelfde zeggen**: een rij panelen die de soorten werk noemt en telt, met daaronder een
  filter met dezelfde namen en dezelfde aantallen. Houd degene die de bezoeker kan gebruiken. (2026-10-23)
- **Een gsm-menu dat enkel infadet**: te goedkoop voor een next-level site (nicolas.design). (2026-10-28)
- **Iets dat eruitziet als een knop maar niets doet**: een lime balk met een pijl moet een link zijn. En een slecht
  getekend icoon (een pixelpijl met een losse streep) ziet hij meteen. (2026-10-28)
- **Een lange naam als woordmerk over twee volle regels**: voor- en achternaam in de hero weegt te zwaar; de voornaam,
  of het logo erbij, en de compositie van de leidende referentie. (2026-10-28)
