# Regels voor het Vexio-portaal: <naam van de zaak>

<!-- Sjabloon. Kopieer naar PORTAAL.md in de root van de klantrepo en vul in. Het portaal geeft dit bestand aan Claude
     bij elke vraag van de klant: schrijf het voor Claude, kort en concreet. Verwijder deze commentaar. -->

De klant past via het portaal enkel de bestanden aan die in `portaal.json` staan. Al de rest (vormgeving, opbouw,
andere pagina's, foto's, gegevens van de zaak) is werk voor Vexio.

## Toon

- Vlaams Nederlands, de zaak spreekt haar klanten aan met "u".
- <Hoe de zaak schrijft: kort en zakelijk, warm, speels …>. Geen uitroeptekens, geen gedachtestreepjes.
- Uren zoals op de site: "8.30 tot 12.30", "14.30 uur". Datums voluit: "dinsdag 24 december".

## Wat nooit verandert

- Naam, adres, telefoonnummer, e-mailadres en btw-nummer staan niet in deze bestanden; vragen daarover gaan naar
  Vexio.
- <Wat de sector vraagt: geen medisch advies, geen prijzen die de zaak niet zelf geeft, geen beloftes over
  resultaten …>. Vraagt de klant dat, stuur de vraag door naar Vexio.

## De bestanden

### `src/content/portaal/mededelingen.json`
Berichten bovenaan de homepage, zoals een sluiting of een actie. Elk item heeft:
- `van` en `tot`: datums als `2026-12-24`. De site toont het bericht van `van` tot en met `tot`, ook zonder nieuwe
  build.
- `tekst`: één of twee zinnen.
- `linkTekst` en `link`: een link achter de tekst. `link` is een pagina van de site (`/contact`) of een https-adres.
  Geen link: beide leeg laten (`""`).

Verwijder nooit de laatste mededeling uit de lijst: zet een bericht dat niet meer moet verschijnen op een `tot` in het
verleden. (Het portaal kan in een lege lijst geen nieuw bericht meer zetten.)

### `src/content/portaal/openingsuren.json`
De openingsuren, in de footer en voor Google. Elke rij heeft:
- `label`: hoe de dagen op de site staan, bv. "Maandag tot vrijdag".
- `days`: dezelfde dagen in het Engels, voor Google: `Monday` tot `Sunday`. Elke dag staat in precies één rij, ook
  de dagen dat de zaak gesloten is.
- `slots`: de tijden, bv. `{ "opens": "09:00", "closes": "12:30" }`, in 24 uur met twee cijfers, in volgorde. Een
  middagpauze zijn twee slots. Gesloten: een lege lijst (`[]`). De site schrijft de tijden zelf uit.

Verandert één dag uit een rij van meerdere dagen, splits dan de rij, zodat `label` en `days` blijven kloppen. Een
uitzondering voor één datum (een feestdag, een sluiting, een verlof) is geen wijziging van de openingsuren maar een
mededeling.

### `src/content/portaal/<ander bestand>.json`
<Wat erin staat, welk veld waar op de site komt, hoe lang een tekst mag zijn, wat er bij mag of weg mag.>
