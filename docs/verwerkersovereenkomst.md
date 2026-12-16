# Sjabloon: verwerkersovereenkomst

Kopieer naar `verwerkersovereenkomst-<klant>.md` (staat in `.gitignore`, gaat nooit mee naar GitHub) en vul de `[…]`
in. Naar de klant gaat alles onder de eerste lijn (de overeenkomst met haar vier bijlagen), bijvoorbeeld als pdf om te
ondertekenen.

Regels:
- **Wanneer:** bij de start van het abonnement, en altijd vóór het formulier live gaat. Een overeenkomst die later
  getekend wordt, dekt de periode ervoor niet (GBA, beslissing 137/2023). Ook een klant zonder formulier
  (`contact: 'phone'`) tekent: hosting en statistieken zijn ook verwerking.
- **Ondertekenen:** elektronisch mag (art. 28, lid 9 AVG). Beide partijen bewaren een getekend exemplaar.
- **Per klant nakijken:**
  - Aanhef en Bijlage I: gegevens van de zaak, de contactpersoon en het adres waarop de formulierberichten aankomen.
  - Artikel 13.1: [DATUM VERSIE AV] is de datum van de versie van de algemene voorwaarden die de klant aanvaardde.
  - Bijlage II: de extra velden van het formulier in [EXTRA VELDEN], bijvoorbeeld bij een bestelling: stukken,
    gewicht, aantallen en totaal; of een onderwerp. Schrap Turnstile overal als het niet aan staat.
  - Geen formulier (`contact: 'phone'`): pas art. 1.1 aan (“vooral de hosting en de statistieken van de website”),
    schrap de laatste zin van 1.1, 4.2 tot 4.4, de tweede en derde zin van 9.2 en de formulierzinnen in 12.1, 12.2 en
    14.3; in Bijlage I de regel “Adres waarop de formulierberichten aankomen”; in Bijlage II alles over formulieren,
    Vexio Forms, Resend en de kopieën (ook in Betrokkenen, Persoonsgegevens, Doel, Aard en de bewaartabel); in Bijlage
    III het blok “Formulieren” en Resend onder “Toegang”; Resend in Bijlage IV.
  - Extra tools (een afsprakentool, een koppeling met een tool van de klant): wat Vexio doet in [EXTRA TOOL: WAT VEXIO
    DAARBIJ DOET] (bijvoorbeeld online afspraken via een tool, en wat Vexio daarbij instelt), de gegevens en de termijn
    in de rij [EXTRA TOOL] van de bewaartabel, en entiteit, plaats, grond voor doorgifte en voorwaarden in de laatste
    rij van Bijlage IV ([WAT DE TOOL DOET], bijvoorbeeld online afspraken). Heeft de klant zelf een contract met die
    tool, dan is het zijn verwerker en niet de subverwerker van Vexio: dan hoort hij niet in Bijlage IV.
  - Geen extra tool: schrap punt 8 van “Aard” in Bijlage II, de rij [EXTRA TOOL] in de bewaartabel en de laatste rij
    van Bijlage IV. Geen extra maatregelen afgesproken: schrap [EXTRA MAATREGELEN] onderaan Bijlage III.
  - Vraagt een formulier gezondheidsgegevens of andere bijzondere gegevens (zorg, kinesist), dan eerst apart bekijken,
    niet zomaar met dit sjabloon.
- **Termijnen:** 14 dagen vooraf melden voor een nieuwe subverwerker (art. 7.2; niet langer: Resend meldt zelf maar 14
  dagen vooraf), 5 werkdagen om een melding van een verdere subverwerker door te sturen (art. 7.5), 3 werkdagen om
  een vraag van een betrokkene door te sturen (art. 9.1), 48 uur voor een datalek (art. 10.1), 30 dagen aankondiging
  van een audit en 5 werkdagen bij een dringende audit (art. 11.2), 30 dagen voor wissen nadat de website offline gaat
  (art. 12.2), 30 dagen hoogstens voor een kopie in de mailbox van Vexio (Bijlage II en III). Ze zijn dezelfde voor
  alle klanten: verander ze enkel in dit sjabloon, niet per klant. Kijk ook de bewaartermijnen in Bijlage II na: het
  plan van Cloudflare Workers (logs 3 of 7 dagen), en of Resend een bericht na 30 dagen echt wist of enkel niet meer
  toont.
- **[TE BEVESTIGEN]:** elke zin met dat merkteken is een belofte of een feit dat nog nagekeken moet worden. Haal het
  merkteken pas weg als het klopt, anders schrap of herschrijf de zin. Laat het sjabloon vóór het eerste gebruik nalezen
  door een Belgische jurist, ook artikel 13.1: of het plafond van de algemene voorwaarden het verhaal tussen klant en
  Vexio van artikel 82, lid 5 AVG mag beperken.
- **Logs van Vexio Forms:** zet in `vexio-forms/wrangler.jsonc` `invocation_logs` op `false` en log bij een fout
  enkel een foutmelding zonder e-mailadres, dan kloppen Bijlage II (Aard, punt 1) en Bijlage III zonder voorbehoud.
- **Turnstile en privacy policy:** Turnstile gaat enkel aan met akkoord van de klant. Kijk na dat de privacy policy van
  de starter vermeldt dat Cloudflare de gegevens van Turnstile ook voor zichzelf gebruikt (Bijlage IV).
- **Vóór elke ondertekening:** kijk na of de lijsten van subverwerkers en de certificering onder het EU-VS-kader
  (dataprivacyframework.gov) nog kloppen, en vul de datum onderaan Bijlage IV in.
- **Meldingen van subverwerkers:** Vexio is ingeschreven op de meldingen van wijzigingen van verdere subverwerkers bij
  Cloudflare, Resend en Google, en stuurt elke melding door volgens artikel 7.5.
- **Daarna:** zet de klant in het verwerkersregister van Vexio (art. 30, lid 2 AVG; model “Eenvoudige versie -
  verwerker” in de toolbox van de GBA). Een nieuwe subverwerker meldt u elke klant rechtstreeks per e-mail (artikel
  7): een lijst op vexio.be volstaat niet. Een wijziging van de overeenkomst zelf vraagt het akkoord van de klant.
- **Liever de EU-modelbepalingen?** Een klant die dat verkiest, tekent in de plaats van deze overeenkomst de
  standaardcontractbepalingen van de Europese Commissie (Uitvoeringsbesluit (EU) 2021/915), met dezelfde Bijlagen I
  tot IV. Kies daarin overal optie 1 (AVG) en in bepaling 7.7 optie 2 (algemene schriftelijke toestemming), met dezelfde
  termijn van 14 dagen. Let op de Nederlandse vertaling: de kop van 7.3 gaat in werkelijkheid over de duur, en in 7.7
  staat “[SPECIFY TIME PERIOD]” onvertaald (vul daar de termijn in).

---

# Verwerkersovereenkomst

**Tussen**

**[NAAM ZAAK] [RECHTSVORM]**, met zetel in [ADRES], ondernemingsnummer [ONDERNEMINGSNUMMER], vertegenwoordigd door
[NAAM VERTEGENWOORDIGER], [FUNCTIE VERTEGENWOORDIGER], hierna “de klant”,

**en**

**Vexio BV**, met zetel in Pontstraat 20, 8580 Avelgem, ondernemingsnummer 1011.312.892, RPR Gent, afdeling Kortrijk,
vertegenwoordigd door haar bestuurder Nicolas Vanlerberghe, hierna “Vexio”.

## 1. Partijen en rollen

1.1 De klant heeft met Vexio een overeenkomst voor een abonnement op een website, met de algemene voorwaarden van
Vexio als onderdeel (hierna “de hoofdovereenkomst”). Vexio maakt, host en beheert daarbij de website van de klant.
Daarbij verwerkt Vexio persoonsgegevens voor de klant, vooral de berichten die bezoekers via de formulieren op de
website sturen. Die berichten lopen via de formulierdienst van Vexio, “Vexio Forms”.

1.2 Voor die verwerking is de klant verwerkingsverantwoordelijke en Vexio verwerker, in de zin van de algemene
verordening gegevensbescherming (Verordening (EU) 2016/679, “AVG”). Woorden als “persoonsgegevens”, “betrokkene” en
“inbreuk in verband met persoonsgegevens” (hierna ook “inbreuk” of “datalek”) hebben de betekenis die de AVG eraan
geeft.

1.3 Deze overeenkomst regelt hoe Vexio met die gegevens omgaat (artikel 28 AVG). Bijlagen I tot IV horen erbij.

## 2. Onderwerp en duur

2.1 Bijlage II beschrijft wat Vexio verwerkt: het onderwerp, de aard en het doel van de verwerking, de soorten
persoonsgegevens, de categorieën betrokkenen en hoe lang de gegevens bewaard worden.

2.2 Deze overeenkomst loopt zolang de hoofdovereenkomst loopt. Daarna blijft ze gelden tot Vexio alle persoonsgegevens
van de klant gewist of teruggegeven heeft (artikel 12).

## 3. Instructies

3.1 Vexio verwerkt de persoonsgegevens alleen op schriftelijke instructie van de klant, ook voor een doorgifte naar een
land buiten de Europese Economische Ruimte (EER). Een e-mail volstaat.

3.2 De instructies van de klant zijn: deze overeenkomst, de hoofdovereenkomst, en hoe de klant de formulieren laat
instellen (welke velden, naar welk e-mailadres). Een nieuwe instructie geeft de klant per e-mail; Vexio bevestigt ze
per e-mail.

3.3 Verplicht de wet Vexio tot een andere verwerking, dan meldt Vexio dat vooraf aan de klant, tenzij de wet die
melding verbiedt.

3.4 Lijkt een instructie Vexio in strijd met de AVG of met andere regels over gegevensbescherming, dan meldt ze dat
onmiddellijk aan de klant. Vexio mag de uitvoering ervan opschorten tot partijen het eens zijn. Houdt de klant vast aan
een instructie die de wet overtreedt, dan mag Vexio deze overeenkomst en de hoofdovereenkomst beëindigen.

3.5 Vexio gebruikt de gegevens nooit voor eigen doeleinden, zoals reclame, en verkoopt ze niet.

## 4. Wat de klant doet

4.1 De klant zorgt dat hij de gegevens mag verwerken en informeert de bezoekers. Vexio zet op de website een privacy
policy die beschrijft hoe de website werkt; de klant kijkt na of ze klopt voor zijn zaak.

4.2 Een bericht dat in de mailbox van de klant aankomt, valt vanaf dan onder de verantwoordelijkheid van de klant: hij
beveiligt zijn mailbox en bepaalt hoe lang hij de berichten bewaart.

4.3 De klant laat Vexio weten als het e-mailadres verandert waarop hij de berichten ontvangt.

4.4 De klant vraagt in een formulier geen bijzondere persoonsgegevens (zoals over gezondheid) of gegevens over
strafrechtelijke veroordelingen zonder eerst met Vexio te overleggen (zie Bijlage II).

## 5. Vertrouwelijkheid

5.1 Vexio houdt de persoonsgegevens geheim. Alleen wie voor Vexio werkt en de gegevens nodig heeft voor de dienst,
krijgt toegang, en niet meer dan nodig. Die personen zijn tot geheimhouding verplicht, door een schriftelijke
verbintenis of door de wet.

## 6. Beveiliging

6.1 Vexio neemt passende technische en organisatorische maatregelen om de persoonsgegevens te beveiligen (artikel 32
AVG), rekening houdend met de stand van de techniek, de kosten, de aard van de verwerking en de risico’s voor de
betrokkenen. Ze neemt minstens de maatregelen van Bijlage III.

6.2 Vexio herziet die maatregelen minstens één keer per jaar [TE BEVESTIGEN]. Ze mag ze aanpassen, maar de bescherming
wordt nooit minder zonder akkoord van de klant.

## 7. Subverwerkers

7.1 De klant geeft Vexio algemene schriftelijke toestemming om andere verwerkers in te schakelen (hierna
“subverwerkers”). De subverwerkers die Vexio nu gebruikt, staan in Bijlage IV.

7.2 Wil Vexio een subverwerker toevoegen of vervangen, dan meldt ze dat rechtstreeks aan de klant, per e-mail en
minstens 14 dagen vooraf. Ze vermeldt de naam, wat de subverwerker doet, waar hij de gegevens verwerkt en op welke
grond (artikel 8). Vóór het einde van die termijn zet Vexio de nieuwe subverwerker niet in voor de gegevens van de
klant.

7.3 De klant kan binnen die termijn per e-mail bezwaar maken, met zijn redenen. Vexio schakelt de nieuwe subverwerker
dan niet in voor de gegevens van de klant zolang partijen geen oplossing hebben. Is er een maand na het bezwaar nog
geen oplossing, dan kan elke partij de hoofdovereenkomst beëindigen, zonder opzegtermijn en zonder kosten, of kan de
klant de betrokken dienst laten uitzetten (bijvoorbeeld het formulier). Maakt de klant geen bezwaar, dan geldt de
wijziging als aanvaard.

7.4 Vexio legt elke subverwerker bij overeenkomst in wezen dezelfde verplichtingen op als deze overeenkomst, vooral
over beveiliging. Voor de subverwerkers in Bijlage IV zijn dat hun verwerkersvoorwaarden (DPA). Op verzoek bezorgt
Vexio de klant die tekst.

7.5 De subverwerkers in Bijlage IV werken zelf met verdere subverwerkers, op een lijst die ze publiceren (zie Bijlage
IV). Vexio is ingeschreven op hun meldingen van wijzigingen. Melden ze een nieuwe of vervangende verdere subverwerker
die de gegevens van de klant kan verwerken, dan stuurt Vexio die melding binnen 5 werkdagen per e-mail door naar de
klant. De klant kan binnen 14 dagen na die e-mail bezwaar maken volgens artikel 7.3. Kan de subverwerker de wijziging
niet voor de klant alleen tegenhouden, dan geldt het tweede deel van artikel 7.3 (beëindiging zonder kosten of het
uitzetten van de dienst).

7.6 Komt een subverwerker zijn verplichtingen niet na, dan blijft Vexio tegenover de klant volledig aansprakelijk voor
die verplichtingen.

## 8. Doorgifte buiten de EER

8.1 Vexio en haar subverwerkers geven persoonsgegevens alleen door naar een land buiten de EER als hoofdstuk V van de
AVG (artikelen 44 tot 49) dat toelaat, bijvoorbeeld met een adequaatheidsbesluit van de Europese Commissie of met
standaardcontractbepalingen. Bijlage IV vermeldt per subverwerker welke grond geldt. Met Bijlage IV geeft de klant de
instructie voor die doorgiften.

8.2 Valt zo’n grond weg, bijvoorbeeld omdat het Hof van Justitie het EU-VS-kader voor gegevensbescherming ongeldig
verklaart, dan steunt Vexio op een andere grond (zoals de standaardcontractbepalingen in de voorwaarden van de
subverwerker) of zoekt ze met de klant een oplossing. Ze meldt het de klant in elk geval.

## 9. Bijstand aan de klant

9.1 Krijgt Vexio een vraag van een betrokkene, bijvoorbeeld om zijn gegevens in te zien of te wissen, dan stuurt ze die
binnen 3 werkdagen door naar de klant. Vexio antwoordt de betrokkene niet zelf, tenzij de klant dat vraagt.

9.2 Vexio helpt de klant zulke vragen te beantwoorden, voor zover dat kan gezien de aard van de verwerking. Vexio Forms
bewaart geen berichten, dus de meeste gegevens staan bij de klant zelf. Vexio zoekt na wat er nog bij haar of haar
subverwerkers staat.

9.3 Vexio helpt de klant ook, met de informatie die ze heeft, bij de beveiliging van de verwerking, het melden van een
inbreuk aan de Gegevensbeschermingsautoriteit (GBA) en aan de betrokkenen, een gegevensbeschermingseffectbeoordeling en
een voorafgaande raadpleging van de GBA (artikelen 32 tot 36 AVG). Merkt Vexio dat persoonsgegevens die ze voor de
klant verwerkt onjuist of verouderd zijn, bijvoorbeeld een medewerker die niet meer bij de zaak werkt of een
formulieradres dat berichten weigert, dan meldt ze dat zonder onredelijke vertraging aan de klant.

9.4 Die bijstand zit in het abonnement. Vraagt ze ongewoon veel werk, dan maakt Vexio vooraf een prijsafspraak met de
klant, behalve als de vraag het gevolg is van een fout van Vexio.

## 10. Inbreuk in verband met persoonsgegevens

10.1 Ontdekt Vexio een inbreuk die persoonsgegevens van de klant treft, of hoort ze ervan van een subverwerker, dan
meldt ze dat aan de klant zonder onredelijke vertraging en uiterlijk 48 uur nadat ze ervan weet, per e-mail en per
telefoon aan de contactpersoon in Bijlage I.

10.2 Vexio geeft daarbij wat ze weet: wat er gebeurd is, welke gegevens en ongeveer hoeveel betrokkenen het treft, de
waarschijnlijke gevolgen, wat Vexio al deed of voorstelt om de schade te beperken, en wie de klant kan contacteren.
Wat nog niet bekend is, volgt zodra Vexio het weet.

10.3 Vexio neemt meteen de redelijke maatregelen om de inbreuk te stoppen en de gevolgen te beperken, en houdt de klant
op de hoogte.

10.4 De klant beslist of hij de inbreuk meldt aan de GBA (binnen 72 uur nadat hij ervan weet, via het meldingsportaal
van de GBA) en aan de betrokkenen. Vexio levert haar informatie zo aan dat de klant ze in die melding kan gebruiken.
Vexio meldt zelf niets aan de GBA of de betrokkenen, tenzij de klant dat vraagt of de wet het oplegt.

10.5 Bij een inbreuk bij de klant zelf, bijvoorbeeld in zijn mailbox, helpt Vexio met de informatie die ze heeft.

## 11. Informatie en audits

11.1 Vexio geeft de klant op verzoek alle informatie die nodig is om aan te tonen dat ze deze overeenkomst en artikel 28
AVG naleeft, zoals de actuele Bijlage III en de voorwaarden van de subverwerkers in Bijlage IV.

11.2 De klant mag dat laten controleren met een audit, ook een inspectie, door hemzelf of door een onafhankelijke
controleur die tot geheimhouding verplicht is. Hij kondigt een audit minstens 30 dagen vooraf aan; na een inbreuk, op
vraag van de GBA of bij concrete aanwijzingen dat Vexio deze overeenkomst niet naleeft, volstaan 5 werkdagen. Een audit
kan hoogstens één keer per jaar, behalve in die drie gevallen.

11.3 De audit gebeurt op kosten van de klant. Blijkt dat Vexio deze overeenkomst op een belangrijk punt niet naleeft,
dan draagt Vexio de kosten en herstelt ze het tekort.

11.4 Bij de subverwerkers in Bijlage IV gebeurt de controle via de informatie en de rapporten die zij ter beschikking
stellen.

11.5 Vexio werkt mee als de GBA vragen stelt.

## 12. Einde: wissen of teruggeven

12.1 Na het einde van de hoofdovereenkomst blijft de website nog 30 dagen online (artikel 8 van de algemene
voorwaarden). Zolang ze online staat, stuurt Vexio de berichten door zoals voordien. Daarna haalt Vexio de website
offline en de instelling van de formulieren van de klant uit Vexio Forms, zodat er geen berichten meer verwerkt worden.

12.2 Binnen 30 dagen nadat de website offline gaat, wist Vexio alle persoonsgegevens van de klant die ze nog heeft,
met alle kopieën: het Pages-project bij Cloudflare met alle versies (deployments), de site in Cloudflare Web Analytics,
de repository bij GitHub, de instelling in Vexio Forms, de e-mails in haar mailbox (ook de verzonden berichten en de
prullenbak) en de werkbestanden op haar computer. De formulierberichten zelf heeft de klant al, want Vexio Forms
bewaart ze niet. Wil de klant dat Vexio hem de gegevens die ze nog heeft eerst bezorgt, dan laat hij dat vóór het
einde van de hoofdovereenkomst weten. De teksten en foto’s van de website krijgt de klant hoe dan ook (artikel 8 van
de algemene voorwaarden).

12.3 Bij Resend en in de logs van Cloudflare verdwijnen de gegevens na de termijnen in Bijlage II. Wat Cloudflare
zonder vaste termijn bewaart, valt onder de DPA van Cloudflare.

12.4 Vexio bevestigt de wissing per e-mail aan de klant.

12.5 Moet Vexio gegevens volgens de wet langer bewaren, dan bewaart ze die alleen daarvoor, en blijft deze overeenkomst
daarvoor gelden.

## 13. Aansprakelijkheid

13.1 Tussen de klant en Vexio geldt de beperking van aansprakelijkheid uit artikel 10 van de algemene voorwaarden van
[DATUM VERSIE AV] ook voor deze overeenkomst, voor zover de wet dat toelaat. Die beperking geldt op dezelfde manier
voor schade door Vexio als voor schade door een subverwerker (artikel 7.6). Ze geldt niet bij opzet of zware fout van
Vexio. Bedragen die de klant volgens artikel 82 AVG aan een betrokkene moest betalen door een tekortkoming van Vexio,
gelden niet als gevolgschade.

13.2 Deze overeenkomst beperkt niet de rechten van de betrokkenen, en niet wat zij volgens artikel 82 AVG van de klant
of van Vexio kunnen vorderen.

## 14. Voorrang, wijzigingen en einde

14.1 Bij een tegenstrijdigheid over persoonsgegevens gaat deze overeenkomst voor op de algemene voorwaarden en de rest
van de hoofdovereenkomst.

14.2 Deze overeenkomst wijzigt alleen met schriftelijk akkoord van beide partijen; een e-mail volstaat. Bijlage III
wijzigt volgens artikel 6, Bijlage IV volgens artikel 7.

14.3 Kan Vexio deze overeenkomst niet meer naleven, om welke reden ook, dan meldt ze dat onmiddellijk aan de klant per
e-mail. Leeft Vexio deze overeenkomst op een belangrijk punt niet na en herstelt ze dat niet binnen een maand na de
melding van de klant of die van Vexio, naargelang welke eerst komt, dan kan de klant de hoofdovereenkomst beëindigen,
zonder opzegtermijn en zonder kosten. Tot dan kan de klant vragen dat Vexio de verwerking opschort, bijvoorbeeld door
het formulier uit te zetten.

14.4 Is een bepaling ongeldig, dan blijft de rest gelden.

## 15. Toepasselijk recht en rechtbank

Op deze overeenkomst is het Belgisch recht van toepassing. Een geschil gaat naar de rechtbank uit de algemene
voorwaarden: de ondernemingsrechtbank Gent, afdeling Kortrijk.

## Ondertekening

Elke partij ondertekent, elektronisch of op papier, en bewaart een getekend exemplaar.

| | Voor de klant | Voor Vexio BV |
|---|---|---|
| Naam | [NAAM VERTEGENWOORDIGER] | Nicolas Vanlerberghe |
| Functie | [FUNCTIE VERTEGENWOORDIGER] | bestuurder |
| Datum | [DATUM] | [DATUM] |
| Plaats | [PLAATS] | [PLAATS] |
| Handtekening | | |

---

## Bijlage I: partijen

**Verwerkingsverantwoordelijke: de klant**

- [NAAM ZAAK] [RECHTSVORM], [ADRES]
- Ondernemingsnummer: [ONDERNEMINGSNUMMER]
- Contactpersoon: [NAAM CONTACTPERSOON], [FUNCTIE CONTACTPERSOON], [E-MAIL KLANT], [TELEFOON KLANT]
- Website: [DOMEIN]
- Adres waarop de formulierberichten aankomen: [E-MAILADRES FORMULIER]

**Verwerker: Vexio**

- Vexio BV, Pontstraat 20, 8580 Avelgem
- Ondernemingsnummer 1011.312.892, RPR Gent, afdeling Kortrijk
- Contactpersoon, ook bij een datalek: Nicolas Vanlerberghe, bestuurder, nicolas@vexio.be, 0472 86 62 88
- Website: vexio.be

Ondertekening en datum: zie de ondertekening van de overeenkomst.

## Bijlage II: beschrijving van de verwerking

**Onderwerp.** Vexio maakt, host en beheert de website van de klant en stuurt de berichten uit de formulieren door naar
de klant. Duur: zolang de hoofdovereenkomst loopt, en daarna tot de gegevens gewist zijn (artikel 12).

**Betrokkenen.**
- bezoekers van de website;
- bezoekers die een formulier invullen, onder wie klanten van de klant (bijvoorbeeld wie een bestelling doorgeeft);
- personen die herkenbaar op de website staan: de klant, zijn personeel, iemand van wie een getuigenis op de site staat.

**Persoonsgegevens.**
- uit een formulier: naam, e-mailadres, telefoonnummer (als de bezoeker het invult), bericht, en de extra velden van
  de klant: [EXTRA VELDEN];
- technische gegevens: IP-adres, browser (User-Agent), TLS-vingerafdruk, toestel en de gevraagde pagina, voor de
  hosting, de logs van Vexio Forms, de spamcontrole en de statistieken;
- inhoud van de website die de klant aanlevert: namen, foto’s, getuigenissen;
- gegevens van bezoekers die de klant zelf naar Vexio mailt (bijvoorbeeld om een formulier na te kijken).

**Gevoelige gegevens.** Geen. De formulieren vragen geen bijzondere persoonsgegevens (artikel 9 AVG, zoals over
gezondheid) en geen gegevens over strafrechtelijke veroordelingen (artikel 10 AVG). Een bezoeker kan in het vrije
berichtveld wel zelf meer vertellen; ook zo’n bericht wordt enkel doorgestuurd. Wil de klant zulke gegevens vragen, dan
bekijken partijen dat eerst apart en leggen ze de extra maatregelen schriftelijk vast.

**Doel.**
- de berichten uit de formulieren bij de klant krijgen, zodat hij een vraag kan beantwoorden of een bestelling of
  afspraak kan afhandelen;
- de website tonen;
- de formulieren beschermen tegen spam;
- zien hoeveel mensen de website bezoeken en welke pagina’s ze bekijken;
- de website maken en bijwerken.

**Aard: wat Vexio en haar subverwerkers doen.**
1. Vexio Forms (bij Cloudflare) ontvangt een ingevuld formulier, controleert het (herkomst, spamveld, geldige velden,
   eventueel Turnstile) en stuurt het via Resend als e-mail naar de klant, met het adres van de bezoeker als
   antwoordadres. Vexio Forms bewaart het bericht niet. Cloudflare houdt van elk verzoek aan Vexio Forms een technisch
   logboek bij (zoals tijdstip, IP-adres en browser), en bij een fout ook de foutmelding, die het e-mailadres van de
   bezoeker kan bevatten [TE BEVESTIGEN].
2. Resend verstuurt het bericht en bewaart het een tijd.
3. Meldt Resend later dat een bericht niet bezorgd is (of vertraagd, geweigerd of als spam gemeld), dan haalt Vexio
   Forms het originele bericht bij Resend op en stuurt het naar de mailbox van Vexio, zodat Vexio het toch bij de klant
   krijgt. Die melding naar de mailbox van Vexio gaat zelf ook via Resend. Vexio kan een formulierbericht ook zien in
   haar account bij Resend, zolang Resend het bewaart, en krijgt soms gegevens van bezoekers wanneer de klant ze zelf
   naar Vexio mailt.
4. Cloudflare toont de website en verwerkt daarvoor verzoekgegevens zoals IP-adressen.
5. Cloudflare Turnstile (als het aan staat) controleert met technische gegevens van de browser of een mens het
   formulier invult.
6. Cloudflare Web Analytics telt bezoeken zonder cookies en zonder profielen. Vexio ziet enkel samengetelde cijfers.
7. Vexio bewaart de broncode van de website, met de teksten en foto’s, bij GitHub en op haar eigen computer. De klant
   stuurt inhoud en vragen per e-mail naar Vexio.
8. [EXTRA TOOL: WAT VEXIO DAARBIJ DOET]

**Bewaring.**

| Waar | Wat | Hoe lang |
|---|---|---|
| Vexio Forms | het ingevulde formulier | niet bewaard, enkel doorgestuurd |
| Logs van Vexio Forms (Cloudflare) | technische gegevens van elk verzoek, bij een fout de foutmelding | hoogstens 7 dagen |
| Resend | het verzonden bericht en de bezorggegevens, ook de meldingen naar de mailbox van Vexio | 30 dagen volgens de documentatie van Resend [TE BEVESTIGEN]; alles uiterlijk 90 dagen na het einde van het account van Vexio bij Resend |
| Mailbox van Vexio (Google Workspace) | kopie van een niet bezorgd bericht | tot het bij de klant is; Vexio wist dan ook de doorgestuurde versie en leegt de prullenbak, uiterlijk 30 dagen na ontvangst [TE BEVESTIGEN] |
| Mailbox van Vexio | e-mails met de klant over de website, ook gegevens van bezoekers die de klant doorstuurt | zolang de hoofdovereenkomst loopt, daarna artikel 12 |
| GitHub en computer van Vexio | broncode, teksten en foto’s van de website | zolang de hoofdovereenkomst loopt, daarna artikel 12 |
| Cloudflare Pages | de gebouwde website met teksten en foto’s, ook oudere versies | tot Vexio het project verwijdert (artikel 12) |
| Cloudflare (netwerk en Turnstile) | verzoekgegevens, IP-adres, browsergegevens | Cloudflare noemt geen vaste termijn [TE BEVESTIGEN]; volgens zijn DPA niet langer dan nodig, en uiterlijk tot het einde van de overeenkomst tussen Vexio en Cloudflare |
| Cloudflare Web Analytics | meetgegevens van bezoeken | 7 dagen volledig, daarna een steekproef van ongeveer 10%; de cijfers blijven 6 maanden te raadplegen; de site wordt gewist volgens artikel 12 |
| Mailbox van de klant | de bezorgde berichten | valt onder de klant (artikel 4.2) |
| [EXTRA TOOL] | [GEGEVENS] | [TERMIJN] |

## Bijlage III: technische en organisatorische maatregelen

**Versleuteling**
- De website en Vexio Forms werken enkel via HTTPS: gegevens gaan versleuteld van de browser naar Cloudflare.

**Formulieren**
- Vexio Forms aanvaardt enkel verzoeken waarvan de herkomst (Origin) de website van de klant is, het voorbeeldadres
  ervan bij Cloudflare Pages of de testomgeving van Vexio. Samen met de andere controles houdt dat misbruik vanaf
  andere websites tegen.
- Een verborgen spamveld (honeypot), een controle van elk veld en, als het aan staat, Cloudflare Turnstile houden spam
  en misbruik tegen.
- Vexio Forms bewaart geen berichten: het controleert ze en stuurt ze meteen door.
- De formulieren vragen enkel wat de klant nodig heeft om te antwoorden.
- De logs van Vexio Forms bevatten geen bericht uit een formulier [TE BEVESTIGEN] en verdwijnen na hoogstens 7 dagen.
- Een kopie van een niet bezorgd bericht wist Vexio zodra het bij de klant is, ook uit de verzonden berichten en de
  prullenbak, en in elk geval binnen 30 dagen na ontvangst [TE BEVESTIGEN].

**Toegang**
- Enkel Nicolas Vanlerberghe heeft toegang tot de accounts van Vexio bij Cloudflare, Resend, Google en GitHub, telkens
  met tweestapsverificatie [TE BEVESTIGEN].
- De geheime sleutels (de API-sleutel van Resend, de geheime sleutel van Turnstile en die van de webhook van Resend)
  staan als geheimen bij Cloudflare Workers, nooit in de broncode. De publieke sleutel van Turnstile staat bewust in de
  website.
- De broncode staat in privé-repositories bij GitHub en bevat geen gegevens van bezoekers.
- De computer van Vexio heeft een versleutelde schijf en een schermvergrendeling [TE BEVESTIGEN].

**Zo weinig mogelijk gegevens naar anderen**
- Geen cookies om bezoekers te volgen en geen advertentiediensten. De statistieken komen van Cloudflare Web Analytics,
  zonder cookies en zonder profielen.
- Het lettertype staat op de eigen server; geen Google Fonts, geen ingesloten kaart van Google Maps, geen feeds van
  sociale media.

**Herstel en opvolging**
- De website is statisch en kan uit de broncode op GitHub opnieuw gebouwd en gepubliceerd worden.
- Vexio houdt een lijst bij van incidenten en inbreuken [TE BEVESTIGEN].
- Vexio herziet deze maatregelen minstens één keer per jaar [TE BEVESTIGEN] (artikel 6).
- Vexio werkt enkel met subverwerkers die verwerkersvoorwaarden en een geldige grond voor doorgifte hebben (Bijlage IV).
- Vexio is ingeschreven op de meldingen van Cloudflare, Resend en Google over wijzigingen van hun verdere
  subverwerkers (artikel 7.5).

**Bijstand aan de klant**
- Een vraag van een betrokkene stuurt Vexio door volgens artikel 9 en ze zoekt na wat er bij haar of haar
  subverwerkers staat. Bij een datalek volgt Vexio artikel 10.

[EXTRA MAATREGELEN]

## Bijlage IV: subverwerkers

| Subverwerker | Wat hij doet | Waar, en grond voor doorgifte |
|---|---|---|
| **Cloudflare, Inc.**, 101 Townsend Street, San Francisco, CA 94107, Verenigde Staten | hosting van de website (Cloudflare Pages), Vexio Forms (Cloudflare Workers), spamcontrole (Turnstile), bezoekcijfers (Web Analytics) | Wereldwijd netwerk, ook buiten de EER. Grond: het EU-VS-kader voor gegevensbescherming (Uitvoeringsbesluit (EU) 2023/1795; Cloudflare is gecertificeerd), en daarnaast de standaardcontractbepalingen (module 3) uit de DPA van Cloudflare. Voorwaarden: Cloudflare Customer DPA, versie 6.4. Verdere subverwerkers: cloudflare.com/gdpr/subprocessors/cloudflare-services/ |
| **Plus Five Five, Inc.** (Resend), 2261 Market Street #5039, San Francisco, CA 94114, Verenigde Staten | formulierberichten als e-mail naar de klant sturen, en ze een tijd bewaren | Verenigde Staten: Resend bewaart alle gegevens in de VS, ook als het vanuit een andere regio verstuurt. Grond: het EU-VS-kader (Resend is gecertificeerd), en daarnaast de standaardcontractbepalingen (module 3) uit de DPA van Resend. Voorwaarden: DPA van Resend. Verdere subverwerkers: resend.com/legal/subprocessors |
| **Google Cloud EMEA Limited** (Google Workspace), 70 Sir John Rogerson’s Quay, Dublin 2, Ierland | de mailbox van Vexio: kopieën van niet bezorgde berichten, e-mails met de klant | Contractpartij in de EER. Google kan de gegevens ook buiten de EER verwerken: naar de VS via het EU-VS-kader (Google LLC is gecertificeerd), naar andere landen met standaardcontractbepalingen. Voorwaarden: Cloud Data Processing Addendum. Verdere subverwerkers: workspace.google.com/intl/en/terms/subprocessors.html |
| **GitHub**, juridische entiteit en adres volgens de DPA van GitHub [TE BEVESTIGEN] | de broncode van de website bewaren, met de teksten en foto’s; geen gegevens van bezoekers | Plaats, grond voor doorgifte en voorwaarden volgens de DPA van GitHub [TE BEVESTIGEN] |
| [NAAM TOOL, JURIDISCHE ENTITEIT, ADRES] | [WAT DE TOOL DOET] | [WAAR, GROND VOOR DOORGIFTE, VOORWAARDEN] |

Turnstile staat enkel aan als de klant dat vraagt. Cloudflare gebruikt de gegevens van Turnstile ook voor zichzelf, als
verwerkingsverantwoordelijke, om zijn herkenning van bots te verbeteren. Door Turnstile te laten aanzetten, geeft de
klant Vexio de instructie die gegevens daarvoor aan Cloudflare te bezorgen; de privacy policy van de website vermeldt
dat [TE BEVESTIGEN]. Voor Web Analytics is Cloudflare enkel verwerker [TE BEVESTIGEN].

Lijsten en certificeringen nagekeken op: [DATUM].
