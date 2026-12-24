---
id: Profiles
title: Profiles
description: Named multi-write actions you can run from the Web UI, API, MQTT or Scheduler
---

# Profielen

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Profielen zijn benoemde bundels van entiteitsschrijfacties (bijvoorbeeld eco, boost of baseline). In plaats van meerdere Commands of Scheduler-rijen aan elkaar te koppelen om ‘in de eco-modus te gaan’, definieer je de stappen één keer en voer je die naam uit via de webinterface, API, MQTT of Scheduler.

Geïntroduceerd in **3.10.0**. Zie ook [Alerts](Alerts) en [Spot Price](Spot-Price).

## Beperkingen

- Maximaal **20** profielen
- Maximaal **8** stappen per profiel (`cmd` + `value`)
- De stappen worden in de juiste volgorde door de normale opdrachtpijplijn uitgevoerd: de **alleen-lezenmodus**, **schrijfsnelheidsbeperkingen** en logboekregistratie blijven van kracht
- Stopt bij de eerste mislukte stap

## Webinterface

Open **Modules → Profielen** (alleen voor beheerders).

- Elke stap bestaat uit een opdrachtpad en een waarde, volgens hetzelfde principe als bij een schrijfopdracht in Command of Scheduler (bijvoorbeeld `thermostat/hc1/seltemp` → `19.5`)
- Vink **Gasten mogen het profiel gebruiken** aan, zodat een gastsessie of een Read API-sleutel dat profiel kan gebruiken. De pagina ‘Profielen’ zelf blijft uitsluitend toegankelijk voor beheerders
- Je kunt een profiel openen vanaf de pagina ‘Profielen’ of vanaf het dashboard, als het daar wordt weergegeven

## API en MQTT

| Hoe | Voorbeeld |
| --- | --- |
| HTTP | `POST /api/profiles/<name>` met een API-sleutel (’Lezen’ is voldoende als het vakje ’Gasten mogen uitvoeren’ is aangevinkt; anders ’Lezen’ en ’Schrijven’ / admin) |
| MQTT | publiceren naar `profiles/<name>` (lege payload of een willekeurige waarde; de naam bepaalt het profiel) |
| Console | `call profiles <name>` |

De status van benoemde profielen wordt via MQTT gepubliceerd als `profiles_data`, net als bij commando’s en de planner.

## Planningsprogramma

Een schema kan gericht zijn op een **profiel** in plaats van op een commando. Stel in de JSON-code van het schema `"target": "profile"` in en vul de naam van het profiel in het veld ‘commando’ in. Laat `target` weg, of gebruik `"command"`, voor een normaal commando (zoals voorheen).

Voorbeeld van gebruik: een timer die elke avond `eco_high_price` toepast, of spotprijs-scenario’s die een profiel kiezen wanneer de markt duur is.

## Tips

- Geef de voorkeur aan profielen voor „modi“ met meerdere schrijfbewerkingen; behoud afzonderlijke schrijfbewerkingen als commando’s
- Geef profielen korte, stabiele namen — deze worden MQTT-onderwerpen en API-paden
- Spot Price schrijft nooit rechtstreeks entiteiten; het past alleen een profiel toe wanneer een scenario overeenkomt
