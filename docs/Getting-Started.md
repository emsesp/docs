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

The firmware runs on an ESP32 from [Espressif](https://www.espressif.com/en/products/socs). ESP32, S2, S3, C3 and C6 are supported. Binaries are published for the ESP32 with 4 MB (with [some limitations](Installing#limitations-on-4mb-boards)), 16 MB, and 16 MB with PSRAM, and for the ESP32-S3 with 16 MB and PSRAM. Other boards are built from source with PlatformIO.

Boards already tested are listed in [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/839#discussioncomment-4493156).

## The gateway

The ESP32 does not speak EMS on its own. A separate circuit reads and writes the bus. [BBQKees Electronics](https://bbqkees-electronics.nl) sells that gateway, ready to flash.

<div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start'}}>
  <img src="/media/images/EMS-Gateway-S3.png" alt="EMS Gateway S3" width="300" />
  <img src="/media/images/EMS-Gateway-E32-V2.png" alt="EMS Gateway E32 V2" width="300" />
</div>

## The status LED

The LED on the board shows how EMS-ESP is doing. Boards with an RGB LED show the colours below. A plain LED lights up instead of showing a colour.

**Steady green.** All is well: the EMS bus and the network are both connected. If you switch on **Hide LED** in the settings, the LED stays off instead.

If something is not connected, the LED repeats a short set of flashes about once a second, even when **Hide LED** is on:

**One blue flash.** The EMS bus is not connected. Check the cable, the EMS Tx mode and the board profile.

**Two red flashes.** Wi-Fi or Ethernet is not connected. EMS-ESP works with 2.4 GHz Wi-Fi and WPA2 only.

**Two red flashes and one blue.** Neither the EMS bus nor the network is connected. This is normal for the first few seconds after a restart. If it keeps going, the board profile may be wrong.

**Steady yellow.** The button is being pressed.

**Fast yellow flashing.** The button was held down long enough for a factory reset. The LED flashes for 5 seconds, then the settings are erased.

You can also flash the LED yourself with the `system/led` command, for example `red:blink2`, to find a board or as a signal from an automation.
