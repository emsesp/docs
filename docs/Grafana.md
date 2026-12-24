---
id: Grafana
title: Grafana Dashboards
description: Community-created Grafana dashboards for visualizing EMS-ESP data with InfluxDB, MySQL, and other databases
---
# Grafana

![logo](/media/logo/grafana-logo.png)

To show EMS-ESP values in Grafana, you first need a database that stores them. Two ways to do that:

- **Prometheus** reads the values from the EMS-ESP API. See [Prometheus](Prometheus).
- **InfluxDB** gets the values from [MQTT](MQTT), for example with Telegraf.

## Community dashboards

| Name                                                            | Author                               | Database               |
|-----------------------------------------------------------------|--------------------------------------|------------------------|
| [EMS-ESP](https://grafana.com/grafana/dashboards/15940-ems-esp) | [@samvdb](https://github.com/samvdb) | MQTT, Telegraf, Influx |

:::note
This dashboard is from 2022. Since then, the hot water values have been renamed from `ww` to `dhw`, and by default they are now in the topic `boiler_data`. Change those names in the panels to see the hot water values.
:::

## Screenshots

![dashboard](/media/screenshot/grafana-dashboard.png)
