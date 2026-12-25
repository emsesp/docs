---
title: Web interface
id: WebUI
description: Open the EMS-ESP web interface, and what the Dashboard, Devices, Modules, Status, Settings and Help pages show you.
---

# Weboberfläche

Über die Weboberfläche (WebUI) können Sie Ihre Heizungsanlage einsehen und EMS-ESP einrichten. Sie läuft direkt auf dem Gateway, sodass Sie weder eine App noch ein Konto benötigen.

:::note

Auf dieser Seite wird die Web-Benutzeroberfläche von 3.10.0 beschrieben. In älteren Versionen sehen das Menü und die Seiten anders aus.

:::

## Öffne es

1. Öffnen Sie `http://ems-esp` oder `http://ems-esp.local` in einem Browser auf einem Smartphone, Tablet oder Computer im selben Netzwerk. Sollte dies nicht funktionieren, verwenden Sie die IP-Adresse, die Sie in den Einstellungen Ihres Routers finden. Den Namen können Sie unter **Einstellungen > Netzwerk** ändern.
2. Melden Sie sich an. Für ein neues Gateway folgen Sie dem [First time setup](Configuring#ersteinrichtung).

Was Sie tun können, hängt davon ab, mit welchem Benutzer Sie sich anmelden:

- Ein **Admin** kann alles ändern.
- Ein **Gast** kann Werte einsehen und die Befehle und Profile ausführen, zu deren Ausführung Gäste berechtigt sind.

Administratoren können unter **Einstellungen > Sicherheit** Benutzer hinzufügen und bearbeiten.

## Dashboard

Dies ist die Seite, auf der sich die WebUI öffnet. Auf der Startseite wird für jeden Teil Ihrer Heizungsanlage eine Karte angezeigt, beispielsweise für die Heizkreise, die Warmwasserversorgung, die Wärmepumpe, den Energieverbrauch und Störungen. Welche Karten angezeigt werden, hängt von Ihren Geräten ab.

![Dashboard. Home, with a card for each part of the heating system.](/media/screenshot/web_home.png)

- Passen Sie die am häufigsten verwendeten Einstellungen, wie beispielsweise die Zieltemperatur, direkt auf der Karte an.
- Öffnen Sie das Menü neben den Karten, um alle Werte eines Bauteils, zum Beispiel des Heizkessels, anzuzeigen.
- Verwenden Sie die Funktion **Suchen**, um einen Wert anhand seines Namens zu finden.
- Setze ein Sternchen hinter einen Wert, um ihn zu den **Favoriten** hinzuzufügen.
- Klicken Sie auf den Bleistift, um Karten zu verschieben oder auszublenden. Dies wirkt sich nur auf den von Ihnen verwendeten Browser aus.

## Geräte

Jedes Gerät am Bus mit allen Werten, die Sie auslesen oder ändern können.

![Devices. A boiler selected, with its entities listed.](/media/screenshot/web_devices.png)

## Module

Zusatzfunktionen von EMS-ESP. Gäste sehen nur die Sensoren.

| Seite | Wozu dient sie? |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| [Sensors](Sensors.md) | Temperatursensoren sowie analoge und digitale Ein- und Ausgänge    |
| [Customizations](Configuring.md#customizing-entities) | Benennen Sie Geräte und Objekte um oder blenden Sie diejenigen aus, die Sie nicht benötigen |
| [Commands](Commands.md) | Befehle speichern, um sie manuell, über den Scheduler, MQTT oder die API auszuführen |
| [Profiles](Profiles.md) | Mehrere Einstellungen auf einmal ändern |
| [Alerts](Alerts.md) | Erhalte eine Benachrichtigung, wenn etwas deine Aufmerksamkeit erfordert |
| [Spot Price](Spot-Price.md) | die Heizung an den stündlichen Strompreis anpassen |
| [Scheduler](Scheduler.md) | Befehle zu einem festgelegten Zeitpunkt oder unter bestimmten Bedingungen ausführen |
| [Custom Entities](Custom-Entities.md) | Werte hinzufügen, die EMS-ESP noch nicht kennt |

## Status

Status des Gateways: EMS-Bus, Netzwerk, MQTT, Uhrzeit, Speicher und Firmware-Version. Klicken Sie auf einen Eintrag, um Details anzuzeigen. Das **Systemprotokoll** finden Sie ebenfalls hier.

![Status. The system, live.](/media/screenshot/web_status.png)

## Einstellungen

Alles, was Sie einmalig einrichten, wie z. B. das Board, das Netzwerk, MQTT, Benutzer und API-Schlüssel. Hier können Sie auch ein Backup erstellen und die Firmware aktualisieren. [Configuring](Configuring.md) erläutert die einzelnen Seiten.

![Settings. Connectivity, system and maintenance.](/media/screenshot/web_settings.png)

Unter **Einstellungen > MQTT** findest du den Broker, die Themen und die Erkennung für Home Assistant. Siehe [MQTT](MQTT.md).

![MQTT. Broker, topics, and discovery.](/media/screenshot/web_mqtt.png)

## Hilfe

Links zur Dokumentation und zur Community sowie Informationen, die Sie bei der Meldung eines Problems angeben sollten. Siehe [Getting Support](Support.md).

## Sprache

Die WebUI ist in vierzehn Sprachen verfügbar: Englisch, Bulgarisch, Tschechisch, Deutsch, Französisch, Ungarisch, Italienisch, Niederländisch, Norwegisch, Polnisch, Slowakisch, Schwedisch, Türkisch und Chinesisch. Die Firmware für 4-MB-Boards ist nur auf Englisch und Deutsch verfügbar.

Klicken Sie unten im Menü auf Ihren Benutzernamen, um eine Sprache auszuwählen. Dadurch wird lediglich die Sprache des von Ihnen verwendeten Browsers geändert. Die Sprache der Entitätsnamen in MQTT und der API wird unter **Einstellungen > Anwendung** festgelegt.
