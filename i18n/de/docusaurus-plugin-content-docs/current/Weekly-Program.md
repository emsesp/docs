---
id: Weekly-Program
title: Wochenprogramm
description: Das Wochenprogramm Ihres Thermostats für Heizung, Warmwasser und Zirkulation in EMS-ESP ansehen und bearbeiten
---

# Wochenprogramm

Das Wochenprogramm ist das Zeitprogramm, das in Ihrem Thermostat gespeichert ist: wann die Heizung an jedem Wochentag auf Komfort, Eco oder Aus steht. EMS-ESP zeigt es in der Weboberfläche an, und Sie können es dort ändern.

Es ist nicht der [Scheduler](Scheduler), der Befehle von EMS-ESP selbst ausführt.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## Unterstützte Thermostate

| Thermostat | In EMS-ESP |
| --- | --- |
| UI800, RC300, RC310, BC400 | ansehen und bearbeiten |
| RC200, CW100, CR120, CR50 | nur ansehen, Heizkreis |

## Weboberfläche

Die Karte **Time Program** (Zeitprogramm) zeigt die Woche für jeden Heizkreis, für das Warmwasser und für die Zirkulationspumpe.

- **Einen Tag bearbeiten**: Tippen Sie auf einen Tag, um seine Schaltzeiten zu ändern. Ein Tag hat bis zu 6 Schaltzeiten in Schritten von 15 Minuten. Dafür müssen Sie Administrator sein.
- **Programm A und B**: Ein Heizkreis kann zwei Programme haben. Das aktive ist markiert, bearbeiten können Sie beide. Mit der Schaltfläche auf der Karte wechseln Sie zum anderen Programm.
- **Warmwasser und Zirkulation**: Diese können Sie nur bearbeiten, wenn sie nach ihrem eigenen Programm laufen. Sonst zeigt die Karte sie nur an.

Nach einem Neustart liest EMS-ESP die Programme zuerst aus dem Thermostat. Das geschieht im Hintergrund, daher kann es einige Minuten dauern, bis die Karte gefüllt ist.

## Das Programm übersteuern

Ist eine vorübergehende Raumtemperatur eingestellt, zeigt die Heizkreiskarte sie mit der Uhrzeit des nächsten Schaltpunkts an, zum Beispiel „21° bis 22:00“. Klicken Sie auf **Stop**, um zum Programm zurückzukehren. Das funktioniert bei den Thermostaten, die sich auch bearbeiten lassen.

## API und MQTT

So lesen Sie die ganze Woche als JSON:

| Programm | Pfad |
| --- | --- |
| Heizkreis 1 | `/api/thermostat/hc1/switchprogram` |
| Warmwasser | `/api/thermostat/dhw/switchprogram` |
| Zirkulationspumpe | `/api/thermostat/dhw/circswitchprogram` |

Bei einem Heizkreis liefert der Wert `1` Programm A und `2` Programm B. Ohne Wert erhalten Sie das aktive Programm.

Um eine Schaltzeit zu ändern, schreiben Sie auf `thermostat/hc1/switchtime`. Geben Sie den Tag, die Nummer der Schaltzeit (0 bis 5), die Uhrzeit und die Stufe an. Die zweite Zeile löscht sie wieder:

```text
mo 1 18:00 eco
mo 1 not_set
```

Die Stufen sind `off`, `eco`, `eco+`, `comfort` und `on`. Verwendet das Programm Temperaturen statt Stufen, geben Sie eine Temperatur wie `21.0` an. Wie Sie Befehle senden, steht unter [Befehle und API](Commands).
