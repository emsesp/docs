---
id: Energy-History
title: Energieoverzicht
description: Dag-, maand- en jaarbalken van energie, COP en gasverbruik van je verwarming, bijgehouden door de gateway zelf
---

# Energieoverzicht

EMS-ESP slaat elke dag om middernacht de energietellers van je ketel of warmtepomp op en toont ze in de webinterface als dag-, maand- en jaarbalken. Het overzicht staat op de gateway zelf, dus er is geen internet of Home Assistant voor nodig.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## Wat je ziet

Het overzicht is onderdeel van de kaart **Energy Use** (energieverbruik) in de webinterface. Welke tabbladen er zijn, hangt af van de tellers van je installatie:

- **Warmtepomp**: elektriciteit en warmte voor verwarming en warm water, met de COP per dag. Warmtepompen die hebben gekoeld, krijgen ook een tabblad **Cooling** (koeling) met de EER.
- **Gasketel**: een tabblad **Gas** met de waarden van de gasmeter. Zonder gasmeter wordt de door EMS-ESP berekende energie gebruikt. Daarvoor moet het nominale vermogen zijn ingesteld.

Ook **vandaag** en de lopende maand worden getoond. Onder de balken staan de gemiddelde buitentemperatuur en de verwarmingsenergie per graaddag, zodat je weken met verschillend weer kunt vergelijken.

De kaart **Starts & Run Time** (starts en draaitijd) gebruikt dezelfde gegevens. Die toont hoe lang de brander of compressor heeft gedraaid en hoe vaak die is gestart. Dagen met veel korte beurten zijn oranje.

## Wat je nodig hebt

- De klok moet goed staan. Zet daarvoor NTP aan in de instellingen.
- Je ketel of warmtepomp moet minstens één energieteller doorgeven. Anders is er geen overzicht.

De eerste volledige dag verschijnt na de eerstvolgende middernacht.

## Hoe lang het wordt bewaard

| Board | Dagen | Maanden | Buitentemperatuur |
| --- | --- | --- | --- |
| 16 MB en 32 MB | 366 | 60 | ja |
| 4 MB | 32 | 24 | nee |

## Een foute dag verbergen

Een teller die is gereset of vervangen, kan een uitschieter geven. Tik als beheerder op de balk van die dag om hem te verbergen. Verborgen dagen tellen ook niet mee in de maand- en jaarbalken. Tik nogmaals op de dag om hem weer te tonen.

## Downloaden of verwijderen

- **Downloaden**: met **Download history (CSV)** op de kaart Energy Use bewaar je alle dagen en maanden voor een spreadsheet of als back-up.
- **Verwijderen**: beheerders kunnen het overzicht wissen met **Delete energy history** op de pagina **Settings > Version**. Dit kan niet ongedaan worden gemaakt, dus download het eerst.

## API

`GET /api/system/history` geeft de opgeslagen dagen als JSON. De waarde `month` geeft de maanden. Bij [Commando's en API](Commands) lees je hoe je een waarde meestuurt en een API-sleutel gebruikt.

Een teller zonder meetwaarde is `null`, niet `0`. Beheerders kunnen ook `reset` sturen om het overzicht te wissen, of `exclude <yyyymmdd>` om een dag te verbergen of te tonen.
