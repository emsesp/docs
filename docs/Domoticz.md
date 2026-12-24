---
id: Domoticz
title: Domoticz Integration
description: Connect EMS-ESP to Domoticz using MQTT Discovery protocol for automatic entity setup
---
# Domoticz

![logo](/media/logo/domoticz.png)

Domoticz supports MQTT Discovery, which EMS-ESP also uses for Home Assistant. Domoticz then creates a device for each EMS-ESP entity. You need an MQTT broker, such as Mosquitto.

1. In EMS-ESP, go to **Settings > MQTT** and connect to your broker.
2. Turn on **Enable MQTT Discovery** and choose the **Discovery Type**:

   | Discovery Type | What you get |
   | --- | --- |
   | `Domoticz (latest)` | Numbers, on/off values and lists can be changed from Domoticz. Use this for a recent version of Domoticz |
   | `Domoticz` | For older versions of Domoticz that don't support numbers. Numbers are read-only, on/off values and lists can be changed |

   Text values, such as a date, are read-only with both types. Entities that can't be changed in EMS-ESP are always read-only.

3. In Domoticz, add the hardware "MQTT Auto Discovery Client Gateway with LAN interface" with the address of your broker. Use the same discovery prefix as in EMS-ESP, which is `homeassistant` by default.

The devices appear after a minute or two. If you change the Discovery Type later, the old devices in Domoticz may need to be removed first.

The [BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/domoticz-configuration.html) shows these steps with screenshots.
