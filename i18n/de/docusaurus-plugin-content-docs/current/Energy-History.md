---
id: Energy-History
title: Energieverlauf
description: Tages-, Monats- und Jahresbalken für Energie, COP und Gasverbrauch Ihrer Heizung, vom Gateway selbst aufgezeichnet
---

# Energieverlauf

EMS-ESP speichert jeden Tag um Mitternacht die Energiezähler Ihres Heizkessels oder Ihrer Wärmepumpe und zeigt sie in der Weboberfläche als Tages-, Monats- und Jahresbalken an. Der Verlauf liegt auf dem Gateway und braucht deshalb weder Internet noch Home Assistant.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## Was Sie sehen

Der Verlauf ist Teil der Karte **Energy Use** (Energieverbrauch) in der Weboberfläche. Welche Reiter es gibt, hängt von den Zählern Ihrer Anlage ab:

- **Wärmepumpe**: Strom und Wärme für Heizung und Warmwasser, mit dem COP pro Tag. Wärmepumpen, die bereits gekühlt haben, bekommen zusätzlich den Reiter **Cooling** (Kühlung) mit dem EER.
- **Gaskessel**: der Reiter **Gas** mit den Werten des Gaszählers. Ohne Gaszähler wird die von EMS-ESP berechnete Energie verwendet. Dafür muss die Nennleistung eingestellt sein.

Auch **heute** und der laufende Monat werden angezeigt. Unter den Balken stehen die mittlere Außentemperatur und die Heizenergie pro Gradtag, damit Sie Wochen mit unterschiedlichem Wetter vergleichen können.

Die Karte **Starts & Run Time** (Starts und Laufzeit) nutzt denselben Verlauf. Sie zeigt, wie lange Brenner oder Verdichter gelaufen sind und wie oft sie gestartet sind. Tage mit vielen kurzen Läufen sind gelb.

## Voraussetzungen

- Die Uhr muss gestellt sein. Schalten Sie dafür NTP in den Einstellungen ein.
- Der Heizkessel oder die Wärmepumpe muss mindestens einen Energiezähler melden. Sonst gibt es keinen Verlauf.

Der erste volle Tag erscheint nach der nächsten Mitternacht.

## Wie lange er gespeichert wird

| Platine | Tage | Monate | Außentemperatur |
| --- | --- | --- | --- |
| 16 MB und 32 MB | 366 | 60 | ja |
| 4 MB | 32 | 24 | nein |

## Einen fehlerhaften Tag ausblenden

Ein zurückgesetzter oder ausgetauschter Zähler kann einen Ausreißer verursachen. Tippen Sie als Administrator auf den Balken dieses Tages, um ihn auszublenden. Ausgeblendete Tage fehlen auch in den Monats- und Jahresbalken. Tippen Sie erneut darauf, um den Tag wieder anzuzeigen.

## Herunterladen oder löschen

- **Herunterladen**: Mit **Download history (CSV)** auf der Karte Energy Use speichern Sie alle Tage und Monate für eine Tabellenkalkulation oder als Sicherung.
- **Löschen**: Administratoren können den Verlauf mit **Delete energy history** auf der Seite **Settings > Version** löschen. Das lässt sich nicht rückgängig machen, laden Sie ihn also vorher herunter.

## API

`GET /api/system/history` liefert die gespeicherten Tage als JSON. Der Wert `month` liefert die Monate. Wie Sie einen Wert senden und einen API-Schlüssel verwenden, steht unter [Befehle und API](Commands).

Ein Zähler ohne Messwert ist `null`, nicht `0`. Administratoren können außerdem `reset` senden, um den Verlauf zu löschen, oder `exclude <yyyymmdd>`, um einen Tag aus- oder einzublenden.
