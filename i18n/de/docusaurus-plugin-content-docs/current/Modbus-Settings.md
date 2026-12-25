---
id: Modbus-Settings
title: Modbus Settings
description: Configuration options for enabling and customizing EMS-ESP Modbus/TCP functionality
---

# Modbus-Einstellungen

Aktivieren Sie **Modbus aktivieren** unter **Einstellungen > Anwendung** im Bereich „Dienste“. EMS-ESP startet den Modbus-Server beim Speichern, ohne dass ein Neustart erforderlich ist.

Für Modbus ist eine Platine mit PSRAM erforderlich. Diese ist in der Firmware für 4-MB-Platinen nicht enthalten.

## Konfigurierbare Optionen

| Optionsname | Beschreibung | Standardwert |
| --- | --- | --- |
| Port | Der Port, auf dem der Modbus-Server läuft | 502 |
| Max. Clients | Die maximale Anzahl der Clients, die verbunden sein können, bis zu 50 | 10 |
| Timeout | Nach wie vielen Sekunden ohne Anfrage schließt EMS-ESP eine Verbindung – von 100 bis 20000 | 300 |
