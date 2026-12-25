---
id: Modbus-Settings
title: Modbus Settings
description: Configuration options for enabling and customizing EMS-ESP Modbus/TCP functionality
---

# Modbus-instellingen

Schakel **Modbus inschakelen** in onder **Instellingen > Toepassing**, bij Services. EMS-ESP start de Modbus-server zodra je opslaat, zonder dat je het programma opnieuw hoeft op te starten.

Voor Modbus is een kaart met PSRAM nodig. Dit is niet opgenomen in de firmware voor kaarten van 4 MB.

## Instelbare opties

| Naam van de optie | Beschrijving | Standaardwaarde |
| --- | --- | --- |
| Poort | De poort waarop de Modbus-server draait | 502 |
| Max. aantal clients | Het maximale aantal clients dat verbinding kan maken, maximaal 50 | 10 |
| Time-out | Na hoeveel seconden zonder verzoek verbreekt EMS-ESP de verbinding; van 100 tot 20.000 | 300 |
