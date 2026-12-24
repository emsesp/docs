---
id: Prometheus
title: Prometheus Monitoring
description: Export EMS-ESP metrics to Prometheus for monitoring and alerting
---
# Prometheus

![logo](/media/logo/prometheus-logo.png)

EMS-ESP can output its values in the format that Prometheus reads. Each device has its own endpoint, and all metric names start with `emsesp_`.

| Endpoint | What it outputs |
| --- | --- |
| `/api/<device>/metrics` | The values of an EMS device, such as `boiler` or `thermostat`. See [Device Metrics](#device-metrics) |
| `/api/system/metrics` | The status and settings of EMS-ESP itself. See [System Metrics](#system-metrics) |
| `/api/temperaturesensor/metrics` | The temperature sensors |
| `/api/analogsensor/metrics` | The [analog sensors](Sensors) |
| `/api/custom/metrics` | The [Custom Entities](Custom-Entities) |
| `/api/scheduler/metrics` | The [schedules](Scheduler): `1` is on, `0` is off |

:::info[API key needed from 3.10.0]
Every call to `/api` needs an API key, also for metrics. Create one with "Read" access in **Settings > Security > API Keys** and add it to the [configuration](#configuration). Without it Prometheus gets HTTP 401.
:::

## Device Metrics

Device metrics are accessible at the endpoint `/api/<device>/metrics`.
The following value types are output:

- `number`
- `boolean` (mapped as 0 & 1)
- `enum` (mapped as numbers)

Entities with a text value are left out, and so are entities that have no value yet.

The `HELP` line shows the full name of the entity, its unit and what the numbers of an enum mean. The names are in the language set in EMS-ESP. For example:

```
# HELP emsesp_circmode circulation pump mode, enum, (0: off; 1: 1x3min; 2: 2x3min; 3: 3x3min; 4: 4x3min; 5: 5x3min; 6: 6x3min; 7: continuous), readable, writeable, visible
# TYPE emsesp_circmode gauge
emsesp_circmode{circuit="dhw"} 1
```

The `circuit` label shows the circuit, such as `hc1` or `dhw`. Entities without a circuit don't have it.

The metric name doesn't contain the device. If two devices have an entity with the same name, use the `device` label from the [configuration](#configuration) to tell them apart.

## Sensors, custom entities and schedules

These metrics are named after the sensor, entity or schedule, for example `emsesp_outdoor` for a sensor called `outdoor`. They have no labels.

:::warning[Custom entities with a text value]
Prometheus only accepts numbers. A custom entity of the type `RAW`, or one stored in `RAM` or `NVS` that holds a text or is empty, can make Prometheus reject all of `/api/custom/metrics`. Turn on **exclude from MQTT and API** for that entity.
:::

## System Metrics

System metrics are accessible at the endpoint `/api/system/metrics`. Metrics can be read from the following categories:

| Category | Metric prefix | Metric labels |
| --- | --- | --- |
| System | `emsesp_system_*` |  |
| Network | `emsesp_network_*` |  |
| NTP | `emsesp_ntp_*` |  |
| Access Point | `emsesp_ap_*` |  |
| MQTT | `emsesp_mqtt_*` |  |
| Syslog | `emsesp_syslog_*` |  |
| Modbus | `emsesp_modbus_*` |  |
| Temperature sensors | `emsesp_sensor_*` |  |
| Analog sensors | `emsesp_analog_*` |  |
| API | `emsesp_api_*` |  |
| EMS Bus | `emsesp_bus_*` |  |
| System settings | `emsesp_settings_*` |  |
| EMS Devices | `emsesp_device_*` | `type`, `name`, `deviceid`, `brand`, `version` |

In addition, an `*_info` metric is also provided for some categories. String values are collected and output as labels there. For example:

```
# HELP emsesp_bus_info info
# TYPE emsesp_bus_info gauge
emsesp_bus_info{busstatus="connected", busprotocol="Buderus"} 1
```

## Configuration

The following sample configuration can be used as `prometheus.yml`. Replace `<your API key>` with your "Read" key, and add a target for each device or endpoint that you want to read:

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

To keep the key out of this file, save it in a separate file and use `credentials_file` with its path instead of `credentials`.

To test the key, run `curl -H "Authorization: Bearer <your API key>" http://ems-esp.local/api/boiler/metrics`.

More information about the Prometheus Data model can be found in the [official documentation](https://prometheus.io/docs/concepts/data_model/).
