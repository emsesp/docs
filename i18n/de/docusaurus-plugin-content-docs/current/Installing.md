---
title: Installing
id: Installing
description: Getting started with EMS-ESP. What you need, how to install and do initial configuration.
---

import { StableVersion, DevVersion, FirmwareLink } from '@site/src/components/LatestReleases';

# 📦 Installation

Es gibt verschiedene Möglichkeiten, die Firmware auf Ihrem ESP32-Gerät zu installieren und zu aktualisieren:

- Wenn EMS-ESP bereits ausgeführt wird, rufen Sie in der Web-Benutzeroberfläche die Seite „Einstellungen -> Version“ auf. Dort können Sie entweder die neueste Firmware-Version herunterladen und automatisch installieren oder eine Version manuell installieren, indem Sie die .bin-Datei per Drag-and-Drop in das Upload-Feld ziehen.
- Verwendung von [EMS-ESP Flash Tool](https://github.com/emsesp/EMS-ESP-Flasher/releases). Hierbei handelt es sich um eine native Anwendung für Windows, macOS und Linux. Ihr ESP32-Gerät muss über den USB- oder seriellen Anschluss physisch mit Ihrem Computer verbunden sein. Diese Methode ist nützlich, wenn Sie eine Neuinstallation durchführen und alle Konfigurationseinstellungen zurücksetzen möchten.
- Verwendung von [EMS-ESP Web Installer](https://install.emsesp.org/), einem Online-Installationsprogramm, für das das EMS-ESP-Gerät über den USB/Serial-Anschluss angeschlossen sein muss.
- Mit dem Befehlszeilentool [EMS-ESP Flasher CLI](https://github.com/emsesp/EMS-ESP-Flasher-CLI/blob/main/README.md) für Windows, macOS und Linux. Dieses Tool ist selbsterklärend und stellt die flexibelste Methode dar, um beliebige Versionen der stabilen oder Entwicklungs-Firmware-Releases herunterzuladen.
- Flashen Sie die Firmware manuell (siehe Anleitung unten).
- Erfahrene Entwickler können die Firmware aus dem Quellcode kompilieren und direkt hochladen, indem sie die Anleitung unter [Building](Building.md) befolgen.

## Auswahl der richtigen Firmware-Version

Die aktuellste stabile Version der Firmware ist <StableVersion /> und die aktuellste Entwicklungsversion ist <DevVersion />.

Es gibt vorgefertigte Firmware-Binärdateien für die Chipsätze ESP32 und ESP32-S3. Je nach zugewiesener Flash-Größe (4 MB, 16 MB) und je nachdem, ob das Board über zusätzlichen PSRAM verfügt, gibt es verschiedene Varianten davon. Für andere Chipsätze, wie beispielsweise den ESP32-C3, kann die Firmware manuell aus dem Quellcode mit PlatformIO erstellt werden.

Sie können wählen, ob Sie die aktuelle _Stable_-Version oder die neueste _Development_-Version verwenden möchten. Die Stable-Versionen werden in der Regel alle paar Monate aktualisiert oder mit Patches versehen, wenn ein kritischer Fehler entdeckt wird. Die „Development“-Versionen (mit dem Wort `dev` im Dateinamen) werden häufiger aktualisiert, können jedoch Fehler enthalten. Diese Version wird für fortgeschrittene Benutzer empfohlen, die neue Funktionen testen möchten. Sie können jederzeit über die EMS-ESP-Weboberfläche von „Stable“ zu „Development“ wechseln.

## Upgrade von Versionen vor v3.7

Es wird stets empfohlen, ein Upgrade auf die neueste Firmware-Version durchzuführen. Wenn Sie ein Upgrade von einer Version vor v3.7 (v3.6.4 oder v3.6.5) durchführen, erstellen Sie vor dem Upgrade zunächst eine Sicherungskopie Ihrer Konfigurationseinstellungen, für den Fall, dass der Flash-Vorgang fehlschlägt. Dies kann über die EMS-ESP-Weboberfläche erfolgen. Sollten bei der Anwendung einer der oben beschriebenen Flash-Methoden Probleme auftreten, führen Sie einen „Flash-Löschvorgang“ des EMS-ESP durch und beginnen Sie mit einer Neuinstallation von vorne; laden Sie anschließend Ihre gespeicherten Einstellungen hoch. Wenn Sie ein Upgrade von Version 3.7 oder höher durchführen, können Sie das Upgrade sicher durchführen, ohne Ihre Konfigurationseinstellungen sichern zu müssen.

## Wie die Firmware-Binärdateien benannt werden

Das verwendete Dateinamenformat für die Firmware lautet:

`EMS-ESP-<version>-<chipset>-<flashsize>[+].bin`

wobei `<chipset>` für `ESP32` oder `ESP32S3` steht und `<flashsize>` entweder `4MB` oder `16MB` bedeutet. Die Bezeichnung `+` gibt an, dass die Firmware so ausgelegt ist, dass sie gegebenenfalls vorhandenes zusätzliches RAM (sogenanntes PSRAM) nutzt.

Ermitteln Sie den richtigen Typ Ihres ESP32-Geräts und laden Sie anhand der folgenden Tabelle die aktuellste stabile Version der Firmware herunter. Wenn Sie sich nicht sicher sind, welche Firmware Sie verwenden sollen, wenden Sie sich bitte an uns.

| `chipset` | `flashsize` | `PSRAM` | `Firmware file` |
| --------- | ----------- | ------- | ---------------------------------------- |
| ESP32     | 16 MB | 8 MB     | <FirmwareLink variant="ESP32-16MB+" />   |
| ESP32-S3  | 16 MB | 8 MB     | <FirmwareLink variant="ESP32S3-16MB+" /> |
| ESP32     | 4 MB | | <FirmwareLink variant="ESP32-4MB" />     |
| ESP32     | 16 MB | | <FirmwareLink variant="ESP32-16MB" />    |

Wenn Sie eine [BBQKees Electronics Gateway](https://bbqkees-electronics.nl)-Karte verwenden, befolgen Sie diese Anleitung, um sicherzustellen, dass Sie die richtige Firmware auswählen:

| `Model` | `Release Year`   | `Has PSRAM?` | `Firmware file` |
| --------------------- | ---------------- | ------------ | ---------------------------------------- |
| Gateway E32 V2 | >01-2024 | Ja | <FirmwareLink variant="ESP32-16MB+" />   |
| Gateway S3(-LR) | >09-2023 | Ja | <FirmwareLink variant="ESP32S3-16MB+" /> |
| Gateway E32 V1.5 | >12-21 &lt;06-23 | Nein | <FirmwareLink variant="ESP32-4MB" />     |
| Gateway E32 V1.0/V1.4 | >21.04. &lt;21.12. | Nein | <FirmwareLink variant="ESP32-4MB" />     |
| Gateway S32 V2 | >22.02. &lt;23.01. | Nein | <FirmwareLink variant="ESP32-16MB" />    |
| Gateway S32 V1 | >21.02. &lt;22.02. | Nein | <FirmwareLink variant="ESP32-4MB" />     |

### Einschränkungen bei 4-MB-Platinen

Die 4-MB-Firmware bietet weniger Speicherplatz, daher wurden einige Funktionen weggelassen oder eingeschränkt:

- **Übersetzungen**: nur Englisch und Deutsch
- **Energiepreis**: nicht verfügbar
- **E-Mail**: kein `sendmail`-Befehl und keine Benachrichtigungs-E-Mails
- **Modbus-TCP-Server**: nicht verfügbar
- **Energieverlauf**: auf 32 Tage und 24 Monate reduziert (ca. 6 KB statt 53 KB), ohne Außentemperaturverlauf
- **Wiederherstellungs-App**: nicht verfügbar, da kein Platz für die `boot`-Partition vorhanden ist

Für jede Version sind außerdem MD5-Prüfsummen verfügbar. Sie haben denselben Dateinamen wie die Image-Datei, enden jedoch mit `.md5`.
Sie sind unter [GitHub-Release-Page](https://github.com/emsesp/EMS-ESP32/releases) zu finden.
Optional können Sie sie mithilfe des EMS-ESP-Web-Installers **vor** der Bin-Image-Datei hochladen, damit sie vor der Installation ausgewertet werden.

## Manuelles Flashen der Firmware

Wenn Sie eine benutzerdefinierte Firmware verwenden oder die Firmware manuell flashen möchten, können Sie die folgende Anleitung verwenden:

1. Ermitteln Sie das von Ihnen verwendete ESP32-Board-Profil:
   - `s_4M`: ESP mit 4 MB Flash – z. B. ältere S32- und E32-Modelle von BBQKees
   - `s_16M`: ESP mit 16 MB Flash – z. B. die späteren S32-V2-Modelle von BBQKees
   - `s_16M_P`: ESP mit 16 MB Flash und PSRAM – z. B. die Modelle BBQKees E32V2
   - `s3_16M_P`: ESP32-S3 mit 16 MB Flash-Speicher und PSRAM – z. B. die S3-Modelle von BBQKees
   - Für alle anderen Boards wird empfohlen, PlatformIO direkt zu verwenden, um die Firmware aus dem Quellcode zu erstellen und hochzuladen.
2. Laden Sie die Firmware-Binärdatei über die oben angegebenen Links herunter oder nutzen Sie die GitHub-Seite „Releases“ ([dev releases](https://github.com/emsesp/EMS-ESP32/releases) oder [stable releases](https://github.com/emsesp/EMS-ESP32/releases)).
3. Laden Sie diese drei Binärdateien herunter, die zu Ihrem Board-Profil gehören:
   - `s_4M`
     - [bootloader.bin](/bin/s_4M/bootloader.bin)
     - [partitions.bin](/bin/s_4M/partitions.bin)
     - [boot_app0.bin](/bin/boot_app0.bin)
   - `s_16M`
     - [bootloader.bin](/bin/s_16M/bootloader.bin)
     - [partitions.bin](/bin/s_16M/partitions.bin)
     - [boot_app0.bin](/bin/boot_app0.bin)
   - `s_16M_P`
     - [bootloader.bin](/bin/s_16M_P/bootloader.bin)
     - [partitions.bin](/bin/s_16M_P/partitions.bin)
     - [boot_app0.bin](/bin/boot_app0.bin)
   - `s3_16M_P`
     - [bootloader.bin](/bin/s3_16M_P/bootloader.bin)
     - [partitions.bin](/bin/s3_16M_P/partitions.bin)
     - [boot_app0.bin](/bin/boot_app0.bin)
4. Installieren Sie [esptool](https://docs.espressif.com/projects/esptool/en/latest/esp32/). Sie können betriebssystemspezifische Binärdateien von [here](https://github.com/espressif/esptool/releases) herunterladen oder Python wie bei `pip install esptool` verwenden.
5. Schließen Sie die ESP32/Gateway-Platine über den USB-Anschluss an Ihren Computer an.
6. Öffnen Sie ein Terminal und wechseln Sie in das Verzeichnis, in das die .bin-Dateien heruntergeladen wurden.
7. Führen Sie je nach Board-Typ den folgenden Befehl aus, um die Firmware zu flashen:

#### s_4M (ESP mit 4 MB Flash) – z. B. die älteren S32- und E32-Modelle von BBQKees

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 <FIRMWARE BIN FILE>`

#### s_16M (ESP mit 16 MB Flash) – z. B. spätere S32-V2-Modelle von BBQKees

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 <FIRMWARE BIN FILE>`

#### s_16M_P (ESP mit 16 MB Flash und PSRAM) – z. B. die Modelle BBQKees E32V2

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 <FIRMWARE BIN FILE>`

#### s3_16M_P (ESP32-S3 mit 16 MB Flash und PSRAM) – z. B. die S3-Modelle von BBQKees

`esptool --chip esp32s3 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x0000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000  <FIRMWARE BIN FILE>`

## Brauchst du Hilfe?

- Sollten während der Installation Probleme auftreten, lesen Sie bitte den [Troubleshooting](Troubleshooting.md).
- Wenn Sie eine EMS-Gateway-Platine von BBQKees Electronics verwenden und Fragen zur Konnektivität haben, lesen Sie bitte den Abschnitt [EMS Gateway Wiki](https://bbqkees-electronics.nl/wiki/).
- Vielleicht ist Ihr Problem bereits unter [FAQ](FAQ.md) aufgeführt.
- Nehmen Sie über unseren [Discord](https://discord.gg/GP9DPSgeJq)-Kanal Kontakt zur EMS-ESP-Community auf. Hier können Sie allgemeine Fragen stellen und sich mit anderen Nutzern austauschen. Hier haben Sie bessere Chancen, schnelle Antworten zu erhalten.
- Durchsuchen Sie die bestehenden offenen und geschlossenen [GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)- und [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions)-Einträge, da Ihr Problem möglicherweise bereits behoben wurde – vielleicht in einer späteren Version.
- Erstellen Sie einen [Problem Report/Change Request](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) im EMS-ESP-Projekt. Achten Sie darauf, die erforderlichen Support-Informationen anzugeben, damit das Problem so schnell wie möglich behoben werden kann.
- Weitere Informationen finden Sie auf der Seite [Getting Support](Support.md).
