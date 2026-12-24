---
id: Spot-Price
title: Spot Price
description: Day-ahead electricity prices that pick a Profile from ordered scenarios
---

# Spotprijs

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Spot Price haalt de dag-vooruit-elektriciteitsprijzen voor een biedzone op, kiest vervolgens bij elke lokale uurwisseling het eerste overeenkomende **scenario** en past een [Profile](Profiles) toe. Het schrijft nooit ad hoc entiteiten weg. De optionele **Shadow Mode** registreert alleen het winnende scenario.

Geïntroduceerd in **3.10.0**. Handig voor warmtepompen en andere elektrische verwarmingssystemen; bij installaties die uitsluitend op gas werken, kan dit worden weggelaten.

## Beschikbaarheid

- **Standaard uitgeschakeld** — schakel deze functie in onder Modules → Spotprijs
- Bij de meeste **4 MB**-firmwareversies ontbreekt deze functie (`NO_EMSESP_FEATURE_PRICE`); bij 16 MB / PSRAM-kaarten is deze wel aanwezig
- Vereist netwerktoegang tot de prijsaanbieder en een werkende klok (NTP)

## Instellingen

Open **Modules → Spotprijs** (alleen voor beheerders).

| Instelling | Betekenis |
| ------- | ------- |
| Spotprijs inschakelen | Hoofdschakelaar |
| Regio | Biedzone, bijvoorbeeld `NL`, `SE3`, `DE-LU` |
| BTW-percentage | Wordt bij de prijs van de aanbieder opgeteld |
| Toeslag (per kWh) | Extra bedrag na btw |
| Aanbieder | `energy-charts` ([energy-charts API](https://api.energy-charts.info)) |
| Schaduwmodus | Het winnende scenario vastleggen zonder een profiel toe te passen |

De prijzen worden weergegeven als **EUR/kWh** (MWh van de leverancier ÷ 1000, vervolgens btw en opslag). Zones die **15-minuten**-prijzen publiceren (maximaal 96 punten) worden automatisch **gemiddeld over 24 uur**.

Oudere instellingen waarin nog steeds `energy_charts` staat, worden bij het laden hernoemd naar `energy-charts`.

## Scenario's

Gerangschikte regels (maximaal **10**). Bij het wisselen van het uur wint het eerste actieve scenario dat aan de criteria voldoet, en wordt het bijbehorende profiel toegepast. Dezelfde winnaar als het vorige uur wordt niet opnieuw toegepast.

Elk scenario kan gebruikmaken van:

- Prijs onder / boven (EUR/kWh inclusief btw en opslag)
- % boven / onder het daggemiddelde
- Tot de laagste / hoogste N uren van de dag
- Dagmasker (altijd / doordeweeks / in het weekend) en uurmasker
- Maximaal **4** comfortvoorwaarden (entiteit + operator + waarde), bijvoorbeeld binnentemperatuur ≥ 18 °C

Zorg ervoor dat je een laatste **basis**-scenario hebt dat alle gevallen dekt, zodat elk uur een profiel heeft.

**Preview Today** laat zien welk scenario elk uur zou winnen zonder schrijfbewerkingen. **Run** voert de evaluatie nu uit; de Shadow Mode blokkeert nog steeds schrijfbewerkingen, tenzij je deze via de gebruikersinterface handmatig toepast wanneer dat mogelijk is.

## MQTT

Geeft een beknopt `price_data`-overzicht weer (huidige status, gemiddelde, min/max, rang, status, laatste scenario en gerelateerde velden).

:::info[Home Assistant]
Het detecteren van sensoren voor Spot Price is nog **niet** geïmplementeerd. Je kunt nog steeds handmatig MQTT-sensoren aanmaken via `price_data`.
:::

## Typische opstelling

1. Maak [Profiles](Profiles) aan voor dure, goedkope en normale bedrijfsmodi (bijvoorbeeld een lagere instelwaarde voor de ruimte wanneer de prijzen hoog zijn)
2. Voeg scenario’s toe, van het meest specifieke naar het minst specifieke, en sluit af met een basisprofiel
3. Schakel ‘Spotprijs’ in, stel je regio in, laat de ‘Schaduwmodus’ een dag lang ingeschakeld en bekijk het logboek / de voorbeeldweergave
4. Schakel de schaduwmodus uit als je de toewijzing vertrouwt

## Tips

- Je bent verantwoordelijk voor het comfort; als het ophalen mislukt, blijven de instellingen ongewijzigd
- Een spotprijs is alleen zinvol als de elektriciteitskosten per uur variëren
- Combineer dit met meldingen als je een melding wilt ontvangen wanneer een op prijs gebaseerd profiel de woning te koud laat achter
