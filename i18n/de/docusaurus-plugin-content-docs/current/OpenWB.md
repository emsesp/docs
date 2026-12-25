---
id: openWB
title: openWB Integration
description: Integrate EMS-ESP with openWB to control a heat pump with surplus solar power
---

# openWB

<img src="/media/logo/openwb-logo.png" alt="openWB logo" width="200" />

[openWB](https://openwb.de) kann EMS-ESP nutzen, um eine Wärmepumpe mit überschüssigem Solarstrom zu steuern. openWB 2.3.0 hat EMS-ESP als Verbraucher hinzugefügt. Verwenden Sie 2.4.0 oder eine neuere Version, da 2.3.0 keine Wärmepumpen findet, die EMS-ESP als `boiler` anzeigt.

## Was es bewirkt

- Die Leistung der Wärmepumpe wird aus `hpcurrpower` ausgelesen.
- Um die Wärmepumpe ein- und auszuschalten, ändert sie die Einstellungen ihrer externen Eingänge `hpin4opt` und `hpin1opt`.
- Um eine Leistungsbegrenzung festzulegen, muss `pvmaxcomp` geändert werden. Dies funktioniert nicht bei jeder Wärmepumpe.

Überprüfen Sie in der EMS-ESP-Weboberfläche, ob Ihre Wärmepumpe über diese Entitäten verfügt.

:::warning
openWB überschreibt die Einstellungen der externen Eingänge 1 und 4. Notieren Sie sich zunächst Ihre aktuellen Werte und verwenden Sie diese Funktion nicht, wenn diese Eingänge bereits belegt sind.
:::

## Einrichtung

1. Gehen Sie in EMS-ESP zu **Einstellungen > Sicherheit > API-Schlüssel** und erstellen Sie einen Schlüssel mit den Berechtigungen „Lesen und Schreiben“.
2. Fügen Sie in openWB einen Verbraucher hinzu und wählen Sie „EMS-ESP“ aus.
3. Geben Sie die IP-Adresse von EMS-ESP und den API-Schlüssel als Token ein.

Technische Details finden Sie im [pull request](https://github.com/openWB/core/pull/3969), durch den EMS-ESP zu openWB hinzugefügt wurde.
