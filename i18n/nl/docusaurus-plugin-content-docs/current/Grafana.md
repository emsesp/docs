---
id: Grafana
title: Grafana Dashboards
description: Community-created Grafana dashboards for visualizing EMS-ESP data with InfluxDB, MySQL, and other databases
---

# Grafana

![logo](/media/logo/grafana-logo.png)

Om EMS-ESP-waarden in Grafana weer te geven, heb je eerst een database nodig waarin deze worden opgeslagen. Er zijn twee manieren om dat te doen:

- **Prometheus** leest de waarden uit de EMS-ESP-API. Zie [Prometheus](Prometheus).
- **InfluxDB** haalt de waarden op uit [MQTT](MQTT), bijvoorbeeld met Telegraf.

## Dashboards voor de gemeenschap

| Naam | Auteur | Database |
|-----------------------------------------------------------------|--------------------------------------|------------------------|
| [EMS-ESP](https://grafana.com/grafana/dashboards/15940-ems-esp) | [@samvdb](https://github.com/samvdb) | MQTT, Telegraf, Influx |

:::note
Dit dashboard dateert uit 2022. Sindsdien zijn de warmwaterwaarden hernoemd van `ww` naar `dhw`, en staan ze standaard nu in het onderwerp `boiler_data`. Pas die namen in de panelen aan om de warmwaterwaarden te bekijken.
:::

## Screenshots

![dashboard](/media/screenshot/grafana-dashboard.png)
