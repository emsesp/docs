---
id: Domoticz
title: Domoticz Integration
description: Connect EMS-ESP to Domoticz using MQTT Discovery protocol for automatic entity setup
---

# Domoticz

![logo](/media/logo/domoticz.png)

Domoticz ondersteunt MQTT Discovery, waar EMS-ESP ook gebruik van maakt voor Home Assistant. Domoticz maakt vervolgens voor elke EMS-ESP-entiteit een apparaat aan. Je hebt een MQTT-broker nodig, zoals Mosquitto.

1. Ga in EMS-ESP naar **Instellingen > MQTT** en maak verbinding met je broker.
2. Schakel **MQTT-detectie inschakelen** in en kies het **detectietype**:

   | Soort ontdekking | Wat je krijgt |
   | --- | --- |
   | `Domoticz (latest)` | Getallen, on/off-waarden en lijsten kunnen vanuit Domoticz worden gewijzigd. Gebruik dit voor een recente versie van Domoticz |
   | `Domoticz` | Voor oudere versies van Domoticz die geen getallen ondersteunen. Getallen zijn alleen-lezen; on/off-waarden en lijsten kunnen worden gewijzigd |

   Tekstwaarden, zoals een datum, zijn bij beide typen alleen-lezen. Entiteiten die in EMS-ESP niet kunnen worden gewijzigd, zijn altijd alleen-lezen.

3. Voeg in Domoticz de hardware „MQTT Auto Discovery Client Gateway met LAN-interface” toe met het adres van je broker. Gebruik hetzelfde discovery-voorvoegsel als in EMS-ESP; dit is standaard `homeassistant`.

De apparaten verschijnen na een minuut of twee. Als je het detectietype later wijzigt, moet je de oude apparaten in Domoticz mogelijk eerst verwijderen.

In de [BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/domoticz-configuration.html) worden deze stappen met schermafbeeldingen weergegeven.
