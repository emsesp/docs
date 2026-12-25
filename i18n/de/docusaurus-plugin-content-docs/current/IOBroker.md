---
id: IOBroker
title: ioBroker Integration
description: Connect EMS-ESP to ioBroker using the dedicated ioBroker.ems-esp adapter
---

# ioBroker

![logo](/media/logo/iobroker-logo.png)

Der [ioBroker.ems-esp](https://github.com/tp1de/ioBroker.ems-esp)-Adapter von Thomas (@tp1de) verbindet EMS-ESP mit ioBroker. Er liest und schreibt Werte über den [API](Commands#http).

## API-Schlüssel

Bei EMS-ESP 3.10.0 benötigt der Adapter einen API-Schlüssel, auch zum Auslesen von Werten:

1. Gehen Sie in EMS-ESP zu **Einstellungen > Sicherheit > API-Schlüssel** und erstellen Sie einen Schlüssel mit den Berechtigungen „Lesen und Schreiben“.
2. Installieren Sie die Version 7.0.10 oder eine neuere Version des Adapters.
3. Fügen Sie den Schlüssel in das Feld **EMS-ESP-Zugriffstoken** in den Adapter-Einstellungen ein.

:::warning
Der Autor rät davon ab, Version 7.0.10 oder eine neuere Version zu installieren, wenn Ihr EMS-ESP noch auf 3.9.x läuft. Aktualisieren Sie zunächst EMS-ESP.
:::

Wenn Sie ein Upgrade durchführen, lesen Sie bitte auch [Upgrading](Upgrading#iobroker).

## Weitere Informationen

- [Documentation of the adapter in English (PDF)](https://github.com/tp1de/ioBroker.ems-esp/blob/main/doc/ems-esp-es.pdf)
- [ioBroker page in the BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/iobroker-configuration.html)
