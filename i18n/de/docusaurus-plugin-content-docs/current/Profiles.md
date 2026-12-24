---
id: Profiles
title: Profiles
description: Named multi-write actions you can run from the Web UI, API, MQTT or Scheduler
---

# Profile

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Profile sind benannte Bündel von Entitäts-Schreibvorgängen (z. B. „eco“, „boost“ oder „baseline“). Anstatt mehrere Befehle oder Scheduler-Zeilen für den Befehl „In den Eco-Modus wechseln“ hintereinander zu verketten, definieren Sie die Schritte einmalig und führen diesen Namen dann über die Web-Benutzeroberfläche, die API, MQTT oder den Scheduler aus.

Eingeführt in **3.10.0**. Siehe auch [Alerts](Alerts) und [Spot Price](Spot-Price).

## Grenzen

- Bis zu **20** Profile
- Bis zu **8** Schritte pro Profil (`cmd` + `value`)
- Die Schritte werden der Reihe nach über die normale Befehlspipeline ausgeführt: Der **Schreibschutz**, die **Schreibgeschwindigkeitsbegrenzungen** und die Protokollierung gelten weiterhin.
- Bricht beim ersten fehlgeschlagenen Schritt ab

## Web-Benutzeroberfläche

Öffnen Sie **Module → Profile** (nur für Administratoren).

- Jeder Schritt besteht aus einem Befehlspfad und einem Wert, ähnlich wie bei einem Schreibvorgang im Befehls- oder Scheduler-Modus (zum Beispiel `thermostat/hc1/seltemp` → `19.5`)
- Setzen Sie ein Häkchen bei **Gäste dürfen ausführen**, damit eine Gastsitzung oder ein API-Schlüssel mit Leserechten dieses Profil ausführen kann. Die Seite „Profile“ selbst bleibt ausschließlich für Administratoren zugänglich.
- Sie können ein Profil über die Seite „Profile“ oder über das Dashboard ausführen, sofern es dort aufgeführt ist.

## API und MQTT

| Wie | Beispiel |
| --- | --- |
| HTTP | `POST /api/profiles/<name>` mit einem API-Schlüssel (Lesezugriff reicht aus, wenn das Kontrollkästchen „Gäste dürfen ausführen“ aktiviert ist; andernfalls Lese- und Schreibzugriff / admin) |
| MQTT | an `profiles/<name>` senden (leere Nutzlast oder beliebiger Wert; der Name bestimmt das Profil) |
| Konsole | `call profiles <name>` |

Der Status benannter Profile wird über MQTT als `profiles_data` veröffentlicht, ähnlich wie bei Befehlen und dem Scheduler.

## Terminplaner

Ein Zeitplan kann statt eines Befehls auf ein **Profil** abzielen. Setzen Sie im JSON-Code des Zeitplans `"target": "profile"` und geben Sie den Profilnamen in das Befehlsfeld ein. Lassen Sie `target` weg oder verwenden Sie `"command"` für einen normalen Befehl (wie bisher).

Anwendungsbeispiel: Ein Timer, der jeden Abend `eco_high_price` anwendet, oder Spotpreis-Szenarien, die ein Profil auswählen, wenn der Markt teuer ist.

## Tipps

- Bevorzuge Profile für „Modi“ mit mehreren Schreibvorgängen; behalte einzelne Schreibvorgänge als Befehle bei
- Vergeben Sie kurze, unveränderliche Namen für Profile – diese werden zu MQTT-Themen und API-Pfaden
- Spot Price schreibt niemals Entitäten direkt; es wendet lediglich ein Profil an, wenn ein Szenario übereinstimmt
