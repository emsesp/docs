---
id: Energy-History
title: Energy History
description: Day, month and year bars of the energy, COP and gas use of your heating, recorded by the gateway itself
---

# Energiegeschichte

EMS-ESP erfasst täglich um Mitternacht die Energieverbrauchswerte Ihres Heizkessels oder Ihrer Wärmepumpe und stellt diese in der Web-Benutzeroberfläche als Balkendiagramme nach Tag, Monat und Jahr dar. Der Verlauf wird auf dem Gateway gespeichert, sodass weder eine Internetverbindung noch Home Assistant erforderlich sind.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## Was Sie sehen

Der Verlauf ist Teil der Karte **Energieverbrauch** in der Web-Benutzeroberfläche. Welche Registerkarten dort angezeigt werden, hängt von den Zählern ab, die Ihr System meldet:

- **Wärmepumpe**: Strom und Wärme für Heizung und Warmwasser, mit dem COP pro Tag. Wärmepumpen, die auch kühlen, verfügen zusätzlich über eine Registerkarte „**Kühlung**“ mit dem EER.
- **Gaskessel**: Eine Registerkarte „**Gas**“ mit den Werten des Gaszählers. Ist kein Gaszähler vorhanden, wird die von EMS-ESP berechnete Energie verwendet, wofür die Nennleistung eingestellt werden muss.

**Heute** und der laufende Monat werden ebenfalls angezeigt. Unterhalb der Balken werden die durchschnittliche Außentemperatur und der Heizenergieverbrauch pro Gradtag angezeigt, sodass Sie Wochen mit unterschiedlichen Wetterbedingungen vergleichen können.

Die Karte **„Starts & Run Time“** greift auf denselben Verlauf zurück. Sie zeigt an, wie lange der Brenner oder Kompressor gelaufen ist und wie oft er gestartet wurde. Tage mit vielen kurzen Laufzeiten sind gelb markiert.

## Bevor es losgeht

- Die Uhr muss eingestellt werden, schalte daher NTP in den Einstellungen ein.
- Ihr Heizkessel oder Ihre Wärmepumpe muss mindestens einen Energiezähler melden. Wenn keiner gemeldet wird, liegt kein Verlauf vor.

Der erste volle Tag beginnt nach der nächsten Mitternacht.

## Wie lange wird es aufbewahrt?

| Board | Tage | Monate | Außentemperatur |
| --- | --- | --- | --- |
| 16 MB und 32 MB | 366 | 60 | ja |
| 4 MB | 32 | 24 | nein |

## Einen schlechten Tag verbergen

Ein Zähler, der zurückgesetzt oder ersetzt wird, kann einen Ausschlag verursachen. Als Administrator tippen Sie auf den Balken des betreffenden Tages, um ihn auszublenden. Ausgeblendete Tage werden auch in den Monats- und Jahresbalken nicht berücksichtigt. Tippen Sie erneut auf den Tag, um ihn wieder einzublenden.

## Herunterladen oder löschen

- **Download**: Verwenden Sie die Option **Download-Verlauf (CSV)** auf der Karte „Energieverbrauch“, um alle Tage und Monate in einer Tabellenkalkulation oder als Sicherungskopie zu speichern.
- **Löschen**: Administratoren können den Verlauf über die Option **Energieverlauf löschen** unter **Einstellungen > EMS-ESP-Firmware** löschen. Dieser Vorgang kann nicht rückgängig gemacht werden, laden Sie den Verlauf daher bitte vorher herunter.

## API

`GET /api/system/history` gibt die gespeicherten Tage als JSON zurück. Der Wert `month` gibt die Monate zurück. Informationen zum Senden eines Werts und zur Verwendung eines API-Schlüssels finden Sie unter [Commands and API](Commands).

Ein Zähler ohne Wert lautet `null`, nicht `0`. Administratoren können außerdem `reset` senden, um den Verlauf zu löschen, oder `exclude <yyyymmdd>`, um einen Tag auszublenden oder einzublenden.
