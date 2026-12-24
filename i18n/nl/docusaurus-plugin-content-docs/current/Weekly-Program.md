---
id: Weekly-Program
title: Weekprogramma
description: Het weekprogramma van je thermostaat voor verwarming, warm water en circulatie bekijken en aanpassen in EMS-ESP
---

# Weekprogramma

Het weekprogramma is het klokprogramma dat in je thermostaat is opgeslagen: wanneer de verwarming per dag van de week op comfort, eco of uit staat. EMS-ESP toont het in de webinterface, waar je het ook kunt aanpassen.

Dit is niet de [planner](Scheduler), die opdrachten vanuit EMS-ESP zelf uitvoert.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## Ondersteunde thermostaten

| Thermostaat | In EMS-ESP |
| --- | --- |
| UI800, RC300, RC310, BC400 | bekijken en aanpassen |
| RC200, CW100, CR120, CR50 | alleen bekijken, verwarmingscircuit |

## Webinterface

De kaart **Time Program** (klokprogramma) toont de week voor elk verwarmingscircuit, voor warm water en voor de circulatiepomp.

- **Een dag aanpassen**: tik op een dag om de schakeltijden te wijzigen. Een dag heeft er maximaal 6, in stappen van 15 minuten. Je moet hiervoor beheerder zijn.
- **Programma A en B**: een verwarmingscircuit kan twee programma's hebben. Het actieve is gemarkeerd en je kunt ze allebei aanpassen. Met de knop op de kaart schakel je over naar het andere programma.
- **Warm water en circulatie**: deze kun je alleen aanpassen als ze op hun eigen programma draaien. Anders kun je ze op de kaart alleen bekijken.

Na een herstart leest EMS-ESP de programma's eerst uit de thermostaat. Dat gebeurt op de achtergrond, dus het kan een paar minuten duren voordat de kaart gevuld is.

## Het programma tijdelijk overrulen

Als er een tijdelijke kamertemperatuur is ingesteld, toont de kaart van het verwarmingscircuit die met de tijd van het volgende schakelpunt, bijvoorbeeld "21° tot 22:00". Klik op **Stop** om terug te gaan naar het programma. Dit werkt bij de thermostaten die je ook kunt aanpassen.

## API en MQTT

Zo lees je de hele week als JSON:

| Programma | Pad |
| --- | --- |
| Verwarmingscircuit 1 | `/api/thermostat/hc1/switchprogram` |
| Warm water | `/api/thermostat/dhw/switchprogram` |
| Circulatiepomp | `/api/thermostat/dhw/circswitchprogram` |

Bij een verwarmingscircuit geeft de waarde `1` programma A en `2` programma B. Zonder waarde krijg je het actieve programma.

Om één schakeltijd te wijzigen, schrijf je naar `thermostat/hc1/switchtime`. Geef de dag, het nummer van de schakeltijd (0 tot en met 5), de tijd en het niveau op. De tweede regel wist hem weer:

```text
mo 1 18:00 eco
mo 1 not_set
```

De niveaus zijn `off`, `eco`, `eco+`, `comfort` en `on`. Werkt het programma met temperaturen in plaats van niveaus, geef dan een temperatuur op, zoals `21.0`. Bij [Commando's en API](Commands) lees je hoe je opdrachten verstuurt.
