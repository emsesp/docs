---
id: Grafana
title: Grafana Dashboards
description: Community-created Grafana dashboards for visualizing EMS-ESP data with InfluxDB, MySQL, and other databases
---

# Grafana

![logo](/media/logo/grafana-logo.png)

Um EMS-ESP-Werte in Grafana anzuzeigen, benötigen Sie zunächst eine Datenbank, in der diese gespeichert werden. Dafür gibt es zwei Möglichkeiten:

- **Prometheus** liest die Werte aus der EMS-ESP-API aus. Siehe [Prometheus](Prometheus).
- **InfluxDB** bezieht die Werte aus [MQTT](MQTT), beispielsweise über Telegraf.

## Community-Dashboards

| Name | Autor | Datenbank |
|-----------------------------------------------------------------|--------------------------------------|------------------------|
| [EMS-ESP](https://grafana.com/grafana/dashboards/15940-ems-esp) | [@samvdb](https://github.com/samvdb) | MQTT, Telegraf, Influx |

:::note
Dieses Dashboard stammt aus dem Jahr 2022. Seitdem wurden die Warmwasserwerte von `ww` in `dhw` umbenannt und befinden sich standardmäßig nun im Thema `boiler_data`. Ändern Sie diese Bezeichnungen in den Feldern, um die Warmwasserwerte anzuzeigen.
:::

## Screenshots

![dashboard](/media/screenshot/grafana-dashboard.png)
