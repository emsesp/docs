---
id: Energy-History
title: Energy History
description: Day, month and year bars of the energy, COP and gas use of your heating, recorded by the gateway itself
---

# Energiegeschiedenis

EMS-ESP registreert elke dag om middernacht de energiemeters van je ketel of warmtepomp en geeft deze weer als staafdiagrammen per dag, maand en jaar in de webinterface. De geschiedenis wordt opgeslagen op de gateway, dus er is geen internetverbinding en geen Home Assistant nodig.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## Wat je ziet

De geschiedenis maakt deel uit van de kaart **Energieverbruik** in de webinterface. Welke tabbladen er zijn, hangt af van de tellers die uw systeem rapporteert:

- **Warmtepomp**: elektriciteit en warmte voor verwarming en warm water, met de COP per dag. Warmtepompen die ook kunnen koelen, hebben bovendien een tabblad **Koeling** met de EER.
- **Gasboiler**: een tabblad **Gas** met de waarden van de gasmeter. Als er geen gasmeter is, wordt de door EMS-ESP berekende energie gebruikt; hiervoor moet het nominaal vermogen worden ingesteld.

**Vandaag** en de huidige maand worden ook weergegeven. Onder de balken staan de gemiddelde buitentemperatuur en de verwarmingsenergie per graaddag, zodat je weken met verschillend weer kunt vergelijken.

De kaart **Starts & Run Time** maakt gebruik van dezelfde geschiedenis. Hierop is te zien hoe lang de brander of compressor heeft gedraaid en hoe vaak deze is gestart. Dagen met veel korte draaiperiodes worden oranje weergegeven.

## Voordat het begint

- De klok moet worden ingesteld, dus schakel NTP in de instellingen in.
- Uw ketel of warmtepomp moet ten minste één energieteller doorgeven. Als er geen wordt doorgegeven, is er geen geschiedenis.

De eerste volledige dag begint na de volgende middernacht.

## Hoe lang wordt het bewaard?

| Board | Dagen | Maanden | Buitentemperatuur |
| --- | --- | --- | --- |
| 16 MB en 32 MB | 366 | 60 | ja |
| 4 MB | 32 | 24 | nee |

## Een slechte dag verbergen

Een teller die wordt gereset of vervangen, kan een piek veroorzaken. Als beheerder kun je op de balk van die dag tikken om deze te verbergen. Verborgen dagen worden ook weggelaten uit de maand- en jaarbalken. Tik nogmaals op de dag om deze weer weer te geven.

## Downloaden of verwijderen

- **Downloaden**: gebruik **Downloadgeschiedenis (CSV)** op de kaart ‘Energieverbruik’ om alle dagen en maanden op te slaan in een spreadsheet of als back-up.
- **Verwijderen**: beheerders kunnen de geschiedenis verwijderen via **Energiegeschiedenis verwijderen** in **Instellingen > EMS-ESP-firmware**. Dit kan niet ongedaan worden gemaakt, dus download de gegevens eerst.

## API

`GET /api/system/history` geeft de opgeslagen dagen weer als JSON. De waarde `month` geeft de maanden weer. Zie [Commands and API](Commands) voor informatie over het verzenden van een waarde en het gebruik van een API-sleutel.

Een teller zonder stand is `null`, niet `0`. Beheerders kunnen ook `reset` verzenden om de geschiedenis te wissen, of `exclude <yyyymmdd>` om een dag te verbergen of weer te geven.
