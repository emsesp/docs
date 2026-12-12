---
title: Getting Started
id: Getting-Started
sidebar_label: Getting Started
sidebar_position: 1
description: What you need to run EMS-ESP. An ESP32, a gateway on the EMS bus, and what the status LED is telling you.
hide_table_of_contents: true
---

# Getting Started

EMS-ESP runs on an ESP32, with a gateway that joins the board to the heating bus. This is what you need before you flash.

## The board

The firmware runs on an ESP32 from [Espressif](https://www.espressif.com/en/products/socs). ESP32, S2, S3, C3 and C6 are supported. Binaries are published for the ESP32 with 4 MB, 16 MB, and 16 MB with PSRAM, and for the ESP32-S3 with 16 MB and PSRAM. Other boards are built from source with PlatformIO.

Boards already tested are listed in [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/839#discussioncomment-4493156).

## The gateway

The ESP32 does not speak EMS on its own. A separate circuit reads and writes the bus. [BBQKees Electronics](https://bbqkees-electronics.nl) sells that gateway, ready to flash.

<div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start'}}>
  <img src="/media/images/EMS-Gateway-S3.png" alt="EMS Gateway S3" width="300" />
  <img src="/media/images/EMS-Gateway-E32-V2.png" alt="EMS Gateway E32 V2" width="300" />
</div>

## The status LED

The LED on the board shows what it is doing. You can turn it off in the settings.

### While it boots

**One blue flash.** The EMS bus is not connected yet. If it stays like this, check the EMS Tx mode and the cable.

**Two red flashes.** Wi-Fi or Ethernet is still connecting. EMS-ESP uses 2.4 GHz and WPA2 only.

**Three flashes, red, red, blue.** The bus and the network are both still connecting. The board profile may be wrong.

### Once it is running

**Steady light.** The bus is connected and data is coming in.

**Slow pulse.** Wi-Fi or the bus is still connecting.

**Fast pulse.** The board is booting and configuring itself.
