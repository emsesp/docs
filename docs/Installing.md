---
title: Installing
id: Installing
description: Getting started with EMS-ESP. What you need, how to install and do initial configuration.
---

import { StableVersion, DevVersion, FirmwareLink } from '@site/src/components/LatestReleases';

# Installing

## Updating EMS-ESP

If EMS-ESP is already running, open **Settings > EMS-ESP Firmware** (**Settings > Version** before 3.10.0) in the WebUI. Install the latest version from there, or drop a `.bin` file into the upload box. Your settings are kept. Read [Upgrading the firmware](Upgrading.md) first.

## Installing over USB

Use one of these for a new board, or when the WebUI doesn't work anymore. Connect the board to your computer with a USB cable, or through its serial port.

| Tool | Boards | Good to know |
| --- | --- | --- |
| [EMS-ESP Web Installer](https://install.emsesp.org/) | 16MB | Runs in the browser, only in Chrome or Edge. It can download the latest firmware, or you can pick your own file. |
| [EMS-ESP Flash Tool](https://github.com/emsesp/EMS-ESP-Flasher/releases) | 4MB and 16MB | An application for Windows, macOS and Linux. Untick **Keep settings** for a clean install. Needs a downloaded [firmware file](#choosing-the-right-firmware-version). |
| [EMS-ESP Flasher CLI](https://github.com/emsesp/EMS-ESP-Flasher-CLI/blob/main/README.md) | 16MB with PSRAM | A [command line tool](#using-the-flasher-cli) that downloads the firmware for you. |
| esptool | all | For custom firmware, see [Manual flashing](#manual-flashing-the-firmware). |

Experienced developers can also [build the firmware](Building.md) from the source code and upload it directly.

After installing, continue with the [First time setup](Configuring.md#first-time-setup).

:::note[Recovery App on 16MB boards]

The Flash Tool and the Flasher CLI put EMS-ESP in the part of the flash that is meant for the [Recovery App](Recovery-App.md). EMS-ESP runs normally, but you can't install the Recovery App yet. Install EMS-ESP once more from the WebUI to move it to its own part, then install the Recovery App.

:::

### Using the Flasher CLI

Install [uv](https://docs.astral.sh/uv/) first, then the tool:

```bash
uv tool install git+https://github.com/emsesp/EMS-ESP-Flasher-CLI
```

Flash the latest stable version, with `esp32` for a Gateway E32 V2 or `esp32s3` for a Gateway S3:

```bash
ems-esp-flasher flash esp32 auto
```

Add `--dev` for the latest development version, or `--version 3.9.1` for a specific one.

## Choosing the right firmware version

The latest stable version of the firmware is <StableVersion /> and the latest development version is <DevVersion />.

There are pre-built firmware binaries for the ESP32 and ESP32-S3 chipsets. There are variations of these based on the allocated flash size (4MB, 16MB) and whether the board has additional PSRAM present. For other chipsets, such as the ESP32-C3, the firmware can be manually built from the source using PlatformIO.

You can choose either to use the current _Stable_ or latest _Development_ version. The Stable versions are typically updated within a few months, or patched when a critical issue is found. The Development versions (with the word `dev` in the filename) are updated more frequently, but may contain bugs. This is recommended for advanced users who want to test out new features. You can switch from Stable to Development at any time in the WebUI. Going back from 3.10.0 to an older version takes a few extra steps, see [Going back to an older version](Upgrading.md#going-back-to-an-older-version).

## Upgrading from versions prior to v3.7

Make a backup of your settings in the WebUI before you upgrade from v3.6.x, in case it fails. If you run into problems, erase the flash, do a fresh install [over USB](#installing-over-usb) and upload your saved settings.

For newer versions, see [Upgrading the firmware](Upgrading.md). Make a backup there too, especially before upgrading to 3.10.0.

## How the firmware binary files are named

The firmware filename format used is:

`EMS-ESP-<version>-<chipset>-<flashsize>[+].bin`

where `<chipset>` is `ESP32` or `ESP32S3` and `<flashsize>` either `4MB` or `16MB`. The `+` indicates that the firmware is built to use any additional RAM (called PSRAM) if available. For example, `EMS-ESP-3_9_1-ESP32-16MB+.bin`.

The release page also has files starting with `EMS-ESP-Recovery-`. That is the [Recovery App](Recovery-App.md), not the EMS-ESP firmware.

Determine the correct type of your ESP32 device and download the latest stable version of the firmware using the table below. If you're not sure which firmware to use contact us.

| `chipset` | `flashsize` | `PSRAM` | `Firmware file`                          |
| --------- | ----------- | ------- | ---------------------------------------- |
| ESP32     | 16MB        | 8MB     | <FirmwareLink variant="ESP32-16MB+" />   |
| ESP32-S3  | 16MB        | 8MB     | <FirmwareLink variant="ESP32S3-16MB+" /> |
| ESP32     | 4MB         |         | <FirmwareLink variant="ESP32-4MB" />     |
| ESP32     | 16MB        |         | <FirmwareLink variant="ESP32-16MB" />    |

If using a [BBQKees Electronics Gateway](https://bbqkees-electronics.nl) board, follow this guide to ensure you select the correct firmware:

| `Model`               | `Release Year`   | `Has PSRAM?` | `Firmware file`                          |
| --------------------- | ---------------- | ------------ | ---------------------------------------- |
| Gateway E32 V2        | >01-2024         | Yes          | <FirmwareLink variant="ESP32-16MB+" />   |
| Gateway S3(-LR)       | >09-2023         | Yes          | <FirmwareLink variant="ESP32S3-16MB+" /> |
| Gateway E32 V1.5      | >12-21 &lt;06-23 | No           | <FirmwareLink variant="ESP32-4MB" />     |
| Gateway E32 V1.0/V1.4 | >04-21 &lt;12-21 | No           | <FirmwareLink variant="ESP32-4MB" />     |
| Gateway S32 V2        | >02-22 &lt;01-23 | No           | <FirmwareLink variant="ESP32-16MB" />    |
| Gateway S32 V1        | >02-21 &lt;02-22 | No           | <FirmwareLink variant="ESP32-4MB" />     |

### Limitations on 4MB boards \{#limitations-on-4mb-boards\}

The 4MB firmware has less room, so some features are left out or reduced:

- **Translations**: only English and German
- **Energy price**: not available
- **Email**: no `sendmail` command and no alert emails
- **Modbus TCP server**: not available
- **Energy history**: reduced to 32 days and 24 months (about 6 KB instead of 53 KB), with no outdoor temperature history
- **Recovery App**: not available, as there is no room for the `boot` partition

### Limitations on boards without PSRAM

Email and the Modbus TCP server need PSRAM, so they can't be used on 16MB boards without it either.

## Checking the download

Every firmware file has a small `.md5` file with the same name on the [release page](https://github.com/emsesp/EMS-ESP32/releases). You can use it to check that the download isn't damaged. Drop the `.md5` file into the upload box in the WebUI first, then the `.bin` file. EMS-ESP only installs the firmware if they match.

From 3.10.0, EMS-ESP also checks whether the firmware is an official build, see [Official and custom builds](Upgrading.md#official-and-custom-builds).

## Manual flashing the firmware

If you are using a custom firmware or you want to manually flash the firmware, you can use the following guide:

1. Determine the ESP32 board profile you are using:
   - `s_4M`: ESP with 4MB flash - e.g. BBQKees older S32 and E32 models
   - `s_16M`: ESP with 16MB flash - e.g. BBQKees later S32 V2 models
   - `s_16M_P`: ESP with 16MB flash and PSRAM - e.g. BBQKees E32V2 models
   - `s3_16M_P`: ESP32-S3 with 16MB flash and PSRAM - e.g. BBQKees S3 models
   - For all other boards it's recommended to use platformio directly to build and upload the firmware from the source code.
2. Download the firmware binary file from the links above or use the GitHub Releases page ([development release](https://github.com/emsesp/EMS-ESP32/releases/tag/latest) or [stable releases](https://github.com/emsesp/EMS-ESP32/releases)).
3. Download these 3 binary files associated with your board profile:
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
4. Install [esptool](https://docs.espressif.com/projects/esptool/en/latest/esp32/). You can download OS specific binaries from [here](https://github.com/espressif/esptool/releases) or use Python like `pip install esptool`.
5. Connect the ESP32/Gateway board to your computer via the USB port.
6. Open a terminal and navigate to the directory where the .bin files are downloaded.
7. For a clean install, erase the flash first. This removes all settings:

   ```bash
   esptool --port PORT erase-flash
   ```

8. Run the command for your board below. Replace `PORT` with the serial port of the board, for example `COM3` or `/dev/ttyUSB0`, and `FIRMWARE.bin` with the name of the firmware file.

:::note

These bootloader files are older than EMS-ESP 3.9.1, the first version with [firmware rollback](Upgrading.md#firmware-rollback). With them, EMS-ESP works normally but a failed update isn't rolled back.

:::

### s_4M (ESP with 4MB flash) - e.g. BBQKees older S32 and E32 models

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 FIRMWARE.bin
```

### s_16M (ESP with 16MB flash) - e.g. BBQKees later S32 V2 models

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

### s_16M_P (ESP with 16MB flash and PSRAM) - e.g. BBQKees E32V2 models

```bash
esptool --chip esp32 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x1000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

### s3_16M_P (ESP32-S3 with 16MB flash and PSRAM) - e.g. BBQKees S3 models

```bash
esptool --chip esp32s3 --port PORT --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x0000 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 FIRMWARE.bin
```

## Help needed?

- If you run into issues during the installation process, please refer to the [Troubleshooting](Troubleshooting.md).
- If you're using a BBQKees Electronics EMS gateway board and have connectivity questions, refer to the [EMS Gateway Wiki](https://bbqkees-electronics.nl/wiki/).
- Maybe your problem is already listed in the [FAQ](FAQ.md).
- Get in touch with the EMS-ESP community via our [Discord](https://discord.gg/GP9DPSgeJq) channel. This is a good place for asking general questions and chatting with other users. You have a better chance of getting fast responses here.
- Search in existing open and closed [GitHub issues](https://github.com/emsesp/EMS-ESP32/issues) and [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions) as your issue may already be addressed, perhaps in a later version.
- Create a [Problem Report/Change Request](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) on the EMS-ESP project. Do make sure you include the [required information](Support.md#what-to-include) so the issue can be addressed as quickly as possible.
- Go to the [Getting Support](Support.md) page for further information.
