---
id: Special-Functions
title: Special Functions
description: Learn about EMS-ESP special features including shower timer, energy measurement, and calculated entities
---

# Speciale functies

Sommige grootheden worden door EMS-ESP berekend en niet van de EMS-bus afgelezen.

`boiler/heatingactive` en `boiler/tapwateractive` worden berekend op basis van de instellingen van de brander en valve/pump. De douchetimer en de energiemeting maken hiervan gebruik. EMS-ESP publiceert deze waarden ook in de MQTT-onderwerpen `heating_active` en `tapwater_active`.

:::tip[Opmerking]
Beide entiteiten kunnen alleen worden gebruikt op systemen zonder buffer.
Als je thuis een systeem met een reservetank hebt, zullen ze hoogstwaarschijnlijk niet naar behoren werken.
:::

## Douchetimer

Meet hoe lang het warme water stroomt terwijl de brander aanstaat. Dit werkt alleen bij systemen die het water tijdens het doorstromen verwarmen. Bij systemen met een warmwaterboiler is de tijd altijd gelijk aan de opwarmtijd van de boiler.

Schakel **Douchetimer inschakelen** in onder **Instellingen > Applicatie**. Wanneer het water langer heeft gestroomd dan de **wachttijd** (standaard 180 seconden), wordt dit als een douchebeurt geteld. Een pauze van maximaal 15 seconden beëindigt de douchebeurt niet. EMS-ESP publiceert:

- `shower_active`: of iemand aan het douchen is
- `shower_data`: de `duration` in een paar seconden, na het douchen

**Douchewaarschuwing inschakelen** voegt een waarschuwing toe wanneer het douchen te lang duurt: een stoot koud water, standaard 10 seconden, na standaard 7 minuten. U kunt deze waarschuwing ook zelf activeren tijdens het douchen met het commando `boiler/coldshot`. Hiervoor zet EMS-ESP de boiler in de testmodus met de brander uitgeschakeld, met behulp van de entiteit `boiler/dhw/tapactivated`. Dit werkt mogelijk niet bij alle boilers, dus gebruik deze functie met de nodige voorzichtigheid.

## Verwarming uitschakelen \{#force-heating-off\}

Sommige gebruikers regelen de ketel zonder thermostaat en willen de ketel uitschakelen zodra de gewenste temperatuur is bereikt. Het verzenden van `boiler/selflowtemp 0` naar de ketel moet elke minuut worden herhaald, anders keert de ketel terug naar de op het bedieningspaneel geselecteerde temperatuur.

De functie `boiler/heatingoff` herhaalt deze opdracht elke minuut, waardoor de verwarming uitgeschakeld blijft. Om de verwarming elke keer in te schakelen wanneer EMS-ESP wordt gestart, gebruikt u **Ketel starten met geforceerde verwarming uitgeschakeld** in **Instellingen > Toepassing**.

## De aanvoertemperatuur instellen zonder thermostaat

`boiler/selflowtemp` wordt als een normale thermostaatinstelwaarde naar de ketel gestuurd. Hoe de ketel hierop reageert, hangt af van de firmware en van het feit of de ingebouwde weerscompensatie (`boiler/curveon`) is ingeschakeld. Een Buderus GB172i (EMS 1.0, buitensensor op de ketel, geen thermostaat) gedraagt zich bijvoorbeeld als volgt ([#3447](https://github.com/emsesp/EMS-ESP32/discussions/3447)):

| `curveon` | `selflowtemp` | Resultaat |
| --------- | ------------- | ------ |
| uit | willekeurige waarde | Wordt genegeerd. De ketel draait op `heatingtemp` |
| op | boven de curvewaarde | Geaccepteerd, tot `heatingtemp` |
| op | onder de curvewaarde | Wordt genegeerd. De ketel behoudt zijn curvewaarde |

Als de curve is ingeschakeld, gebruikt de ketel de hoogste waarde van zijn eigen curve en `selflowtemp`. Je kunt dit gebruiken om de curve een paar graden onder je streefwaarde in te stellen als ondergrens, en de daadwerkelijke streefwaarde via `selflowtemp` door te geven, bijvoorbeeld vanuit Home Assistant. Hiervoor hoeven tijdens normaal gebruik geen instellingen naar de ketel te worden geschreven.

:::warning[Geen time-out]
Bij deze ketel treedt er geen time-out op `selflowtemp`. De laatste waarde blijft actief totdat de ketel zijn curve opnieuw berekent, bijvoorbeeld wanneer een curveparameter of de buitentemperatuur verandert. Als EMS-ESP of uw domoticasysteem geen signalen meer verstuurt, kan de ketel nog lange tijd blijven verwarmen op basis van de laatste waarde. Andere ketels vallen na ongeveer een minuut terug op de instelling op het bedieningspaneel (zie ‘Verwarming geforceerd uitschakelen’ hierboven), dus controleer hoe uw ketel zich gedraagt voordat u op een van beide vertrouwt.
:::

## Energiemeting

Voor gas- en oliebranders meet Bosch het energieverbruik niet. EMS-ESP berekent het verbruik van elke ketel op basis van de brandermodulatie en het nominaal vermogen van de ketel. Bij sommige gasketels is het nominaal vermogen opgeslagen, bij andere niet.
Ook is het opgeslagen vermogen niet altijd correct; een ketel van hetzelfde type kan zijn uitgerust met verschillende branders of de branders kunnen zijn aangepast aan de grootte air/nozzle.
In deze gevallen kan het nominaal vermogen `boiler/nompower` worden gewijzigd en opgeslagen in EMS-ESP. Controleer de instelling voordat u de energiewaarden gebruikt. Als `nompower` 0 is, blijft de berekende energie 0.

Deze berekening wordt niet toegepast bij warmtepompen.

## Thermostaten op afstand \{#remote-thermostats\}

Moderne thermostaten kunnen de buitentemperatuur gebruiken om de juiste aanvoertemperatuur van de ketel te berekenen. Een enkele thermostaat die in de ketel is geplaatst, kan dit voor verschillende verwarmingscircuits doen, maar dit werkt traag en onnauwkeurig. Als een kamerthermostaat meet dat de werkelijke temperatuur veel lager is, moet deze de aanvoertemperatuur naar een veel hogere waarde verhogen totdat de juiste temperatuur is bereikt. Dit wordt „buitensturing“ met „kamerinvloed“ genoemd en vereist doorgaans de aanwezigheid van een fysieke thermostaat op afstand in de kamer. EMS-ESP kan zo’n afstandsbedieningsthermostaat simuleren. Dit gebeurt door het regelapparaat (`thermostat/hc<x>/control`) van de hoofdthermostaat in te stellen en de gemeten kamertemperatuur en eventueel de luchtvochtigheid via `thermostat/hc<x>/remotetemp` en `thermostat/hc<x>/remotehum` te verzenden. De waarden worden vervolgens doorgestuurd naar de hoofdthermostaat.

De hoofdthermostaat bepaalt welke afstandsbedieningen de EMS-ESP kan simuleren:

| Hoofdthermostaat | Waarden voor `control` | Luchtvochtigheid |
| --- | --- | --- |
| RC30, RC35 | `RC20` | - |
| RC100, RC200, RC300, RC310 | `RC100`, `RC200`, `RC100H` | `RC100H` |
| BC400 | `RC100`, `RC100H`, `RC120RF`, `RC220` (gesimuleerd als een RT800) | `RC100H`, `RC120RF`, `RC220` |
| UI800 | `CR10`, `CR10H`, `CR20RF`, `RT800` | `CR10H`, `CR20RF`, `RT800` |
| Junkers/Bosch FW120 en soortgelijke | `FB10`, `FB100` | - |

Dit werkt voor verwarmingscircuits 1 tot en met 4, maar niet wanneer **De alleen-lezenmodus inschakelen** is ingeschakeld.

Volg deze stappen om de functie ‘Thermostaat op afstand’ te activeren:

1. Stel `thermostat/hc<x>/control` (Control Device in de WebUI) in op de externe thermostaat die u wilt simuleren.
2. Stuur de gemeten kamertemperatuur naar `thermostat/hc<x>/remotetemp`. Als het afstandsbedieningsapparaat dit ondersteunt, kun je ook de luchtvochtigheid naar `thermostat/hc<x>/remotehum` sturen.
3. Blijf de temperatuur doorgeven, zodat de hoofdthermostaat altijd over de actuele waarde beschikt.

EMS-ESP zoekt de hoofdthermostaat en maakt een nieuwe thermostaat aan met entiteiten voor de kamertemperatuur en, indien gewenst, de luchtvochtigheid. Deze waarden worden automatisch bijgewerkt en gesynchroniseerd met de hoofdthermostaat.

Volg deze stappen om de functie te stoppen:

- `thermostat/hc<x>/remotetemp` verzenden met de waarde `-1`
- `thermostat/hc<x>/control` terugzetten naar de waarde die het eerder had

De afstandsbedieningsthermostaat blijft zichtbaar in het dashboard van het EMS-ESP-apparaat, maar bevat geen entiteiten. Van 3.10.0 `remotetemp` wordt `-1` weergegeven wanneer de afstandsbediening is uitgeschakeld.

### Wanneer er geen nieuwe temperatuur wordt gemeld

Standaard blijft EMS-ESP de laatste temperatuur gebruiken, zelfs als je sensor of domoticasysteem al uren geleden is gestopt met het verzenden van gegevens. Om dit te voorkomen, schakel je **‘Externe bediening uitschakelen bij ontbrekende kamertemperatuur’** in onder **Instellingen > Applicatie**. EMS-ESP schakelt de afstandsbediening vervolgens uit als er binnen de **Time-out voor afstandsbediening** geen nieuwe `remotetemp` binnenkomt. Vanaf 3.10.0 wordt de time-out in minuten weergegeven, standaard 5.

Volgens 3.10.0 gaat de afstandsbediening na het herstarten van EMS-ESP verder met de laatst ingestelde waarden. Als er binnen 5 minuten geen nieuwe `remotetemp` binnenkomt, stopt het apparaat, ongeacht of de bovenstaande instelling is ingeschakeld of uitgeschakeld. De laatst ingestelde waarden gaan verloren na een stroomstoring of een fabrieksreset.

Wanneer de afstandsbediening op deze manier stopt, verandert `remotetemp` in `-1`. Je kunt dat gebruiken in de [Scheduler](Scheduler), bijvoorbeeld met de voorwaarde `thermostat/hc1/remotetemp < 0`.

:::tip[Opmerkingen]

- Als `control` is ingesteld op een externe thermostaat en de eerste temperatuurwaarde voor `remotetemp` niet binnen een minuut wordt verzonden, zal de hoofdthermostaat waarschijnlijk een foutmelding weergeven.
- De functie voor de afstandsbediening van de thermostaat werkt alleen als er een hoofdthermostaat is die afstandsbedieningen ondersteunt en er geen andere afstandsbedieningen actief zijn voor dit verwarmingscircuit.
- Alle EMS-apparaten hebben unieke apparaat-ID's, dus als er een thermostaat op afstand aanwezig is, kan die apparaat-ID niet worden gebruikt voor emulatie.
- Je kunt ook niet twee fysieke afstandsbedieningen aansluiten op één verwarmingscircuit.
- Om een afstandsbediening voor een thermostaat te emuleren, is een logbestand van een echte thermostaat nodig om de juiste commando’s te kopiëren. Als het niet werkt, probeer dan een andere afstandsbedieningsoptie. Als geen enkele optie werkt, spijt het ons, maar dan kun je deze functie niet gebruiken.
  :::

:::warning[Disclaimer]
Door de luchtvochtigheid op afstand in te stellen, kunt u een warmtepomp zo instellen dat deze begint te koelen, zelfs wanneer de temperatuur onder het werkelijke dauwpunt ligt. Dit kan condensvorming op leidingen en de vloer veroorzaken, met schade aan het systeem tot gevolg. Gebruik op eigen risico!
:::

### Instellingen voor de temperatuurregeling

De [Scheduler](Scheduler) kan de waarden voor je naar de externe thermostaat verzenden. Als je bijvoorbeeld een temperatuursensor wilt gebruiken die is aangesloten op de EMS-ESP, voeg je eerst een commando toe onder **Modules > Commando’s**:

| Veld | Waarde | Opmerkingen |
| --- | --- | --- |
| Naam | `room_temp` | U selecteert deze opdracht in het schema |
| Commando | `thermostat/hc1/remotetemp` | Voor verwarmingscircuit 1 |
| Waarde | `temperaturesensor/<id or name>` | De sensor die de kamertemperatuur meet |

Voeg vervolgens een schema toe onder **Modules > Scheduler**:

| Veld | Waarde | Opmerkingen |
| --- | --- | --- |
| Type | **Timer** | |
| Timer | `00:01` | Verzendt de waarde elke minuut |
| Commando | `room_temp` | Het commando dat je zojuist hebt gemaakt |
| Naam | `room_temp` | Met deze naam kun je het schema in- en uitschakelen; de status ervan wordt via MQTT gepubliceerd |
| Actief | aan | |

Voeg voor de luchtvochtigheid een tweede Command toe voor `thermostat/hc1/remotehum`, samen met een schema waarmee deze wordt uitgevoerd.

:::warning[Gebruik geen 00:00]
Een timer van `00:00` wordt slechts één keer geactiveerd, ongeveer een minuut nadat EMS-ESP is gestart. De thermostaat op afstand houdt vervolgens die ene temperatuur aan en past zich niet aan de kamertemperatuur aan.
:::

## De Message API gebruiken voor geavanceerde logische functies

Je kunt het API-eindpunt `message` van het systeem gebruiken om een bericht naar het logboek en MQTT te verzenden, maar het bericht kan ook complexe logica bevatten, vergelijkbaar met die in de Scheduler. Bijvoorbeeld het verzenden van

```sh
curl -X POST \
    -H "Authorization: Bearer ${emsesp_token}" \
    -H "Content-Type: application/json" \
    -d '{"value":"system/settings/locale"}' \
    ${emsesp_url}/api/system/message
```

En voorbeelden waarbij de waarde wordt vervangen door:

- `(custom/test_seltemp - boiler/flowtempoffset) * 2.8 + 5`
- `"boiler/storagetemp2 == null ? 'no' : 'yes'"`
