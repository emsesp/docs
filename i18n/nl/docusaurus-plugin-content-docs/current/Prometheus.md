---
id: Prometheus
title: Prometheus Monitoring
description: Export EMS-ESP metrics to Prometheus for monitoring and alerting
---

# Prometheus

![logo](/media/logo/prometheus-logo.png)

EMS-ESP kan zijn waarden weergeven in het formaat dat Prometheus leest. Elk apparaat heeft zijn eigen eindpunt en alle metrieknamen beginnen met `emsesp_`.

| Eindpunt | Wat er wordt weergegeven |
| --- | --- |
| `/api/<device>/metrics` | De waarden van een EMS-apparaat, zoals `boiler` of `thermostat`. Zie [Device Metrics](#apparaatstatistieken) |
| `/api/system/metrics` | De status en instellingen van EMS-ESP zelf. Zie [System Metrics](#systeemstatistieken) |
| `/api/temperaturesensor/metrics` | De temperatuursensoren |
| `/api/analogsensor/metrics` | De [analog sensors](Sensors) |
| `/api/custom/metrics` | De [Custom Entities](Custom-Entities) |
| `/api/scheduler/metrics` | De [schedules](Scheduler): `1` is ingeschakeld, `0` is uitgeschakeld |

:::info[API-sleutel vereist van 3.10.0]
Elke aanroep naar `/api` vereist een API-sleutel, ook voor statistieken. Maak er een aan met "Lees"-toegang in **Instellingen > Beveiliging > API-sleutels** en voeg deze toe aan de [configuration](#configuratie). Zonder deze sleutel krijgt Prometheus een HTTP 401-foutmelding.
:::

## Apparaatstatistieken

Apparaatstatistieken zijn beschikbaar via het eindpunt `/api/<device>/metrics`.
De volgende waardetypen worden weergegeven:

- `number`
- `boolean` (toegewezen als 0 en 1)
- `enum` (toegewezen als getallen)

Entiteiten met een tekstwaarde worden weggelaten, evenals entiteiten die nog geen waarde hebben.

De regel `HELP` geeft de volledige naam van de entiteit weer, de bijbehorende eenheid en de betekenis van de getallen in een opsomming. De namen zijn in de taal die is ingesteld in EMS-ESP. Bijvoorbeeld:

```
# HELP emsesp_circmode circulation pump mode, enum, (0: off; 1: 1x3min; 2: 2x3min; 3: 3x3min; 4: 4x3min; 5: 5x3min; 6: 6x3min; 7: continuous), readable, writeable, visible
# TYPE emsesp_circmode gauge
emsesp_circmode{circuit="dhw"} 1
```

Het label `circuit` geeft het circuit aan, zoals `hc1` of `dhw`. Entiteiten zonder circuit hebben dit niet.

De naam van de metriek bevat niet de naam van het apparaat. Als twee apparaten een entiteit met dezelfde naam hebben, gebruik dan het `device`-label uit de [configuration](#configuratie) om ze van elkaar te onderscheiden.

## Sensoren, aangepaste entiteiten en schema's

Deze meetwaarden zijn vernoemd naar de sensor, entiteit of planning, bijvoorbeeld `emsesp_outdoor` voor een sensor met de naam `outdoor`. Ze hebben geen labels.

:::warning[Aangepaste entiteiten met een tekstwaarde]
Prometheus accepteert alleen getallen. Een aangepaste entiteit van het type `RAW`, of een entiteit die is opgeslagen in `RAM` of `NVS` en die tekst bevat of leeg is, kan ervoor zorgen dat Prometheus alle `/api/custom/metrics`-entiteiten afwijst. Schakel voor die entiteit de optie **uitsluiten van MQTT en API** in.
:::

## Systeemstatistieken

Systeemstatistieken zijn beschikbaar op het eindpunt `/api/system/metrics`. Er kunnen statistieken uit de volgende categorieën worden opgehaald:

| Categorie | Metrisch voorvoegsel | Metrische aanduidingen |
| --- | --- | --- |
| Systeem | `emsesp_system_*` |  |
| Netwerk | `emsesp_network_*` |  |
| NTP | `emsesp_ntp_*` |  |
| Toegangspunt | `emsesp_ap_*` |  |
| MQTT | `emsesp_mqtt_*` |  |
| Syslog | `emsesp_syslog_*` |  |
| Modbus | `emsesp_modbus_*` |  |
| Temperatuursensoren | `emsesp_sensor_*` |  |
| Analoge sensoren | `emsesp_analog_*` |  |
| API | `emsesp_api_*` |  |
| EMS-bus | `emsesp_bus_*` |  |
| Systeeminstellingen | `emsesp_settings_*` |  |
| EMS-apparaten | `emsesp_device_*` | `type`, `name`, `deviceid`, `brand`, `version` |

Daarnaast wordt voor sommige categorieën ook een `*_info`-statistiek weergegeven. Daarin worden tekenreekswaarden verzameld en als labels weergegeven. Bijvoorbeeld:

```
# HELP emsesp_bus_info info
# TYPE emsesp_bus_info gauge
emsesp_bus_info{busstatus="connected", busprotocol="Buderus"} 1
```

## Configuratie

De volgende voorbeeldconfiguratie kan worden gebruikt als `prometheus.yml`. Vervang `<your API key>` door uw "Read"-sleutel en voeg een doel toe voor elk apparaat of eindpunt waarvan u de gegevens wilt uitlezen:

```YML
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'emsesp'
    # needed from 3.10.0
    authorization:
      type: Bearer
      credentials: <your API key>

    static_configs:
      - targets: ['ems-esp.local']
        labels:
          device: system
      - targets: ['ems-esp.local']
        labels:
          device: boiler
      - targets: ['ems-esp.local']
        labels:
          device: thermostat
      # add more, such as solar, temperaturesensor or custom

    relabel_configs:
      - source_labels: [device]
        target_label: __metrics_path__
        regex: (.*)
        replacement: /api/$1/metrics
```

Om de sleutel uit dit bestand te houden, sla je deze op in een apart bestand en gebruik je `credentials_file` met het pad daarnaar in plaats van `credentials`.

Om de sleutel te testen, voer je `curl -H "Authorization: Bearer <your API key>" http://ems-esp.local/api/boiler/metrics` uit.

Meer informatie over het Prometheus-datamodel is te vinden in de [official documentation](https://prometheus.io/docs/concepts/data_model/).
