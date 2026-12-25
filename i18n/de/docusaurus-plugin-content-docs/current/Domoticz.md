---
id: Domoticz
title: Domoticz Integration
description: Connect EMS-ESP to Domoticz using MQTT Discovery protocol for automatic entity setup
---

# Domoticz

![logo](/media/logo/domoticz.png)

Domoticz unterstützt MQTT Discovery, das auch EMS-ESP für Home Assistant nutzt. Domoticz legt daraufhin für jede EMS-ESP-Entität ein Gerät an. Sie benötigen einen MQTT-Broker, beispielsweise Mosquitto.

1. Gehen Sie in EMS-ESP zu **Einstellungen > MQTT** und stellen Sie eine Verbindung zu Ihrem Broker her.
2. Aktivieren Sie **„MQTT-Erkennung aktivieren“** und wählen Sie den **Erkennungstyp** aus:

   | Art der Entdeckung | Was Sie erhalten |
   | --- | --- |
   | `Domoticz (latest)` | Zahlen, on/off-Werte und Listen können in Domoticz geändert werden. Verwenden Sie dies für eine aktuelle Version von Domoticz |
   | `Domoticz` | Für ältere Domoticz-Versionen, die keine Zahlen unterstützen. Zahlen sind schreibgeschützt, on/off-Werte und Listen können geändert werden |

   Textwerte, wie beispielsweise ein Datum, sind bei beiden Typen schreibgeschützt. Entitäten, die in EMS-ESP nicht geändert werden können, sind immer schreibgeschützt.

3. Fügen Sie in Domoticz die Hardware „MQTT Auto Discovery Client Gateway mit LAN-Schnittstelle“ mit der Adresse Ihres Brokers hinzu. Verwenden Sie dasselbe Discovery-Präfix wie in EMS-ESP, das standardmäßig `homeassistant` lautet.

Die Geräte werden nach ein oder zwei Minuten angezeigt. Wenn Sie den Erkennungstyp später ändern, müssen die alten Geräte möglicherweise zunächst aus Domoticz entfernt werden.

Im [BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/domoticz-configuration.html) werden diese Schritte anhand von Screenshots veranschaulicht.
