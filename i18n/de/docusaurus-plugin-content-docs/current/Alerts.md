---
id: Alerts
title: Alerts
description: Threshold rules that notify by email, MQTT or webhook when a value crosses a limit
---

# Benachrichtigungen

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Alarme überwachen einen Live-Wert und geben eine Benachrichtigung aus, wenn dieser einen Schwellenwert überschreitet (und optional auch, wenn er sich wieder normalisiert). Sie dienen der **Überwachung**, nicht zum Festlegen von Sollwerten. Verwenden Sie [Scheduler](Scheduler) oder [Profile](Profiles), wenn Sie eine Automatisierung wünschen, die Werte ändert.

Eingeführt in **3.10.0**. Dies ist unabhängig von der Hardware [Alert Modules](Other-Modules#alert) (z. B. EM10) am EMS-Bus.

## Grenzen

- Bis zu **16** Regeln
- Jede Regel: Entitätspfad + Operator (`<`, `<=`, `>`, `>=`, `==`, `!=`) + Schwellenwert
- Optionale **Hysterese** (bei numerischen Vergleichen) und **Abklingzeit** in Minuten (erneute Benachrichtigung, solange der Auslöser noch aktiv ist)
- Benachrichtigung bei **Auslösung**, **Wiederherstellung** oder **beidem**

## Web-Benutzeroberfläche

Öffnen Sie **Module → Warnmeldungen** (nur für Administratoren).

1. Fügen Sie eine Regel mit einem eindeutigen Namen hinzu (zum Beispiel `room_cold`)
2. Legen Sie die Entität (z. B. `thermostat/hc1/currtemp`), den Operator und den Schwellenwert fest
3. Kanäle auswählen: **E-Mail** (erfordert SMTP in den Systemeinstellungen), **MQTT-Nachricht** (`system/message`), and/or ein gemeinsamer HTTPS-**Webhook**
4. Optional einen benutzerdefinierten Text für die Meldung trigger/restore festlegen

Die Webhook-URL gilt für alle Benachrichtigungen, bei denen der Webhook-Kanal aktiviert ist.

## Kanäle

| Kanal | Verhalten |
| ------- | --------- |
| E-Mail | Verwendet die vorhandenen SMTP-Einstellungen |
| MQTT-Nachricht | Wird über `system/message` veröffentlicht (wird auch im Protokoll erfasst) |
| Webhook | HTTPS-POST-JSON: `event` (`triggered` / `restored`), `name`, `entity`, `op`, `threshold`, `value`, `device`, `ts` |

Sie können eine Regel oder einen Kanal über die Web-Benutzeroberfläche testen, ohne auf einen tatsächlichen Auslöser warten zu müssen.

## MQTT und Home Assistant

- Der aggregierte Status wird im `alerts_data`-Format veröffentlicht (jeder Alarmname → on/off)
- Wenn die MQTT-Erkennung in Home Assistant aktiviert ist, wird jede Warnmeldung als **binary_sensor** (`on` = ausgelöst, `off` = inaktiv) unter dem Gerät `alerts` angezeigt.

## Beispiel

Raumtemperatur unter 15 °C, Hysterese 1 °C → E-Mail + MQTT bei Auslösung und Wiederherstellung:

- Entität: `thermostat/hc1/currtemp`
- Betreiber: `<`
- Schwellenwert: `15`
- Hysterese: `1`
- Benachrichtigung bei: beides
- Kanäle: E-Mail, MQTT-Nachricht

## Tipps

- Warnmeldungen ersetzen keine Bedingungen des Schedulers, die Werte schreiben
- Namen sollten kurz und eindeutig sein – sie werden zu MQTT-Schlüsseln und HA-Entitäts-IDs
- Die Abklingzeit ist nützlich für Erinnerungen an „immer noch schlechte“ Werte; belasse sie auf 0, wenn du nur Edge-Benachrichtigungen erhalten möchtest
