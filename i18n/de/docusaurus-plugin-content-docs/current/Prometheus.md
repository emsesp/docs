---
id: Prometheus
title: Prometheus Monitoring
description: Export EMS-ESP metrics to Prometheus for monitoring and alerting
---

# Prometheus

![logo](/media/logo/prometheus-logo.png)

EMS-ESP kann seine Werte in dem von Prometheus gelesenen Format ausgeben. Jedes Gerät verfügt über einen eigenen Endpunkt, und alle Metriknamen beginnen mit `emsesp_`.

| Endpunkt | Was wird ausgegeben? |
| --- | --- |
| `/api/<device>/metrics` | Die Werte eines EMS-Geräts, wie beispielsweise `boiler` oder `thermostat`. Siehe [Device Metrics](#gerätemetriken) |
| `/api/system/metrics` | Der Status und die Einstellungen von EMS-ESP selbst. Siehe [System Metrics](#systemkennzahlen) |
| `/api/temperaturesensor/metrics` | Die Temperatursensoren |
| `/api/analogsensor/metrics` | Das [analog sensors](Sensors) |
| `/api/custom/metrics` | Das [Custom Entities](Custom-Entities) |
| `/api/scheduler/metrics` | Der [schedules](Scheduler): `1` ist aktiviert, `0` ist deaktiviert |

:::info[API-Schlüssel von 3.10.0 erforderlich]
Jeder Aufruf von `/api` erfordert einen API-Schlüssel, auch für Metriken. Erstellen Sie einen mit „Lesezugriff“ unter **Einstellungen > Sicherheit > API-Schlüssel** und fügen Sie ihn dem [configuration](#konfiguration) hinzu. Ohne diesen Schlüssel erhält Prometheus den HTTP-Fehler 401.
:::

## Gerätemetriken

Gerätekennzahlen sind am Endpunkt `/api/<device>/metrics` abrufbar.
Es werden die folgenden Wertetypen ausgegeben:

- `number`
- `boolean` (zugeordnet als 0 und 1)
- `enum` (als Zahlen abgebildet)

Entitäten mit einem Textwert werden weggelassen, ebenso wie Entitäten, die noch keinen Wert haben.

Die Zeile `HELP` enthält den vollständigen Namen der Einheit, ihre Einheit sowie die Bedeutung der Zahlen einer Aufzählung. Die Bezeichnungen entsprechen der in EMS-ESP festgelegten Sprache. Zum Beispiel:

```
# HELP emsesp_circmode circulation pump mode, enum, (0: off; 1: 1x3min; 2: 2x3min; 3: 3x3min; 4: 4x3min; 5: 5x3min; 6: 6x3min; 7: continuous), readable, writeable, visible
# TYPE emsesp_circmode gauge
emsesp_circmode{circuit="dhw"} 1
```

Das `circuit`-Label zeigt den Schaltkreis an, beispielsweise `hc1` oder `dhw`. Entitäten ohne Schaltkreis verfügen nicht darüber.

Der Name der Metrik enthält keine Angaben zum Gerät. Wenn zwei Geräte eine Entität mit demselben Namen haben, verwenden Sie die `device`-Bezeichnung aus dem [configuration](#konfiguration)-Element, um sie voneinander zu unterscheiden.

## Sensoren, benutzerdefinierte Entitäten und Zeitpläne

Diese Kennzahlen sind nach dem Sensor, der Entität oder dem Zeitplan benannt, zum Beispiel `emsesp_outdoor` für einen Sensor namens `outdoor`. Sie haben keine Bezeichnungen.

:::warning[Benutzerdefinierte Entitäten mit einem Textwert]
Prometheus akzeptiert nur Zahlen. Eine benutzerdefinierte Entität vom Typ `RAW` oder eine in `RAM` oder `NVS` gespeicherte Entität, die Text enthält oder leer ist, kann dazu führen, dass Prometheus alle `/api/custom/metrics`-Elemente ablehnt. Aktivieren Sie für diese Entität die Option **„Aus MQTT und API ausschließen“**.
:::

## Systemkennzahlen

Systemkennzahlen sind über den Endpunkt `/api/system/metrics` abrufbar. Es können Kennzahlen aus den folgenden Kategorien ausgelesen werden:

| Kategorie | Metrisches Präfix | Metrische Bezeichnungen |
| --- | --- | --- |
| System | `emsesp_system_*` |  |
| Netzwerk | `emsesp_network_*` |  |
| NTP | `emsesp_ntp_*` |  |
| Zugangspunkt | `emsesp_ap_*` |  |
| MQTT | `emsesp_mqtt_*` |  |
| Syslog | `emsesp_syslog_*` |  |
| Modbus | `emsesp_modbus_*` |  |
| Temperatursensoren | `emsesp_sensor_*` |  |
| Analoge Sensoren | `emsesp_analog_*` |  |
| API | `emsesp_api_*` |  |
| EMS-Bus | `emsesp_bus_*` |  |
| Systemeinstellungen | `emsesp_settings_*` |  |
| EMS-Geräte | `emsesp_device_*` | `type`, `name`, `deviceid`, `brand`, `version` |

Darüber hinaus wird für einige Kategorien auch eine `*_info`-Metrik bereitgestellt. Dort werden Zeichenfolgenwerte erfasst und als Bezeichnungen ausgegeben. Zum Beispiel:

```
# HELP emsesp_bus_info info
# TYPE emsesp_bus_info gauge
emsesp_bus_info{busstatus="connected", busprotocol="Buderus"} 1
```

## Konfiguration

Die folgende Beispielkonfiguration kann als `prometheus.yml` verwendet werden. Ersetzen Sie `<your API key>` durch Ihren „Read“-Schlüssel und fügen Sie für jedes Gerät oder jeden Endpunkt, den Sie auslesen möchten, ein Ziel hinzu:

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

Um den Schlüssel aus dieser Datei herauszuhalten, speichern Sie ihn in einer separaten Datei und verwenden Sie `credentials_file` mit dem entsprechenden Pfad anstelle von `credentials`.

Um den Schlüssel zu testen, führen Sie `curl -H "Authorization: Bearer <your API key>" http://ems-esp.local/api/boiler/metrics` aus.

Weitere Informationen zum Prometheus-Datenmodell finden Sie unter [official documentation](https://prometheus.io/docs/concepts/data_model/).
