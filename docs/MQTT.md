---
title: MQTT
id: MQTT
description: Complete guide to MQTT integration with EMS-ESP for home automation systems
---

# MQTT

Connect EMS-ESP to your home automation system via MQTT.

Set up the broker and choose what is published in **Settings > MQTT**. All options are explained in [Configuring](Configuring#mqtt). To protect the connection, see [Securing your gateway](Securing#mqtt).

## Published Data

EMS-ESP publishes the values of each device to MQTT. In the MQTT settings you choose the interval for each type of device. The default is 10 seconds, and 60 for everything without its own setting. Set it to 0 to publish on every change.

Every topic starts with the **Base**, which is `ems-esp` by default. For example, `boiler_data` is published as `ems-esp/boiler_data`.

:::tip
The info button next to **Enable MQTT** in the settings shows examples of what gets published with your settings.
:::

### MQTT Discovery

With MQTT Discovery on, EMS-ESP creates the entities in [Home Assistant](Home-Assistant) or [Domoticz](Domoticz) automatically. It publishes a `/config` topic for each entity that has received a valid value.

### Data Formats

**Topic/payload Format** sets how the values of a device are grouped:

- `Nested in a single topic` is the default. Each device has one topic, and the circuits are JSON objects in it. For example, `thermostat_data` contains `{"hc1":{"seltemp":15},"hc2":{"seltemp":20}}`.
- `As Individual Topics` gives each circuit its own topic, such as `thermostat_data_hc1`, `thermostat_data_hc2` and `boiler_data_dhw`. The first hot water circuit is `dhw`, the next ones are `dhw2`, `dhw3` and so on.

With **Publish single value topics on change**, EMS-ESP publishes each value in its own topic as soon as it changes, for example `boiler_data/curflowtemp`. This can't be used together with MQTT Discovery.

## MQTT Topics Reference

The names of the values in the payloads are listed on the [Entities](All-Entities) page. The examples use the nested format.

### Devices and sensors

| Topic | Description | Payload example |
|-------|-------------|-----------------|
| `boiler_data` | Boiler or heat pump, with the hot water in `dhw` | `{"heatingactive":"off", "curflowtemp":57.5, "dhw":{"seltemp":60}}` |
| `thermostat_data` | Thermostat, with its heating circuits | `{"hc1":{"seltemp":15, "mode":"auto"}}` |
| `mixer_data` | Mixer modules, with their heating circuits | `{"hc1":{"flowtemphc":55, "pumpstatus":"on"}}` |
| `water_data` | Hot water circuits of mixer and solar modules | `{"dhw":{"temp":55.1}}` |
| `solar_data` | Solar module | `{"collectortemp":15.8, "energytoday":1792}` |
| `<device>_data` | Other devices, such as `heatpump`, `ventilation` and `gateway` | - |
| `temperaturesensor_data` | [Temperature sensors](Sensors) | `{"28_233D_9497_0C03":{"name":"cellar", "temp":19.6}}` |
| `analogsensor_data` | [Analog sensors](Sensors), by GPIO | `{"33":{"name":"gasmeter", "value":144}}` |

The sensors always use one topic for all sensors. With `As Individual Topics`, the payload has only the names and values, for example `{"cellar":19.6}`.

### Modules

| Topic | Description |
|-------|-------------|
| `custom_data` | [Custom Entities](Custom-Entities) |
| `scheduler_data` | [Schedules](Scheduler), and if they are active |
| `commands_data` | Your Commands and their stored values |
| `profiles_data` | [Profiles](Profiles) and their number of steps |
| `alerts_data` | [Alerts](Alerts), and if they are triggered |
| `price_data` | [Spot Price](Spot-Price), when it is turned on |

### System and events

| Topic | Description | Payload example |
|-------|-------------|-----------------|
| `status` | If EMS-ESP is connected to the broker (the last will) | `online` or `offline` |
| `status/<device>_<id>` | If an EMS device still responds, for example `status/thermostat_10`. From 3.10.0 | `online` or `offline` |
| `info` | Version, network and start time. Published after connecting and when the network changes | `{"version":"3.10.0", "hostname":"ems-esp"}` |
| `firmware` | Installed and latest firmware version. From 3.10.0 | `{"installed_version":"3.10.0", "latest_version":"3.10.0"}` |
| `heartbeat` | System statistics, every minute by default | `{"bus_status":"connected", "rxreceived":344}` |
| `heating_active` | The heating turned on or off | `on` or `off` |
| `tapwater_active` | The hot water tap turned on or off | `on` or `off` |
| `shower_active` | A shower started or ended. Needs the shower timer | `on` or `off` |
| `shower_data` | How long the last shower took, in seconds | `{"duration":272}` |
| `message` | Messages from Alerts and the command `system/message` | - |
| `response` | The result of a command. Only when **Publish command output to a `response` topic** is on. It is off by default | - |

`on` and `off` follow the **Boolean Format** in the [settings](Configuring).

The topics `status`, `info`, `firmware` and `shower_active` always stay on the broker (retained). For the other topics, turn on **Always Set Retain Flag**.

## Using MQTT to Send Commands

You can also change values and run commands by publishing to EMS-ESP. What is allowed depends on **Commands Received Over MQTT** in the settings, and commands with the retain flag are ignored. See [Commands](Commands#mqtt) for the topics and examples.

## Monitoring MQTT Traffic

### MQTT Explorer

[MQTT Explorer](http://mqtt-explorer.com/) shows all topics and messages on your broker.

### Console Commands

Use the console command `show mqtt` to display the status of the MQTT service, topic subscriptions, and outbound publishing queue.

### WebUI Status

**Status > MQTT** in the WebUI shows the connection, the size of the queue and the number of messages and errors.
