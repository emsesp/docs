---
title: MQTT
id: MQTT
description: Complete guide to MQTT integration with EMS-ESP for home automation systems
---

# MQTT

Verbinden Sie EMS-ESP über MQTT mit Ihrem Hausautomationssystem.

Richten Sie den Broker ein und legen Sie unter **Einstellungen > MQTT** fest, welche Daten veröffentlicht werden sollen. Alle Optionen werden unter [Configuring](Configuring#mqtt) erläutert. Informationen zum Schutz der Verbindung finden Sie unter [Securing your gateway](Securing#mqtt).

## Veröffentlichte Daten

EMS-ESP übermittelt die Werte jedes Geräts an MQTT. In den MQTT-Einstellungen legen Sie das Intervall für jeden Gerätetyp fest. Die Standardeinstellung beträgt 10 Sekunden, für alle Geräte ohne eigene Einstellung 60 Sekunden. Setzen Sie den Wert auf 0, um bei jeder Änderung Daten zu übermitteln.

Jedes Thema beginnt mit der **Basis**, die standardmäßig `ems-esp` lautet. So wird beispielsweise `boiler_data` als `ems-esp/boiler_data` veröffentlicht.

:::tip
Die Info-Schaltfläche neben **MQTT aktivieren** in den Einstellungen zeigt Beispiele dafür, was mit Ihren Einstellungen veröffentlicht wird.
:::

### MQTT-Erkennung

Wenn „MQTT Discovery“ aktiviert ist, erstellt EMS-ESP die Entitäten in [Home Assistant](Home-Assistant) oder [Domoticz](Domoticz) automatisch. Es veröffentlicht für jede Entität, die einen gültigen Wert erhalten hat, ein `/config`-Thema.

### Datenformate

**Topic/payload Format** legt fest, wie die Werte eines Geräts gruppiert werden:

- `Nested in a single topic` ist die Standardeinstellung. Jedes Gerät verfügt über ein Thema, und die Schaltkreise sind darin als JSON-Objekte gespeichert. Beispielsweise enthält `thermostat_data` `{"hc1":{"seltemp":15},"hc2":{"seltemp":20}}`.
- `As Individual Topics` weist jedem Kreislauf ein eigenes Thema zu, beispielsweise `thermostat_data_hc1`, `thermostat_data_hc2` und `boiler_data_dhw`. Der erste Warmwasserkreislauf ist `dhw`, die folgenden sind `dhw2`, `dhw3` und so weiter.

Mit der Option **„Einzelwerte bei Änderung veröffentlichen“** veröffentlicht EMS-ESP jeden Wert in einem eigenen Topic, sobald er sich ändert, zum Beispiel `boiler_data/curflowtemp`. Diese Option kann nicht zusammen mit MQTT Discovery verwendet werden.

## MQTT-Themen-Referenz

Die Namen der Werte in den Payloads sind auf der Seite [Entities](All-Entities) aufgeführt. In den Beispielen wird das verschachtelte Format verwendet.

### Geräte und Sensoren

| Thema | Beschreibung | Beispiel für Nutzdaten |
|-------|-------------|-----------------|
| `boiler_data` | Heizkessel oder Wärmepumpe, mit Warmwasser in `dhw` | `{"heatingactive":"off", "curflowtemp":57.5, "dhw":{"seltemp":60}}` |
| `thermostat_data` | Thermostat mit seinen Heizkreisen | `{"hc1":{"seltemp":15, "mode":"auto"}}` |
| `mixer_data` | Mischermodule mit ihren Heizkreisen | `{"hc1":{"flowtemphc":55, "pumpstatus":"on"}}` |
| `water_data` | Warmwasserkreisläufe von Mischbatterien und Solarmodulen | `{"dhw":{"temp":55.1}}` |
| `solar_data` | Solarmodul | `{"collectortemp":15.8, "energytoday":1792}` |
| `<device>_data` | Andere Geräte, wie z. B. `heatpump`, `ventilation` und `gateway` | - |
| `temperaturesensor_data` | [Temperature sensors](Sensors) | `{"28_233D_9497_0C03":{"name":"cellar", "temp":19.6}}` |
| `analogsensor_data` | [Analog sensors](Sensors), von GPIO | `{"33":{"name":"gasmeter", "value":144}}` |

Die Sensoren verwenden stets ein einziges Thema für alle Sensoren. Bei `As Individual Topics` enthält die Nutzlast lediglich die Namen und Werte, zum Beispiel `{"cellar":19.6}`.

### Module

| Thema | Beschreibung |
|-------|-------------|
| `custom_data` | [Custom Entities](Custom-Entities) |
| `scheduler_data` | [Schedules](Scheduler), und falls diese aktiv sind |
| `commands_data` | Ihre Befehle und deren gespeicherte Werte |
| `profiles_data` | [Profiles](Profiles) und die jeweilige Anzahl der Schritte |
| `alerts_data` | [Alerts](Alerts), und wenn sie ausgelöst werden |
| `price_data` | [Spot Price](Spot-Price), sofern diese Option aktiviert ist |

### System und Ereignisse

| Thema | Beschreibung | Beispiel für Nutzdaten |
|-------|-------------|-----------------|
| `status` | Wenn EMS-ESP mit dem Broker verbunden ist (das letzte Testament) | `online` oder `offline` |
| `status/<device>_<id>` | Wenn ein EMS-Gerät noch reagiert, zum Beispiel `status/thermostat_10`. Aus 3.10.0 | `online` oder `offline` |
| `info` | Version, Netzwerk und Startzeit. Wird nach dem Herstellen der Verbindung und bei einer Netzwerkänderung veröffentlicht | `{"version":"3.10.0", "hostname":"ems-esp"}` |
| `firmware` | Installierte und aktuellste Firmware-Version. Von 3.10.0 | `{"installed_version":"3.10.0", "latest_version":"3.10.0"}` |
| `heartbeat` | Systemstatistiken, standardmäßig jede Minute | `{"bus_status":"connected", "rxreceived":344}` |
| `heating_active` | Die Heizung wurde ein- oder ausgeschaltet | `on` oder `off` |
| `tapwater_active` | Der Warmwasserhahn wurde aufgedreht oder zugedreht | `on` oder `off` |
| `shower_active` | Eine Dusche wurde gestartet oder beendet. Der Dusch-Timer wird benötigt | `on` oder `off` |
| `shower_data` | Wie lange die letzte Dusche gedauert hat, in Sekunden | `{"duration":272}` |
| `message` | Meldungen aus Warnungen und dem Befehl `system/message` | - |
| `response` | Das Ergebnis eines Befehls. Nur wenn die Option **„Befehlsausgabe in einem `response`-Thema veröffentlichen“** aktiviert ist. Standardmäßig ist diese Option deaktiviert | - |

`on` und `off` folgen dem **Boolean-Format** im [settings](Configuring).

Die Themen `status`, `info`, `firmware` und `shower_active` bleiben immer auf dem Broker (werden beibehalten). Aktivieren Sie für die anderen Themen die Option **„Always Set Retain Flag“**.

## Befehle über MQTT senden

Sie können Werte auch ändern und Befehle ausführen, indem Sie diese an EMS-ESP senden. Was zulässig ist, hängt von der Einstellung **Über MQTT empfangene Befehle** ab; Befehle mit dem „retain“-Flag werden ignoriert. Informationen zu den Themen und Beispielen finden Sie unter [Commands](Commands#mqtt).

## Überwachung des MQTT-Datenverkehrs

### MQTT Explorer

[MQTT Explorer](http://mqtt-explorer.com/) zeigt alle Themen und Nachrichten auf Ihrem Broker an.

### Konsolenbefehle

Verwenden Sie den Konsolenbefehl `show mqtt`, um den Status des MQTT-Dienstes, der Themenabonnements und der ausgehenden Veröffentlichungswarteschlange anzuzeigen.

### WebUI-Status

Unter **Status > MQTT** in der Web-Benutzeroberfläche werden die Verbindung, die Größe der Warteschlange sowie die Anzahl der Nachrichten und Fehler angezeigt.
