---
id: FAQ
title: Frequently Asked Questions
description: Common questions and answers about EMS-ESP including factory reset, EMS telegrams, and troubleshooting
---

# FAQ

## How to Factory Reset EMS-ESP?

A factory reset erases all EMS-ESP settings. EMS-ESP then restarts in Access Point mode, or on your network if an Ethernet cable is connected. Sign in with the factory `admin` user.

- In the Web UI, as an admin: click **Factory Reset** in **Settings > EMS-ESP Firmware** (**Settings > Version** before 3.10.0). From 3.10.0 it asks for your password again.
- In the console, as an admin: type `call system format`.
- With the GPIO button (enabled by default on all BBQKees boards): hold the button for about 10 seconds. The LED flashes yellow for 5 seconds, then the settings are erased. On 3.9.x the button restarts into the [Recovery App](Recovery-App.md) instead, where you sign in and click **Factory Reset**.

None of these work if factory reset is disabled in the EMS-ESP settings.

## What is an EMS Telegram?

Written by MichaelDvP in [this article](https://github.com/emsesp/EMS-ESP32/discussions/1612#discussioncomment-8408868):

Best overview of known telegrams is from [Norberts1](https://github.com/norberts1/hometop_HT3/blob/master/HT3/docu/HT_EMS_Bus_messages.pdf) and the [EMS-Wiki](https://emswiki.thefischer.net/doku.php). In general we can say:

- measurement values are broadcasted periodical 10 sec / 1 min
- settings are only broadcasted after a change
- changing a setting of a device via the UI of thermostat results in a message thermostat -w-> device with only this value
- some devices broadcast fast changing values as single values
- measured temperatures are normally 2 bytes (SHORT) with factor 0.1 (e.g. 01 23 -> 0x0123 -> dez 291 -> 29.1°C)
- air temperature settings are often factor 0.5 as single byte (INT) (e.g. 0x2D -> dez 45 -> 22.5°C)
- water temperature settings are typically single byte (UINT) (e.g. 0x3C -> 60°C), differential values (hysteresis in Kelvin) are signed (INT)
- percent settings are single byte (UINT) (0x64 -> 100%)
- on/off states or settings can be single byte with on/off 0xFF/0x00, or 0x01/0x00 or a single bit in a byte together with 7 other states
- times and energy is typically 3 or 4 bytes with or without factor

For different brands/devices Bosch sometimes use different expressions for the same value, Maybe changing developers or they like to make reverse engineering difficult!

If you search a setting, log the telegrams for the device (log all or watch &lt;device-id&gt;) and change the setting on the thermostat to different states/values. Then search for these values in the log. If you search for a measurement, log the device and view the value on the thermostat and wait for changes, note old/new values and time. Then check the log for this time stamp (or 10 sec / 1 min later) and the value within a telegram. Best to have more changes/values to be sure.

## Can EMS-ESP simulate a Thermostat?

Partially. EMS-ESP can simulate a *remote* room thermostat, which passes the temperature of a room on to your main thermostat. See [Remote Thermostats](Special-Functions#remote-thermostats).

It doesn't replace the main thermostat. As the folks over at [OpenTherm Gateway (OTGW)](https://otgw.tclcode.com/standalone.html#intro) nicely put it:

:::tip[Why use a Thermostat?]

    - The thermostat manufacturers have spent years of research to work out the heating characteristics for the most efficient and comfortable way to heat a house.
    - The thermostat provides a control interface that people are familiar with, so other members of the household are still able to adjust the setpoint.
    - It provides convenient housing for the room temperature sensor, which is needed unless you use a heating curve based solely on the outside temperature.

:::

As **MichaelDvP** points out _"a thermostat is a clever electronic device. You can put in the desired room temperature and it calculates from some parameters and measurements the required flowtemp for this room temperature and sends it to the boiler. This happens in a control loop and is updated often."_

And **mtc716** said _"A thermostat creates a heat curve that is constantly adapted to the surrounding temperatures and used to estimate which water temperature is necessary in order to bring the room temperature up. There are some good articles in the net about how to setup the heat curve correctly. The main parameters you need are "design temp" which is the heating water temp at minimal outside temp. Furthermore you need the "comfort temp" like explained before and the "temp offset" which causes a parallel shift in the heating curve."_

Additionally, As **MichaelDvP** says "If you want to build a software controlled thermostat, you can use different methods:"

- outdoortemperature controlled:
  define a heatingcurve for your building. This is a linear interpolation between a minimum outdoortemp for your region (typical-11°C for middle europe) with max flowtemp (designtemp ~76°C for radiators, 40°C for floor) and the actual room setpoint (e.g. 21°C) for outdoor and flowtemp. You can add an offset.
  selflowtemp = offset + setpoint + (designtemp- setpoint) \* (setpoint - outdoortemp) / (setpoint - minoutdoor)
- room controlled, switched:
  measure the roomtemperature and switch the boiler with heatingoff enabled for roomtemp > setpoint. To avoid many switching add a hysteresis
- room controlled, dynamic
  Here you need to calculate a PID control. A bit out of scope for the ems-esp scheduler. But maybe possible. With HA you can check Implementing a smart thermostat (using SAT). See [#2103](https://github.com/emsesp/EMS-ESP32/issues/2103)
- controlled by smart TRVs:
  If you can read the opening of the TRVs make a simple I-Control. If a TRV is fully open: increase flowtemp, if the most open TRV is below 90% opening: decrease flowtemp. Heating is a slow process, so increase/decrease carefully.

For further reading, check out these discussions:

- [Smart control a heating system with HA?](https://github.com/emsesp/EMS-ESP32/discussions/965)
- [Thermostat emulation](https://github.com/emsesp/EMS-ESP32/issues/151)
- [Changing the boiler heating directly](tips-and-tricks#controlling-the-boiler-heating)
- [Implementing a smart thermostat (using SAT)](https://github.com/emsesp/EMS-ESP32/issues/2103)

## What are Bus protocols and Tx modes?

Protocol and timing are different things. The default Tx mode is `Auto`, which chooses between `EMS`, `EMS+` and `HT3` from the telegrams it receives. If that doesn't work well, pick the Tx mode that works best.

HT3 is the Junkers electronic and HT3 protocol is the same as EMS, only in first byte (sender) the highest bit is set. Each telegram we send starts with our bus ID, for example 49 in a Buderus system, but C9 in Junkers (0B and 8B with the old default bus ID). This makes the devices of the different brands incompatible. EMS-ESP checks the bus on start and select the right protocol automatically. Also Junkers uses different telegram numbers/orders. Bosch labeled modules uses the same telegram numbers as Buderus, but addressing like Junkers, so also incompatible. You can't connect Junkers or Buderus modules to a Bosch heating system.

Tx-mode is the send timing: The client devices send by current modulation, the master by voltage modulation. This allows full duplex (Hardware mode), but depending on line impedance drawing current also influences the voltage. When sending, the master repeats every byte sent by the device to publish it to the other devices. With a Tx-mode of "EMS" we wait for the master byte before sending the next. The older Junkers seems to have a lower timeout so we need to start the next byte before the master echo is completed ("HT3"). "EMS+" is less critical and we can wait a bit longer than one byte to allow voltage to be stabilized after the sending.

## My Buderus boiler stops with error EH258 or shows "--"

A few Buderus boilers, for example the GB072 with an RC310, stop with error EH258 (the display shows "--") some days after EMS-ESP is connected. Restarting the boiler clears it, but it comes back. It seems to happen when EMS-ESP sends on the EMS bus. See [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2658).

The fix is to stop EMS-ESP from sending anything:

- **From 3.10.0:** in **Settings > Application**, set **EMS Tx Mode** to **Off**. This is saved, so it stays off after a restart or a firmware update.
- **On older versions:** call the `system/txpause` command with `on`. This is lost when EMS-ESP restarts, also after a firmware update, so you have to send it again each time.

Read-only mode isn't enough. It only stops writes: EMS-ESP still sends read requests to fetch values.

With Tx off, EMS-ESP only listens:

- You can't change any settings from EMS-ESP.
- Values that EMS-ESP has to ask for are no longer updated. You only get the values that the boiler and thermostat broadcast by themselves.
- After a restart you may see no devices or values at all. EMS-ESP has to ask each device what it is before it can show its values, and it can't do that with Tx off.

## Can you run multiple instances of EMS-ESP?

Yes you can. Keep in mind the following settings:

- **Settings > MQTT**: set **Entity ID Format** to `Multiple Instances, Short Name`
- **Settings > MQTT**: the **Client ID** must be unique, to avoid conflicts in the MQTT broker
- **Settings > MQTT**: the **Base** must be unique. Usually this is the hostname
- **Settings > Network**: the **Hostname** must be unique, to avoid network conflicts
- **Settings > Application**: if they are on the same EMS bus, each needs a different **EMS Bus ID**. The default is `Gateway 2 (0x49)` for all of them, so change it on the others, for example to `Gateway 3 (0x4A)`

## Why do EMS telegram's in `raw watch` mode have a type 0x100 higher then in `raw` mode?

EMS+ telegrams have a longer type ID. In the raw bytes it is stored 0x100 lower than the type ID that EMS-ESP shows. When EMS-ESP decodes the telegram, it adds the 0x100. For example, `01 A5` in the raw bytes is type `0x2A5`.

See also [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2025).

## Should I raise the minBurnPower to between 10-20% in cold winters, so there's always a baseline thermal supply?

(answer from [MichaelDvP](https://github.com/MichaelDvP))

That will not work. The Boiler works with `selflowtemp` as target and modulates the burner to hold the `flowtemp`. If `flowtemp` is higher than selected on min burn power, the boiler shut off, waits the min period and `flowtemp` is down to `selflowtemp` - hysteresis and starts again. Raising the `burnminpower` will only result in more on/off cycles in mild conditions.

## Why is `dhwtank` read only on my CS5800i/CS6800i?

`dhwtank` is new in 3.10.0. It is the installer setting "DHW tank installed" (telegram `0xE6`, offset 11). Some users switch it off during a defrost so the heat pump doesn't take heat from the DHW tank, then switch it back on. EMS-ESP shows it but doesn't change it, because tests on a Compress 5800i ([#3592](https://github.com/emsesp/EMS-ESP32/issues/3592)) showed:

- The heat pump stores it in its own non-volatile memory. It survives a full power cycle, and the UI800 doesn't write it back at startup.
- When it's switched back on, the controller treats the tank as newly installed: the DHW program is cleared, the legionella settings go back to their defaults and the DHW mode goes back to ECO. The DHW temperatures are kept.
- This kind of memory only takes a limited number of writes, often somewhere between 10,000 and 1,000,000. Switching it on every defrost can add up to thousands of writes in one winter.

If you still want to switch it, create a [Custom Entity](Custom-Entities) on the boiler (device `0x08`, type `0xE6`, offset 11, `uint8`, writeable), switch it at most a couple of times a day, and have your automation restore the DHW program, mode and legionella settings afterwards.

:::warning
This is an installer setting. Changing it can affect how your heat pump runs, and you do so at your own risk.
:::

## How to conserve energy of the ESP32 chip

If you're concerned about the energy consumption of the ESP32 chip and need to reduce the heat consumption you can apply some of these settings:

- Turn on **Underclock CPU Speed** in **Settings > Application**, under Advanced
- If you're using WiFi, go to **Settings > Network**. Turn off **Disable Wi-Fi Sleep Mode**, turn on **Use Lower Wi-Fi Bandwidth** and lower the **Tx Power** to around 8.5 dBm
- If you're using Ethernet, turn on **Force 10 Mbit half duplex** in **Settings > Network**

Note this will reduce the performance of the ESP32 chip and may cause stability issues.

## Moved to their own pages \{#moved\}

{/* The firmware links to these ids, keep them */}

These topics used to be on this page:

- <span id="upgrading-the-firmware">[Upgrading the firmware](Upgrading.md)</span>
- <span id="going-back-to-an-older-version">[Going back to an older version](Upgrading.md#going-back-to-an-older-version)</span>
- <span id="official-and-custom-builds">[Official and custom builds](Upgrading.md#official-and-custom-builds)</span>
- <span id="firmware-rollback">[Firmware rollback](Upgrading.md#firmware-rollback)</span>
- <span id="recovery-app">[Recovery App](Recovery-App.md)</span>
- <span id="what-to-do-when-ems-esp-crashes">[What to do when EMS-ESP crashes](Crashes.md)</span>
