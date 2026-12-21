---
title: Installing
id: Installing
description: Getting started with EMS-ESP. What you need, how to install and do initial configuration.
---

import { StableVersion, DevVersion, FirmwareLink } from '@site/src/components/LatestReleases';

# 📦 Installeren

Er zijn verschillende manieren om de firmware op je ESP32-apparaat te installeren en bij te werken:

- Als EMS-ESP al actief is, ga dan naar de pagina Instellingen->Versie in de WebUI. Daar kun je kiezen om de nieuwste firmwareversie te downloaden en automatisch te installeren, of om handmatig een versie te installeren door het .bin-bestand via slepen en neerzetten in het uploadvak te plaatsen.
- Met behulp van [EMS-ESP Flash Tool](https://github.com/emsesp/EMS-ESP-Flasher/releases). Dit is een native applicatie voor Windows, macOS en Linux. Je ESP32-apparaat moet fysiek via de USB- of seriële poort op je computer zijn aangesloten. Deze methode is handig als je een schone installatie wilt uitvoeren en alle configuratie-instellingen wilt resetten.
- Met behulp van de [EMS-ESP Web Installer](https://install.emsesp.org/), een online installatieprogramma waarvoor het EMS-ESP-apparaat via de USB/Serial-poort moet zijn aangesloten.
- Met behulp van [EMS-ESP Flasher CLI](https://github.com/emsesp/EMS-ESP-Flasher-CLI/blob/main/README.md), een opdrachtregelprogramma voor Windows, macOS en Linux. Dit programma spreekt voor zich en is de meest flexibele manier om elke versie van de stabiele of ontwikkelingsversies van de firmware te downloaden.
- Installeer de firmware handmatig (zie onderstaande instructies).
- Ervaren ontwikkelaars kunnen de firmware vanuit de broncode compileren en direct uploaden door de handleiding op [Building](Building.md) te volgen.

## De juiste firmwareversie kiezen

De nieuwste stabiele versie van de firmware is <StableVersion /> en de nieuwste ontwikkelingsversie is <DevVersion />.

Er zijn kant-en-klare firmware-binaries beschikbaar voor de ESP32- en ESP32-S3-chipsets. Er zijn varianten hiervan, afhankelijk van de toegewezen flashgrootte (4 MB, 16 MB) en of het bord over extra PSRAM beschikt. Voor andere chipsets, zoals de ESP32-C3, kan de firmware handmatig vanuit de broncode worden gebouwd met behulp van PlatformIO.

Je kunt kiezen tussen de huidige _Stable_-versie of de nieuwste _Development_-versie. De Stable-versies worden doorgaans om de paar maanden bijgewerkt, of er wordt een patch uitgebracht wanneer er een kritiek probleem wordt ontdekt. De Development-versies (met het woord `dev` in de bestandsnaam) worden vaker bijgewerkt, maar kunnen fouten bevatten. Deze versie wordt aanbevolen voor gevorderde gebruikers die nieuwe functies willen uitproberen. U kunt op elk moment via de EMS-ESP-webinterface overschakelen van Stable naar Development.

## Upgraden vanaf versies ouder dan v3.7

Het wordt altijd aangeraden om te upgraden naar de nieuwste versie van de firmware. Als u een upgrade uitvoert vanaf een versie ouder dan v3.7 (v3.6.4 of v3.6.5), maak dan eerst een back-up van uw configuratie-instellingen voordat u de upgrade uitvoert, voor het geval het flash-proces mislukt. Dit kunt u doen via de EMS-ESP-webinterface. Mocht u problemen ondervinden bij het gebruik van een van de hierboven beschreven flash-methoden, voer dan een 'flash erase' uit op de EMS-ESP en begin opnieuw met een schone installatie, waarna u uw opgeslagen instellingen kunt uploaden. Als u een upgrade uitvoert vanaf v3.7 of later, kunt u veilig upgraden zonder dat u een back-up van uw configuratie-instellingen hoeft te maken.

## Hoe de binaire firmwarebestanden worden benoemd

Het gebruikte bestandsnaamformaat voor de firmware is:

`EMS-ESP-<version>-<chipset>-<flashsize>[+].bin`

waarbij `<chipset>` staat voor `ESP32` of `ESP32S3` en `<flashsize>` voor `4MB` of `16MB`. De aanduiding `+` geeft aan dat de firmware zo is ontworpen dat deze eventueel beschikbaar extra RAM (ook wel PSRAM genoemd) gebruikt.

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
| Gateway E32 V1.0/V1.4 | >21-04 &lt;21-12 | Nee | <FirmwareLink variant="ESP32-4MB" />     |
| Gateway S32 V2 | >22-02 &lt;23-01 | Nee | <FirmwareLink variant="ESP32-16MB" />    |
| Gateway S32 V1 | >21-02 &lt;22-02 | Nee | <FirmwareLink variant="ESP32-4MB" />     |

### Beperkingen bij 4 MB-kaarten

De firmware van 4 MB biedt minder ruimte, waardoor sommige functies zijn weggelaten of beperkt:

- **Vertalingen**: alleen Engels en Duits
- **Energieprijs**: niet beschikbaar
- **E-mail**: geen `sendmail`-opdracht en geen waarschuwingsmails
- **Modbus TCP-server**: niet beschikbaar
- **Energiegegevens**: teruggebracht tot 32 dagen en 24 maanden (ongeveer 6 KB in plaats van 53 KB), zonder buitentemperatuurgeschiedenis
- **Recovery-app**: niet beschikbaar, omdat er geen ruimte is voor de `boot`-partitie

Voor elke release zijn ook MD5-controlesommen beschikbaar. Deze hebben dezelfde bestandsnaam als het image-bestand, maar eindigen op `.md5`.
Ze zijn te vinden op [GitHub-Release-Page](https://github.com/emsesp/EMS-ESP32/releases).
U kunt ze desgewenst **vóór** het bin-beeldbestand uploaden met behulp van de EMS-ESP-web-installer, zodat ze vóór de installatie worden gecontroleerd.

## De firmware handmatig flashen

Als je aangepaste firmware gebruikt of de firmware handmatig wilt flashen, kun je de volgende handleiding volgen:

1. Bepaal welk ESP32-bordprofiel je gebruikt:
   - `s_4M`: ESP met 4 MB flashgeheugen – bijv. de oudere S32- en E32-modellen van BBQKees
   - `s_16M`: ESP met 16 MB flashgeheugen – bijv. de latere S32 V2-modellen van BBQKees
   - `s_16M_P`: ESP met 16 MB flashgeheugen en PSRAM – bijv. de BBQKees E32V2-modellen
   - `s3_16M_P`: ESP32-S3 met 16 MB flashgeheugen en PSRAM – bijv. de S3-modellen van BBQKees
   - Voor alle andere boards wordt aanbevolen om PlatformIO rechtstreeks te gebruiken om de firmware vanuit de broncode te compileren en te uploaden.
2. Download het binaire firmwarebestand via de bovenstaande links of ga naar de GitHub-pagina met releases ([dev releases](https://github.com/emsesp/EMS-ESP32/releases) of [stable releases](https://github.com/emsesp/EMS-ESP32/releases)).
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
7. Voer de volgende opdracht uit om de firmware te flashen, afhankelijk van het type van je printplaat:

#### s_4M (ESP met 4 MB flash) – bijv. de oudere S32- en E32-modellen van BBQKees

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 <FIRMWARE BIN FILE>`

#### s_16M (ESP met 16 MB flash) – bijv. latere S32 V2-modellen van BBQKees

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 <FIRMWARE BIN FILE>`

#### s_16M_P (ESP met 16 MB flashgeheugen en PSRAM) – bijv. de BBQKees E32V2-modellen

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 <FIRMWARE BIN FILE>`

#### s3_16M_P (ESP32-S3 met 16 MB flashgeheugen en PSRAM) – bijv. de S3-modellen van BBQKees

`esptool --chip esp32s3 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x0000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000  <FIRMWARE BIN FILE>`

## Hulp nodig?

- Mocht u tijdens de installatie problemen ondervinden, raadpleeg dan de [Troubleshooting](Troubleshooting.md).
- Als je een EMS-gatewaykaart van BBQKees Electronics gebruikt en vragen hebt over de verbinding, raadpleeg dan de [EMS Gateway Wiki](https://bbqkees-electronics.nl/wiki/).
- Misschien staat jouw probleem al vermeld in de [FAQ](FAQ.md).
- Neem contact op met de EMS-ESP-community via ons [Discord](https://discord.gg/GP9DPSgeJq)-kanaal. Dit is een goede plek om algemene vragen te stellen en met andere gebruikers te praten. Hier heb je meer kans op snelle reacties.
- Zoek in bestaande openstaande en afgesloten [GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)- en [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions)-tickets, want mogelijk is uw probleem al opgelost, wellicht in een latere versie.
- Maak een [Problem Report/Change Request](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) aan in het EMS-ESP-project. Zorg ervoor dat je de vereiste ondersteuningsinformatie vermeldt, zodat het probleem zo snel mogelijk kan worden opgelost.
- Ga naar de [Getting Support](Support.md)-pagina voor meer informatie.
