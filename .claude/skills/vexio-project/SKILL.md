---
name: vexio-project
description: De volgorde en de poorten van een nieuwe Vexio-site (intake, ontwerp, bouw, QA) voor de pijplijnen demo en klant. Gebruik bij de start van een nieuwe site of klant, of wanneer Nicolas vraagt welke fase aan de beurt is of waar de poorten zijn. Bevat geen werkinstructies, die staan in de vier fase-skills.
---

# Vexio-pijplijn

Vier fases, elk een eigen skill in `.claude/skills/`. `DESIGN.md` is de overdracht tussen de fases. Bovenaan dat
bestand staat de pijplijn (**Pijplijn:** `demo` of `klant`); vul hem bij de start in.

| Fase | Skill | Levert |
|---|---|---|
| 1. Intake | `vexio-intake` | de zaak bestaat nog, "Huidige site" in `DESIGN.md`, foto's, logo |
| 2. Ontwerp | `vexio-ontwerp` | een Ontwerpvoorstel in `DESIGN.md` (concept, leidende referentie, palet, typografie, sitemap, BYQ-id's per sectie en gem) **en** artboards van elke paginasoort op desktop en gsm op een canvas, met de link in `DESIGN.md`, en het huisstijlblad |
| 3. Bouw | `vexio-bouw` | de site, een build zonder fouten, afwijkingen van het voorstel genoteerd |
| 4. QA | `vexio-qa` | een gecontroleerde site, `werk/review.md` bij een klant, de oplevering |

## Pijplijn `demo` (standaard)

Een ongevraagd voorstel voor een zaak die van niets weet (cold mail). Eén sessie, vier fases na elkaar, geen poorten:
Nicolas ziet het resultaat bij de oplevering. Zo werkte `vexio-nieuwe-site` altijd, en dat blijft zo.
Werk zelfstandig door tot de site af, getest en gecommit is, en wacht niet op goedkeuring van een plan: noteer je
keuzes in `DESIGN.md`. Artboards zijn hier optioneel, want er is geen poort: de gebouwde site is het voorstel. Teken
er enkel waar je er zelf iets aan hebt (zie `vexio-ontwerp`, 4b), en laat de demo er nooit op wachten. Stel enkel een
vraag als je echt vastloopt (repo onbereikbaar, site offline, gegevens die elkaar tegenspreken en die je niet kunt
controleren, of een zaak die niet meer lijkt te bestaan). Push nooit zonder akkoord.

### Demo met poort

Staat het woord `poort` in de invoer, zet dan `**Poort:** ja` bovenaan `DESIGN.md`. De demo stopt dan na
`vexio-ontwerp` zoals een klant bij poort 1: eerst twee stijlen om uit te kiezen, dan het voorstel, de artboards van
elke paginasoort op desktop en gsm, het huisstijlblad (`npm run huisstijl`) en het proefblad, en Nicolas keurt goed of
vraagt aanpassingen. Na
`Akkoord Nicolas: <datum>` lopen bouw en QA door zoals bij een demo, zonder tweede poort. Voor een demo die Nicolas
zelf wil sturen, of een prospect die al interesse toonde.

## Pijplijn `klant`

Een betalende klant, of iemand die bijna tekent. Twee poorten waar je echt stopt:

1. `vexio-intake`, dan `vexio-ontwerp`.
2. **Poort 1, in twee rondes.** Eerst kiest Nicolas uit twee stijlen, elk uit een andere leidende referentie uit
   Eagle: de homepage op desktop en gsm en een huisstijlblad per stijl (hij mag mengen). Dan keurt hij de volledige
   set goed, het Ontwerpvoorstel én de artboards van elke paginasoort, of vraagt aanpassingen per pagina tot hij akkoord is. Pas dan staat `Akkoord Nicolas: <datum>` in
   `DESIGN.md`. De artboards tonen het ontwerp zelf, in de echte tokens, het echte lettertype en de echte foto's van
   de klant: zonder die beelden beoordeelt hij een tekst, geen ontwerp.
3. `vexio-bouw`, in een verse sessie.
4. `vexio-qa`, in een nog verse sessie. Die rapporteert in `werk/review.md`; de bouwer verwerkt, de QA controleert
   opnieuw.
5. **Poort 2.** Nicolas bekijkt de preview. Livegang volgt "Nieuwe klant" en de checklist in `CLAUDE.md`.

Een poort is een echte stop. Lever het voorstel met de artboards, of de preview, zeg wat Nicolas moet beoordelen, en
eindig. Zeg bij de stop ook in welke sessie en met welke skill de volgende fase begint.

## Enterprise

Deze repo is er niet voor. Ze gaat uit van statisch, een klant die niets zelf bewerkt en een eigen formulierdienst.
Een grote klant met een CMS, rollen, goedkeuringsstappen en een SLA vraagt een eigen starter en een eigen pijplijn.
Merk je dat de opdracht zo is, stop dan en zeg het tegen Nicolas.

## Wat niet verandert

- Eén klant per repo en de veiligheidsregels in `CLAUDE.md`. Nooit pushen naar `main` zonder dat Nicolas het vraagt.
- Geen vaste ontwerprichtingen. Het voorstel is een concept uit de wereld van de zaak, met een leidende referentie.
- `docs/smaak.md` blijft de maat voor het ontwerp, en elke feedbackronde voegt er een regel aan toe.
