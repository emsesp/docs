---
title: MQTT
id: MQTT
description: Complete guide to MQTT integration with EMS-ESP for home automation systems
---

# MQTT

Koppel EMS-ESP via MQTT aan uw domoticasysteem.

Configureer de broker en kies wat er wordt gepubliceerd in **Instellingen > MQTT**. Alle opties worden uitgelegd in [Configuring](Configuring#mqtt). Zie [Securing your gateway](Securing#mqtt) voor informatie over het beveiligen van de verbinding.

## Gepubliceerde gegevens

EMS-ESP publiceert de waarden van elk apparaat via MQTT. In de MQTT-instellingen kun je het interval voor elk type apparaat instellen. De standaardinstelling is 10 seconden, en 60 seconden voor alle apparaten die geen eigen instelling hebben. Stel deze waarde in op 0 om bij elke wijziging te publiceren.

Elk onderwerp begint met de **Basis**, die standaard `ems-esp` is. Zo wordt `boiler_data` bijvoorbeeld gepubliceerd als `ems-esp/boiler_data`.

:::tip
De info-knop naast **MQTT inschakelen** in de instellingen toont voorbeelden van wat er met jouw instellingen wordt gepubliceerd.
:::

### MQTT-detectie

Als MQTT Discovery is ingeschakeld, maakt EMS-ESP automatisch de entiteiten aan in [Home Assistant](Home-Assistant) of [Domoticz](Domoticz). Het publiceert een `/config`-topic voor elke entiteit die een geldige waarde heeft ontvangen.

### Gegevensformaten

**Topic/payload-indeling** bepaalt hoe de waarden van een apparaat worden gegroepeerd:

- `Nested in a single topic` is de standaardinstelling. Elk apparaat heeft één onderwerp, en de circuits zijn daarin JSON-objecten. Zo bevat `thermostat_data` bijvoorbeeld `{"hc1":{"seltemp":15},"hc2":{"seltemp":20}}`.
- `As Individual Topics` kent aan elk circuit een eigen onderwerp toe, zoals `thermostat_data_hc1`, `thermostat_data_hc2` en `boiler_data_dhw`. Het eerste warmwatercircuit is `dhw`, de volgende zijn `dhw2`, `dhw3` enzovoort.

Met **Onderwerpen met één waarde publiceren bij wijziging** publiceert EMS-ESP elke waarde in een eigen onderwerp zodra deze verandert, bijvoorbeeld `boiler_data/curflowtemp`. Dit kan niet samen met MQTT Discovery worden gebruikt.

## Referentie voor MQTT-onderwerpen

De namen van de waarden in de payloads staan vermeld op de pagina [Entities](All-Entities). In de voorbeelden wordt gebruikgemaakt van de geneste indeling.

### Apparaten en sensoren

| Onderwerp | Beschrijving | Voorbeeld van payload |
|-------|-------------|-----------------|
| `boiler_data` | Boiler of warmtepomp, waarbij het warm water zich bevindt in `dhw` | `{"heatingactive":"off", "curflowtemp":57.5, "dhw":{"seltemp":60}}` |
| `thermostat_data` | Thermostaat, met zijn verwarmingscircuits | `{"hc1":{"seltemp":15, "mode":"auto"}}` |
| `mixer_data` | Mengkranen, met hun verwarmingscircuits | `{"hc1":{"flowtemphc":55, "pumpstatus":"on"}}` |
| `water_data` | Warmwatercircuits van mengkranen en zonnepanelen | `{"dhw":{"temp":55.1}}` |
| `solar_data` | Zonnepaneel | `{"collectortemp":15.8, "energytoday":1792}` |
| `<device>_data` | Andere apparaten, zoals `heatpump`, `ventilation` en `gateway` | - |
| `temperaturesensor_data` | [Temperature sensors](Sensors) | `{"28_233D_9497_0C03":{"name":"cellar", "temp":19.6}}` |
| `analogsensor_data` | [Analog sensors](Sensors), door GPIO | `{"33":{"name":"gasmeter", "value":144}}` |

De sensoren gebruiken altijd één topic voor alle sensoren. Bij `As Individual Topics` bevat de payload alleen de namen en waarden, bijvoorbeeld `{"cellar":19.6}`.

### Modules

| Onderwerp | Beschrijving |
|-------|-------------|
| `custom_data` | [Custom Entities](Custom-Entities) |
| `scheduler_data` | [Schedules](Scheduler), en als ze actief zijn |
| `commands_data` | Uw opdrachten en de bijbehorende opgeslagen waarden |
| `profiles_data` | [Profiles](Profiles) en het aantal stappen |
| `alerts_data` | [Alerts](Alerts), en als ze worden geactiveerd |
| `price_data` | [Spot Price](Spot-Price), wanneer deze is ingeschakeld |

### Systeem en gebeurtenissen

| Onderwerp | Beschrijving | Voorbeeld van payload |
|-------|-------------|-----------------|
| `status` | Als EMS-ESP is aangesloten op de broker (de laatste versie) | `online` of `offline` |
| `status/<device>_<id>` | Als een EMS-apparaat nog steeds reageert, bijvoorbeeld `status/thermostat_10`. Van 3.10.0 | `online` of `offline` |
| `info` | Versie, netwerk en starttijd. Gepubliceerd na het tot stand brengen van de verbinding en wanneer het netwerk verandert | `{"version":"3.10.0", "hostname":"ems-esp"}` |
| `firmware` | Geïnstalleerde en meest recente firmwareversie. Van 3.10.0 | `{"installed_version":"3.10.0", "latest_version":"3.10.0"}` |
| `heartbeat` | Systeemstatistieken, standaard elke minuut | `{"bus_status":"connected", "rxreceived":344}` |
| `heating_active` | De verwarming is in- of uitgeschakeld | `on` of `off` |
| `tapwater_active` | De warmwaterkraan werd open- of dichtgedraaid | `on` of `off` |
| `shower_active` | Een douche is gestart of beëindigd. De douchetimer is nodig | `on` of `off` |
| `shower_data` | Hoe lang de laatste douche duurde, in seconden | `{"duration":272}` |
| `message` | Berichten uit waarschuwingen en het commando `system/message` | - |
| `response` | Het resultaat van een opdracht. Alleen wanneer **De uitvoer van opdrachten publiceren naar een `response`-onderwerp** is ingeschakeld. Dit is standaard uitgeschakeld | - |

`on` en `off` volgen het **Booleaanse formaat** in de [settings](Configuring).

De onderwerpen `status`, `info`, `firmware` en `shower_active` blijven altijd op de broker staan (behouden). Schakel voor de overige onderwerpen de optie **Altijd behoudvlag instellen** in.

## Commando’s verzenden via MQTT

Je kunt ook waarden wijzigen en opdrachten uitvoeren door deze naar EMS-ESP te verzenden. Wat er precies mogelijk is, hangt af van de instelling **Commands Received Over MQTT**, en opdrachten met de retain-vlag worden genegeerd. Zie [Commands](Commands#mqtt) voor de onderwerpen en voorbeelden.

## MQTT-verkeer monitoren

### MQTT Explorer

[MQTT Explorer](http://mqtt-explorer.com/) toont alle onderwerpen en berichten op je broker.

### Consolecommando's

Gebruik het consolecommando `show mqtt` om de status van de MQTT-service, de topic-abonnementen en de uitgaande publicatiewachtrij weer te geven.

### Status van de WebUI

**Status > MQTT** in de WebUI geeft de verbinding, de grootte van de wachtrij en het aantal berichten en fouten weer.
