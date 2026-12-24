---
title: Installing
id: Installing
description: Getting started with EMS-ESP. What you need, how to install and do initial configuration.
---

import { StableVersion, DevVersion, FirmwareLink } from '@site/src/components/LatestReleases';

# Installing

There are a number of ways to install and update the firmware on your ESP32 device:

- If you have EMS-ESP already running, go to **Settings > EMS-ESP Firmware** (**Settings > Version** before 3.10.0) in the WebUI and you can either choose to download and automatically upgrade to the latest firmware version, or manually install a version by drag-and-dropping the .bin file into the upload box.
- Using the [EMS-ESP Flash Tool](https://github.com/emsesp/EMS-ESP-Flasher/releases). This is a native application for Windows, MacOS and Linux. Your ESP32 device needs to be physically connected to your computer via the USB or Serial port. This method is useful if you want a clean install and reset all the configuration settings.
- Using the [EMS-ESP Web Installer](https://install.emsesp.org/) which is an online installer that requires the EMS-ESP device to be connected via the USB/Serial port.
- Using the [EMS-ESP Flasher CLI](https://github.com/emsesp/EMS-ESP-Flasher-CLI/blob/main/README.md) which is a command line tool for Windows, MacOS and Linux. This tool is self explanatory and the most flexible method to download any version of the stable or development firmware releases.
- Flash the firmware manually (see instructions below).
- For experienced developers, build the firmware from the source code and upload directly by following the guide at [Building](Building.md).

## Choosing the right firmware version

The latest stable version of the firmware is <StableVersion /> and the latest development version is <DevVersion />.

There are pre-built firmware binaries for the ESP32 and ESP32-S3 chipsets. There are variations of these based on the allocated flash size (4MB, 16MB) and whether the board has additional PSRAM present. For other chipsets, such as the ESP32-C3, the firmware can be manually built from the source using PlatformIO.

You can choose either to use the current _Stable_ or latest _Development_ version. The Stable versions are typically updated within a few months, or patched when a critical issue is found. The Development versions (with the word `dev` in the filename) are updated more frequently, but may contain bugs. This is recommended for advanced users who want to test out new features. You can switch from Stable to Development at any time via the EMS-ESP Web interface.

## Upgrading from versions prior to v3.7

It is always recommended to upgrade to the latest version of the firmware. If you are upgrading from a version prior to v3.7 (v3.6.4 or v3.6.5) then make a backup of your configuration settings first before upgrading in case the flash process fails. This can be done via the EMS-ESP web interface. If you run into any issues using one of the Flashing methods described above then 'flash erase' the EMS-ESP and start over with a fresh install, and then upload your saved settings. If you are upgrading from v3.7 or later, then you can safely upgrade without needing to backup your configuration settings.

## How the firmware binary files are named

The firmware filename format used is:

`EMS-ESP-<version>-<chipset>-<flashsize>[+].bin`

where `<chipset>` is `ESP32` or `ESP32S3` and `<flashsize>` either `4MB` or `16MB`. The `+` indicates that the firmware is built to use any additional RAM (called PSRAM) if available.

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

### Limitations on 4MB boards

The 4MB firmware has less room, so some features are left out or reduced:

- **Translations**: only English and German
- **Energy price**: not available
- **Email**: no `sendmail` command and no alert emails
- **Modbus TCP server**: not available
- **Energy history**: reduced to 32 days and 24 months (about 6 KB instead of 53 KB), with no outdoor temperature history
- **Recovery App**: not available, as there is no room for the `boot` partition

MD5-Checksums are also available for every release. They have the same filename as the image-file, but end with `.md5`.
They can be found at the [GitHub-Release-Page](https://github.com/emsesp/EMS-ESP32/releases).
You can optionally upload them **before** the bin-image-file using the EMS-ESP-web-installer so they will be evaluated before the installation.

## Manual flashing the firmware

If you are using a custom firmware or you want to manually flash the firmware, you can use the following guide:

1. Determine the ESP32 board profile you are using:
   - `s_4M`: ESP with 4MB flash - e.g. BBQKees older S32 and E32 models
   - `s_16M`: ESP with 16MB flash - e.g. BBQKees later S32 V2 models
   - `s_16M_P`: ESP with 16MB flash and PSRAM - e.g. BBQKees E32V2 models
   - `s3_16M_P`: ESP32-S3 with 16MB flash and PSRAM - e.g. BBQKees S3 models
   - For all other boards it's recommended to use platformio directly to build and upload the firmware from the source code.
2. Download the firmware binary file from the links above or use the GitHub Releases page ([dev releases](https://github.com/emsesp/EMS-ESP32/releases) or [stable releases](https://github.com/emsesp/EMS-ESP32/releases)).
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
7. Run the following command to flash the firmware depending on your board type:

#### s_4M (ESP with 4MB flash) - e.g. BBQKees older S32 and E32 models

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x10000 <FIRMWARE BIN FILE>`

#### s_16M (ESP with 16MB flash) - e.g. BBQKees later S32 V2 models

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 40m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 <FIRMWARE BIN FILE>`

#### s_16M_P (ESP with 16MB flash and PSRAM) - e.g. BBQKees E32V2 models

`esptool --chip esp32 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x1000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000 <FIRMWARE BIN FILE>`

#### s3_16M_P (ESP32-S3 with 16MB flash and PSRAM) - e.g. BBQKees S3 models

`esptool --chip esp32s3 --port <COM PORT> --baud 460800 --before default-reset --after hard-reset write-flash -z --flash-mode dio --flash-freq 80m --flash-size detect 0x0000
 bootloader.bin 0x8000 partitions.bin 0xe000 boot_app0.bin 0x490000  <FIRMWARE BIN FILE>`

## Help needed?

- If you run into issues during the installation process, please refer to the [Troubleshooting](Troubleshooting.md).
- If you're using a BBQKees Electronics EMS gateway board and have connectivity questions, refer to the [EMS Gateway Wiki](https://bbqkees-electronics.nl/wiki/).
- Maybe your problem is already listed in the [FAQ](FAQ.md).
- Get in touch with the EMS-ESP community via our [Discord](https://discord.gg/GP9DPSgeJq) channel. This is a good place for asking general questions and chatting with other users. You have a better chance of getting fast responses here.
- Search in existing open and closed [GitHub issues](https://github.com/emsesp/EMS-ESP32/issues) and [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions) as your issue may already be addressed, perhaps in a later version.
- Create a [Problem Report/Change Request](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) on the EMS-ESP project. Do make sure you include the required Support Information so the issue can be addressed as quickly as possible.
- Go to the [Getting Support](Support.md) page for further information.
