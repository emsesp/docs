---
title: Installing
id: Installing
description: Getting started with EMS-ESP. What you need, how to install and do initial configuration.
---

import { StableVersion, DevVersion, FirmwareLink } from '@site/src/components/LatestReleases';

# Installation

## Aktualisierung von EMS-ESP

Falls EMS-ESP bereits läuft, öffnen Sie in der WebUI **Einstellungen > EMS-ESP-Firmware** (**Einstellungen > Version** vor 3.10.0). Installieren Sie von dort aus die neueste Version oder ziehen Sie eine `.bin`-Datei in das Upload-Feld. Ihre Einstellungen bleiben erhalten. Lesen Sie zuerst [Upgrading the firmware](Upgrading.md).

## Installation über USB

Verwenden Sie eine dieser Optionen für ein neues Board oder wenn die Web-Benutzeroberfläche nicht mehr funktioniert. Schließen Sie das Board über ein USB-Kabel oder über den seriellen Anschluss an Ihren Computer an.

| Tool | Foren | Wissenswertes |
| --- | --- | --- |
| [EMS-ESP Web Installer](https://install.emsesp.org/) | 16 MB | Läuft im Browser, allerdings nur in Chrome oder Edge. Es kann die neueste Firmware herunterladen, oder Sie können eine eigene Datei auswählen. |
| [EMS-ESP Flash Tool](https://github.com/emsesp/EMS-ESP-Flasher/releases) | 4 MB und 16 MB | Eine Anwendung für Windows, macOS und Linux. Deaktivieren Sie **Einstellungen beibehalten**, um eine saubere Installation durchzuführen. Erfordert den Download von [firmware file](#auswahl-der-richtigen-firmware-version). |
| [EMS-ESP Flasher CLI](https://github.com/emsesp/EMS-ESP-Flasher-CLI/blob/main/README.md) | 16 MB mit PSRAM | Ein [command line tool](#verwendung-der-flasher-befehlszeile), der die Firmware für Sie herunterlädt. |
| esptool | all | Informationen zur benutzerdefinierten Firmware finden Sie unter [Manual flashing](#manuelles-flashen-der-firmware). |

Erfahrene Entwickler können den Quellcode auch [build the firmware](Building.md) und direkt hochladen.

Fahren Sie nach der Installation mit dem [First time setup](Configuring#ersteinrichtung) fort.

:::note[Wiederherstellungs-App auf 16-MB-Boards]

Das Flash-Tool und die Flasher-CLI speichern EMS-ESP in dem Bereich des Flash-Speichers, der für [Recovery App](Recovery-App.md) vorgesehen ist. EMS-ESP läuft zwar normal, aber Sie können die Recovery-App noch nicht installieren. Installieren Sie EMS-ESP noch einmal über die WebUI, um es in seinen eigenen Bereich zu verschieben, und installieren Sie anschließend die Recovery-App.

:::

### Verwendung der Flasher-Befehlszeile

Installieren Sie zuerst [uv](https://docs.astral.sh/uv/) und anschließend das Tool:

```bash
uv tool install git+https://github.com/emsesp/EMS-ESP-Flasher-CLI
```

Flashen Sie die neueste stabile Version mit `esp32` für ein Gateway E32 V2 oder `esp32s3` für ein Gateway S3:

```bash
ems-esp-flasher flash esp32 auto
```

Fügen Sie `--dev` für die aktuellste Entwicklungsversion oder `--version 3.9.1` für eine bestimmte Version hinzu.

## Auswahl der richtigen Firmware-Version

Die aktuellste stabile Version der Firmware ist <StableVersion /> und die aktuellste Entwicklungsversion ist <DevVersion />.

Es gibt vorgefertigte Firmware-Binärdateien für die Chipsätze ESP32 und ESP32-S3. Je nach zugewiesener Flash-Größe (4 MB, 16 MB) und je nachdem, ob das Board über zusätzlichen PSRAM verfügt, gibt es verschiedene Varianten davon. Für andere Chipsätze, wie beispielsweise den ESP32-C3, kann die Firmware manuell aus dem Quellcode mit PlatformIO erstellt werden.

Sie können wählen, ob Sie die aktuelle _Stable_-Version oder die neueste _Development_-Version verwenden möchten. Die Stable-Versionen werden in der Regel alle paar Monate aktualisiert oder gepatcht, wenn ein kritischer Fehler entdeckt wird. Die Development-Versionen (mit dem Wort `dev` im Dateinamen) werden häufiger aktualisiert, können jedoch Fehler enthalten. Dies wird fortgeschrittenen Benutzern empfohlen, die neue Funktionen ausprobieren möchten. Sie können jederzeit in der WebUI von „Stable“ zu „Development“ wechseln. Der Rückgang von 3.10.0 zu einer älteren Version erfordert einige zusätzliche Schritte, siehe [Going back to an older version](Upgrading.md#going-back-to-an-older-version).

## Upgrade von Versionen vor v3.7

Erstellen Sie vor dem Upgrade von Version 3.6.x eine Sicherungskopie Ihrer Einstellungen in der WebUI, für den Fall, dass das Upgrade fehlschlägt. Sollten Probleme auftreten, löschen Sie den Flash-Speicher, führen Sie eine Neuinstallation [over USB](#installation-über-usb) durch und laden Sie Ihre gespeicherten Einstellungen hoch.

Informationen zu neueren Versionen finden Sie unter [Upgrading the firmware](Upgrading.md). Erstellen Sie auch dort eine Sicherungskopie, insbesondere vor dem Upgrade auf 3.10.0.

## Wie die Firmware-Binärdateien benannt werden

Das verwendete Dateinamenformat für die Firmware lautet:

`EMS-ESP-<version>-<chipset>-<flashsize>[+].bin`

wobei `<chipset>` für `ESP32` oder `ESP32S3` steht und `<flashsize>` entweder `4MB` oder `16MB` bedeutet. Das `+` gibt an, dass die Firmware so ausgelegt ist, dass sie gegebenenfalls zusätzliches RAM (sogenanntes PSRAM) nutzt, sofern verfügbar. Zum Beispiel `EMS-ESP-3_9_1-ESP32-16MB+.bin`.

Auf der Release-Seite befinden sich auch Dateien, die mit `EMS-ESP-Recovery-` beginnen. Dabei handelt es sich um [Recovery App](Recovery-App.md), nicht um die EMS-ESP-Firmware.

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

### Einschränkungen bei 4-MB-Platinen \{#limitations-on-4mb-boards\}

Die 4-MB-Firmware bietet weniger Speicherplatz, daher wurden einige Funktionen weggelassen oder eingeschränkt:

- **Übersetzungen**: nur Englisch und Deutsch
- **Energiepreis**: nicht verfügbar
- **E-Mail**: kein `sendmail`-Befehl und keine Benachrichtigungs-E-Mails
- **Modbus-TCP-Server**: nicht verfügbar
- **Energieverlauf**: auf 32 Tage und 24 Monate reduziert (ca. 6 KB statt 53 KB), ohne Außentemperaturverlauf
- **Wiederherstellungs-App**: nicht verfügbar, da kein Platz für die `boot`-Partition vorhanden ist

### Einschränkungen bei Platinen ohne PSRAM

E-Mail und der Modbus-TCP-Server benötigen PSRAM, daher können sie auch auf Platinen mit 16 MB ohne PSRAM nicht genutzt werden.

## Den Download überprüfen

Jede Firmware-Datei enthält eine kleine `.md5`-Datei mit demselben Namen auf dem [release page](https://github.com/emsesp/EMS-ESP32/releases). Damit können Sie überprüfen, ob der Download unbeschädigt ist. Ziehen Sie zunächst die `.md5`-Datei in das Upload-Feld der WebUI und anschließend die `.bin`-Datei. EMS-ESP installiert die Firmware nur, wenn beide Dateien übereinstimmen.

Anhand von 3.10.0 überprüft EMS-ESP außerdem, ob es sich bei der Firmware um eine offizielle Version handelt (siehe [Official and custom builds](Upgrading.md#official-and-custom-builds)).

## Manuelles Flashen der Firmware

Wenn Sie eine benutzerdefinierte Firmware verwenden oder die Firmware manuell flashen möchten, können Sie die folgende Anleitung befolgen:

1. Ermitteln Sie das von Ihnen verwendete ESP32-Board-Profil:
   - `s_4M`: ESP mit 4 MB Flash – z. B. ältere S32- und E32-Modelle von BBQKees
   - `s_16M`: ESP mit 16 MB Flash – z. B. die späteren S32-V2-Modelle von BBQKees
   - `s_16M_P`: ESP mit 16 MB Flash und PSRAM – z. B. die Modelle BBQKees E32V2
   - `s3_16M_P`: ESP32-S3 mit 16 MB Flash-Speicher und PSRAM – z. B. die S3-Modelle von BBQKees
   - Für alle anderen Boards wird empfohlen, PlatformIO direkt zu verwenden, um die Firmware aus dem Quellcode zu erstellen und hochzuladen.
2. Laden Sie die Firmware-Binärdatei über die oben angegebenen Links herunter oder nutzen Sie die GitHub-Seite „Releases“ ([development release](https://github.com/emsesp/EMS-ESP32/releases/tag/latest) oder [stable releases](https://github.com/emsesp/EMS-ESP32/releases)).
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
7. Für eine Neuinstallation sollten Sie zunächst den Flash-Speicher löschen. Dadurch werden alle Einstellungen entfernt:

   ```bash
   esptool --port PORT erase-flash
   ```

8. Führen Sie den unten stehenden Befehl für Ihr Board aus. Ersetzen Sie `PORT` durch den seriellen Anschluss des Boards, zum Beispiel `COM3` oder `/dev/ttyUSB0`, und `FIRMWARE.bin` durch den Namen der Firmware-Datei.

:::note

Diese Bootloader-Dateien sind älter als EMS-ESP 3.9.1, die erste Version mit [firmware rollback](Upgrading.md#firmware-rollback). Mit ihnen funktioniert EMS-ESP zwar normal, ein fehlgeschlagenes Update wird jedoch nicht rückgängig gemacht.

:::

### s_4M (ESP mit 4 MB Flash) – z. B. die älteren S32- und E32-Modelle von BBQKees

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 FIRMWARE.bin
```

### s_16M (ESP mit 16 MB Flash) – z. B. die späteren S32-V2-Modelle von BBQKees

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

### s_16M_P (ESP mit 16 MB Flash und PSRAM) – z. B. die Modelle BBQKees E32V2

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

### s3_16M_P (ESP32-S3 mit 16 MB Flash und PSRAM) – z. B. die S3-Modelle von BBQKees

```bash
esptool --chip esp32s3 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x0000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

## Brauchst du Hilfe?

- Sollten während der Installation Probleme auftreten, lesen Sie bitte den [Troubleshooting](Troubleshooting.md).
- Wenn Sie eine EMS-Gateway-Platine von BBQKees Electronics verwenden und Fragen zur Konnektivität haben, lesen Sie bitte den Abschnitt [EMS Gateway Wiki](https://bbqkees-electronics.nl/wiki/).
- Vielleicht ist Ihr Problem bereits unter [FAQ](FAQ.md) aufgeführt.
- Nehmen Sie über unseren [Discord](https://discord.gg/GP9DPSgeJq)-Kanal Kontakt zur EMS-ESP-Community auf. Hier können Sie allgemeine Fragen stellen und sich mit anderen Nutzern austauschen. Hier haben Sie bessere Chancen, schnelle Antworten zu erhalten.
- Durchsuchen Sie die bestehenden offenen und geschlossenen [GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)- und [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions)-Einträge, da Ihr Problem möglicherweise bereits behoben wurde – vielleicht in einer späteren Version.
- Erstellen Sie einen [Problem Report/Change Request](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) im EMS-ESP-Projekt. Achten Sie darauf, den [required information](Support.md#what-to-include) einzufügen, damit das Problem so schnell wie möglich behoben werden kann.
- Weitere Informationen finden Sie auf der Seite [Getting Support](Support.md).
