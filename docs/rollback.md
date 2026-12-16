# Iets fout live: terugdraaien

Voor als een push iets kapot of verkeerd online zette. Eerst de site herstellen, dan pas uitzoeken waarom.

## 1. De site terug naar de vorige versie (1 minuut)

Cloudflare-dashboard → **Workers & Pages** → het project van de klant → **Deployments** → bij de laatste versie die
goed was: **⋯** → **Rollback to this deployment**. Het domein toont meteen die versie; er wordt niets opnieuw gebouwd.

Een rollback verandert de code niet. Bij de volgende push komt de fout terug, dus daarna altijd stap 2.

## 2. De fout uit de code halen

In de repo van de klant:

```bash
git log --oneline -5
git revert <commit>
npm run build
git push
```

`git revert` maakt een nieuwe commit die de foute ongedaan maakt; de geschiedenis blijft heel. Nooit `git push
--force` op `main`.

## 3. Eén pagina snel offline

- Verwijder de pagina (`src/pages/<pagina>.astro`), of stuur ze door in `public/_redirects`: `/<pagina> / 302`.
- Bouwen, pushen. Na de herstelling de regel in `_redirects` weer weghalen.

## 4. Het formulier snel uit

- **Op de site:** `contact: 'phone'` in `site.config.ts`, bouwen, pushen. Het formulier verdwijnt; de contactsectie
  toont de belknop en de adressen.
- **Bij de bron:** in `vexio-forms/src/sites.ts` de regel van de klant weghalen en vexio-forms opnieuw deployen. Dan
  weigert de worker elk bericht van die site; de site meldt “Versturen lukte niet” met het telefoonnummer. Gebruik
  dit als berichten naar de verkeerde ontvanger gaan: dat stopt het meteen, voor alle versies van de site.

## 5. Gegevens van een andere klant op de site

1. De site herstellen (stap 1), dan de gegevens weghalen (stap 2).
2. `npm run qa` in die repo: de controle op gegevens van andere klanten moet leeg zijn.
3. Stond het al online, zeg het dan aan beide klanten. Bij persoonsgegevens: nagaan of het een datalek is dat
   gemeld moet worden (zie de verwerkersovereenkomst, `docs/verwerkersovereenkomst.md`).

## 6. Een demo offline (zaak stopgezet, failliet of niet geïnteresseerd)

Cloudflare-dashboard → het Pages-project → **Settings** → onderaan **Delete project**. Daarmee verdwijnt ook
`<project>.pages.dev`. De GitHub-repo kan blijven (privé) of weg. Lokaal de map naar de prullenmand, niet `rm -rf`.

## Na afloop

Noteer in `DESIGN.md` van de klant wat er gebeurde, wanneer, en wat u aanpaste, zodat het niet opnieuw gebeurt. Als
de oorzaak in de starter zit, ook daar verbeteren.
