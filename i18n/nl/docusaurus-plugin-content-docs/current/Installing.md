---
title: Installing
id: Installing
description: Getting started with EMS-ESP. What you need, how to install and do initial configuration.
---

import { StableVersion, DevVersion, FirmwareLink } from '@site/src/components/LatestReleases';

# Installeren

## EMS-ESP bijwerken

Als EMS-ESP al actief is, open dan **Instellingen > EMS-ESP-firmware** (**Instellingen > Versie** vóór 3.10.0) in de WebUI. Installeer vanaf daar de nieuwste versie, of sleep een `.bin`-bestand naar het uploadvak. Uw instellingen blijven behouden. Lees eerst [Upgrading the firmware](Upgrading.md).

## Installeren via USB

Gebruik een van deze opties voor een nieuw bord, of wanneer de WebUI niet meer werkt. Sluit het bord aan op je computer via een USB-kabel of via de seriële poort.

| Gereedschap | Planken | Handig om te weten |
| --- | --- | --- |
| [EMS-ESP Web Installer](https://install.emsesp.org/) | 16 MB | Werkt in de browser, alleen in Chrome of Edge. Het kan de nieuwste firmware downloaden, of je kunt zelf een bestand kiezen. |
| [EMS-ESP Flash Tool](https://github.com/emsesp/EMS-ESP-Flasher/releases) | 4 MB en 16 MB | Een programma voor Windows, macOS en Linux. Schakel **Instellingen behouden** uit voor een schone installatie. Je hebt een gedownloade [firmware file](#de-juiste-firmwareversie-kiezen) nodig. |
| [EMS-ESP Flasher CLI](https://github.com/emsesp/EMS-ESP-Flasher-CLI/blob/main/README.md) | 16 MB met PSRAM | Een [command line tool](#de-flasher-cli-gebruiken) die de firmware voor je downloadt. |
| esptool | all | Zie [Manual flashing](#de-firmware-handmatig-flashen) voor aangepaste firmware. |

Ervaren ontwikkelaars kunnen ook [build the firmware](Building.md) vanuit de broncode en deze direct uploaden.

Ga na de installatie verder met de [First time setup](Configuring#eerste-installatie).

:::note[Herstel-app op kaarten van 16 MB]

De Flash Tool en de Flasher CLI plaatsen EMS-ESP in het gedeelte van het flashgeheugen dat bestemd is voor de [Recovery App](Recovery-App.md). EMS-ESP werkt normaal, maar je kunt de Recovery App nog niet installeren. Installeer EMS-ESP nogmaals via de WebUI om het naar zijn eigen gedeelte te verplaatsen, en installeer vervolgens de Recovery App.

:::

### De Flasher-CLI gebruiken

Installeer eerst [uv](https://docs.astral.sh/uv/) en daarna het hulpprogramma:

```bash
uv tool install git+https://github.com/emsesp/EMS-ESP-Flasher-CLI
```

Flash de nieuwste stabiele versie, met `esp32` voor een Gateway E32 V2 of `esp32s3` voor een Gateway S3:

```bash
ems-esp-flasher flash esp32 auto
```

Voeg `--dev` toe voor de nieuwste ontwikkelingsversie, of `--version 3.9.1` voor een specifieke versie.

## De juiste firmwareversie kiezen

De nieuwste stabiele versie van de firmware is <StableVersion /> en de nieuwste ontwikkelingsversie is <DevVersion />.

Er zijn kant-en-klare firmware-binaries beschikbaar voor de ESP32- en ESP32-S3-chipsets. Er zijn varianten hiervan, afhankelijk van de toegewezen flashgrootte (4 MB, 16 MB) en of het bord over extra PSRAM beschikt. Voor andere chipsets, zoals de ESP32-C3, kan de firmware handmatig vanuit de broncode worden gebouwd met behulp van PlatformIO.

U kunt kiezen tussen de huidige _Stable_-versie of de nieuwste _Development_-versie. De Stable-versies worden doorgaans binnen enkele maanden bijgewerkt, of er wordt een patch uitgebracht wanneer er een kritiek probleem wordt ontdekt. De Development-versies (met het woord `dev` in de bestandsnaam) worden vaker bijgewerkt, maar kunnen fouten bevatten. Dit wordt aanbevolen voor gevorderde gebruikers die nieuwe functies willen uitproberen. Je kunt op elk moment in de WebUI overschakelen van Stable naar Development. Teruggaan van 3.10.0 naar een oudere versie vereist een paar extra stappen; zie [Going back to an older version](Upgrading.md#going-back-to-an-older-version).

## Upgraden vanaf versies ouder dan v3.7

Maak een back-up van je instellingen in de WebUI voordat je een upgrade uitvoert vanaf versie 3.6.x, voor het geval dit mislukt. Als je problemen ondervindt, wis dan het flashgeheugen, voer een schone installatie uit [over USB](#installeren-via-usb) en upload je opgeslagen instellingen.

Zie [Upgrading the firmware](Upgrading.md) voor nieuwere versies. Maak daar ook een back-up, vooral voordat je een upgrade uitvoert naar 3.10.0.

## Hoe de binaire firmwarebestanden worden benoemd

Het gebruikte bestandsnaamformaat voor de firmware is:

`EMS-ESP-<version>-<chipset>-<flashsize>[+].bin`

waarbij `<chipset>` staat voor `ESP32` of `ESP32S3` en `<flashsize>` voor `4MB` of `16MB`. De `+` geeft aan dat de firmware is gebouwd om eventueel beschikbaar extra RAM (PSRAM genaamd) te gebruiken. Bijvoorbeeld `EMS-ESP-3_9_1-ESP32-16MB+.bin`.

Op de releasepagina staan ook bestanden die beginnen met `EMS-ESP-Recovery-`. Dat is de [Recovery App](Recovery-App.md), niet de EMS-ESP-firmware.

Bepaal het juiste type van uw ESP32-apparaat en download de nieuwste stabiele versie van de firmware aan de hand van de onderstaande tabel. Neem contact met ons op als u niet zeker weet welke firmware u moet gebruiken.

| `chipset` | `flashsize` | `PSRAM` | `Firmware file` |
| --------- | ----------- | ------- | ---------------------------------------- |
| ESP32     | 16 MB | 8 MB     | <FirmwareLink variant="ESP32-16MB+" />   |
| ESP32-S3  | 16 MB | 8 MB     | <FirmwareLink variant="ESP32S3-16MB+" /> |
| ESP32     | 4 MB | | <FirmwareLink variant="ESP32-4MB" />     |
| ESP32     | 16 MB | | <FirmwareLink variant="ESP32-16MB" />    |

Als u een [BBQKees Electronics Gateway](https://bbqkees-electronics.nl)-kaart gebruikt, volg dan deze handleiding om ervoor te zorgen dat u de juiste firmware selecteert:

| `Model` | `Release Year`   | `Has PSRAM?` | `Firmware file` |
| --------------------- | ---------------- | ------------ | ---------------------------------------- |
| Gateway E32 V2 | >01-2024 | Ja | <FirmwareLink variant="ESP32-16MB+" />   |
| Gateway S3(-LR) | >09-2023 | Ja | <FirmwareLink variant="ESP32S3-16MB+" /> |
| Gateway E32 V1.5 | >12-21 &lt;06-23 | Nee | <FirmwareLink variant="ESP32-4MB" />     |
| Gateway E32 V1.0/V1.4 | >04-21 &lt;12-21 | Nee | <FirmwareLink variant="ESP32-4MB" />     |
| Gateway S32 V2 | >22-02 &lt;23-01 | Nee | <FirmwareLink variant="ESP32-16MB" />    |
| Gateway S32 V1 | >21-02 &lt;22-02 | Nee | <FirmwareLink variant="ESP32-4MB" />     |

### Beperkingen bij 4 MB-kaarten \{#limitations-on-4mb-boards\}

De firmware van 4 MB biedt minder ruimte, waardoor sommige functies zijn weggelaten of beperkt:

- **Vertalingen**: alleen Engels en Duits
- **Energieprijs**: niet beschikbaar
- **E-mail**: geen `sendmail`-opdracht en geen waarschuwingsmails
- **Modbus TCP-server**: niet beschikbaar
- **Energiegegevens**: teruggebracht tot 32 dagen en 24 maanden (ongeveer 6 KB in plaats van 53 KB), zonder buitentemperatuurgeschiedenis
- **Recovery-app**: niet beschikbaar, omdat er geen ruimte is voor de `boot`-partitie

### Beperkingen bij printplaten zonder PSRAM

E-mail en de Modbus TCP-server hebben PSRAM nodig, dus ook op kaarten met 16 MB kunnen ze zonder PSRAM niet worden gebruikt.

## De download controleren

Elk firmwarebestand bevat een klein `.md5`-bestand met dezelfde naam op de [release page](https://github.com/emsesp/EMS-ESP32/releases). Hiermee kun je controleren of het gedownloade bestand niet beschadigd is. Plaats eerst het `.md5`-bestand in het uploadvak in de WebUI en vervolgens het `.bin`-bestand. EMS-ESP installeert de firmware alleen als deze bestanden met elkaar overeenkomen.

Op basis van 3.10.0 controleert EMS-ESP ook of de firmware een officiële versie is; zie [Official and custom builds](Upgrading.md#official-and-custom-builds).

## De firmware handmatig flashen

Als je aangepaste firmware gebruikt of de firmware handmatig wilt flashen, kun je de volgende handleiding volgen:

1. Bepaal welk ESP32-bordprofiel je gebruikt:
   - `s_4M`: ESP met 4 MB flashgeheugen – bijv. de oudere S32- en E32-modellen van BBQKees
   - `s_16M`: ESP met 16 MB flashgeheugen – bijv. de latere S32 V2-modellen van BBQKees
   - `s_16M_P`: ESP met 16 MB flashgeheugen en PSRAM – bijv. de BBQKees E32V2-modellen
   - `s3_16M_P`: ESP32-S3 met 16 MB flashgeheugen en PSRAM – bijv. de S3-modellen van BBQKees
   - Voor alle andere boards wordt aanbevolen om PlatformIO rechtstreeks te gebruiken om de firmware vanuit de broncode te compileren en te uploaden.
2. Download het binaire firmwarebestand via de bovenstaande links of ga naar de GitHub-pagina met releases ([development release](https://github.com/emsesp/EMS-ESP32/releases/tag/latest) of [stable releases](https://github.com/emsesp/EMS-ESP32/releases)).
3. Download deze 3 binaire bestanden die bij je bordprofiel horen:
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
4. Installeer [esptool](https://docs.espressif.com/projects/esptool/en/latest/esp32/). Je kunt besturingssysteemspecifieke binaire bestanden downloaden via [here](https://github.com/espressif/esptool/releases) of Python gebruiken, zoals bij `pip install esptool`.
5. Sluit het ESP32/Gateway-bord via de USB-poort aan op je computer.
6. Open een terminal en ga naar de map waarin de .bin-bestanden zijn gedownload.
7. Voor een schone installatie moet je eerst het flashgeheugen wissen. Hierdoor worden alle instellingen verwijderd:

   ```bash
   esptool --port PORT erase-flash
   ```

8. Voer hieronder de opdracht voor je bord uit. Vervang `PORT` door de seriële poort van het bord, bijvoorbeeld `COM3` of `/dev/ttyUSB0`, en `FIRMWARE.bin` door de naam van het firmwarebestand.

:::note

Deze bootloader-bestanden zijn ouder dan EMS-ESP 3.9.1, de eerste versie met [firmware rollback](Upgrading.md#firmware-rollback). Met deze bestanden werkt EMS-ESP normaal, maar wordt een mislukte update niet teruggedraaid.

:::

### s_4M (ESP met 4 MB flash) – bijv. de oudere S32- en E32-modellen van BBQKees

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 FIRMWARE.bin
```

### s_16M (ESP met 16 MB flash) – bijv. de latere S32 V2-modellen van BBQKees

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

### s_16M_P (ESP met 16 MB flashgeheugen en PSRAM) – bijv. de BBQKees E32V2-modellen

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

### s3_16M_P (ESP32-S3 met 16 MB flashgeheugen en PSRAM) – bijv. de S3-modellen van BBQKees

```bash
esptool --chip esp32s3 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x0000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

## Hulp nodig?

- Mocht u tijdens de installatie problemen ondervinden, raadpleeg dan de [Troubleshooting](Troubleshooting.md).
- Als je een EMS-gatewaykaart van BBQKees Electronics gebruikt en vragen hebt over de verbinding, raadpleeg dan de [EMS Gateway Wiki](https://bbqkees-electronics.nl/wiki/).
- Misschien staat jouw probleem al vermeld in de [FAQ](FAQ.md).
- Neem contact op met de EMS-ESP-community via ons [Discord](https://discord.gg/GP9DPSgeJq)-kanaal. Dit is een goede plek om algemene vragen te stellen en met andere gebruikers te praten. Hier heb je meer kans op snelle reacties.
- Zoek in bestaande openstaande en afgesloten [GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)- en [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions)-tickets, want mogelijk is uw probleem al opgelost, wellicht in een latere versie.
- Maak een [Problem Report/Change Request](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) aan in het EMS-ESP-project. Zorg ervoor dat je de [required information](Support.md#what-to-include) toevoegt, zodat het probleem zo snel mogelijk kan worden opgelost.
- Ga naar de [Getting Support](Support.md)-pagina voor meer informatie.
