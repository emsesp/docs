---
id: Configuring
title: Configuring EMS-ESP
description: Complete guide to configuring EMS-ESP including first-time setup, WiFi, application settings, and customization options
---

# Configuring

This page follows the Settings pages in the WebUI from top to bottom. Most settings explain themselves, so only the important ones are described. Items marked "from 3.10.0" are not in 3.9.x.

![Settings. Connectivity, system and maintenance.](/media/screenshot/web_settings.png)

## First time setup

1. **Connect.** A new EMS-ESP starts its own WiFi access point called `ems-esp`. Connect to it with the password `ems-esp-neo` and a login screen opens. With an Ethernet board you can also open its IP address, `http://ems-esp` or `http://ems-esp.local`.
2. **Sign in** with the username `admin` and password `admin`.
3. **Set your own passwords.** From 3.10.0 you have to replace the factory admin password before you can continue. If no WiFi network is set yet, you also choose a new access point password. You can add a view-only guest user here too.
4. **Connect to your network** in **Settings > Network**. You can also do this in the Console over Serial/USB, with `set wifi ssid` and `set wifi password`.
5. **Turn on NTP** in **Settings > NTP**, so EMS-ESP knows the time. It is off by default, and features such as [Energy History](Energy-History) need it.

If you see warnings that EMS-ESP can't connect to the EMS bus, or there are Tx or Rx errors, follow the [troubleshooting](Troubleshooting) guide.

:::note
If you see 'Rx incomplete telegrams' reported in the log, don't panic. Some telegrams can be missed and this is usually caused by noise interference on the line.
:::

From 3.10.0 some changes ask for your password again, for example turning on Telnet or CORS, or changing users. See [why](Upgrading.md#why-am-i-asked-for-my-password-again).

## Network

EMS-ESP connects over WiFi, or Ethernet if your board has it. WiFi must be 2.4GHz, it can't connect to a 5GHz network. When an Ethernet cable is connected, WiFi isn't used.

**WiFi**

- **SSID** and **Password** of your network. Use **Scan** to pick one.
- **BSSID** ties EMS-ESP to one access point. Leave it blank to use only the SSID.
- **Tx Power**. Keep this on `Auto` unless you have connection problems.
- **Disable Wi-Fi Sleep Mode** is on by default. It is more reliable but uses a little more power.
- **Use Lower Wi-Fi Bandwidth** can help when the signal is weak.

**Ethernet**

- **Force 10 Mbit half duplex** is only for problem switches or long cables.

**Hostname and Access**

- **Hostname**. The default is `ems-esp`. Give each EMS-ESP its own name if you have more than one.
- **Enable mDNS Service** makes EMS-ESP reachable as `<hostname>.local`.
- **Enable CORS** and **CORS Origin**. See [below](#cors-cross-origin-resource-sharing).
- **Allowed Host Names** (from 3.10.0). The IP address, the hostname and `<hostname>.local` always work. If you open the WebUI by another name, such as `ems-esp.fritz.box` or through a reverse proxy, add that name here. Open the WebUI by its IP address to do this.

**IP Address**

- **Use Fixed IP Address**. When off, your router assigns the address (DHCP).

### CORS (Cross-Origin Resource Sharing)

You only need CORS when a web page on another address calls the EMS-ESP API from a browser, for example a dashboard you made yourself. Home Assistant's integration, Node-RED and scripts don't need it.

Set **CORS Origin** to the exact address of that page, for example `http://homeassistant.local:8123`. Using `*` works, but then any website open in a browser on your network can call the API. See [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS) for more details.

## Access Point

The access point is EMS-ESP's own WiFi network, used for the first setup and as a fallback.

- **Enable Access Point**. `When network connection not found` is the default. With `Never` there is no fallback, so make sure your network settings work first.
- **SSID** and **Password**. Replace the factory password with your own.
- **Preferred Channel**, **Max Clients** and **Hide SSID**.
- **Addresses**. The default address is `192.168.4.1`.

## MQTT

**Broker**

- **Broker Address** and **Port**. The usual port is 1883, or 8883 for TLS.
- **Username** and **Password** are optional but recommended. The Mosquitto broker needs them by default, so pay attention to this when using the Home Assistant add-on.
- **Client ID** identifies EMS-ESP to the broker and is optional. Use a different one for each EMS-ESP.
- **Base** is the first part of every topic, `ems-esp` by default. It must be unique when more than one EMS-ESP uses the same broker.
- **Keep Alive**. The default is 60 seconds.
- **Enable TLS** encrypts the connection. **Check the Broker with** a CA certificate or the SHA-1 fingerprint of the broker's certificate, so EMS-ESP only connects to your broker. See [Securing your gateway](Securing.md#mqtt).

**Behavior**

- **Commands Received Over MQTT** (from 3.10.0) sets what a message sent to EMS-ESP may do. Commands sent with the retain flag are always ignored.
  - `Off, Only Read Values`.
  - `Change values and run commands` is the default and enough for Home Assistant.
  - `Everything, Also System Commands` is needed if you publish to `system/...` topics, such as `system/restart`.
- **QoS**. Quality of Service, 0, 1 or 2. The default 0 suits most systems. 1 guarantees that a message arrives, with slightly more network traffic.
- **Set Clean Session**. Keep this off (the default) when using a home automation system.
- **Always Set Retain Flag** keeps all messages on the broker. Off by default.
- **Publish command output to a `response` topic** publishes the result of commands to a topic called `response`, such as those sent over MQTT. Off by default.

**Topics and Payloads**

- **Topic/payload Format**. `Nested in a single topic` is the default and groups the data of a device in one topic, with JSON objects such as `dhw` in `boiler_data` and `hc1` in `thermostat_data`. `As Individual Topics` splits these into `boiler_data_dhw`, `thermostat_data_hc1` and so on. The analog and temperature sensors stay in one topic each, but are listed by name.
- **Publish single value topics on change** publishes each value straight away in its own topic. Not available when MQTT Discovery is on.
- **Publish to command topics (ioBroker)** publishes the values to the same topics that are used for commands. It appears when the option above is on.

**Discovery**

- **Enable MQTT Discovery** creates the entities in Home Assistant automatically, and partially in Domoticz.
- **Discovery Type**. Choose `Home Assistant` or one of the two for Domoticz. With `Domoticz (latest)` you can change numbers, on/off values and lists. `Domoticz` is for older versions of Domoticz: numbers are read-only there. See [Domoticz](Domoticz).
- **Prefix for the discovery topics**. The default is `homeassistant`.
- **Entity ID Format**. Changing this renames every entity in Home Assistant.
  - `Single instance, long name (v3.4)` is the old format.
  - `Single Instance, Short Name` is the default and recommended. It uses the short entity name, which you can see in **Modules > Customizations**.
  - `Multiple Instances, Short Name` is needed when you have more than one EMS-ESP. It puts the base name in front of each entity ID, which makes them unique.
- **Input Number Format** (Home Assistant only) shows numbers as an input box or a slider. Sliders are only used for numbers with a range less than 100.

**Publish Intervals**

How many seconds between publishes, for each type of device. The default is 10 seconds, and 60 for `Default` (everything without its own setting) and `Heartbeat`. Set it to 0 to publish on every change.

## Application

Use the **Search Settings** box at the top to find a setting quickly.

### General

- **System Name** is a name you choose for this EMS-ESP.
- **Language (for Device Entities)** sets the language of the entity names in the WebUI and in MQTT Discovery. The default is English. When you change it while using Home Assistant, you may need to remove the old EMS-ESP entries (**Settings > Devices & Services > MQTT**) and restart EMS-ESP.
- **Automatically check for firmware updates** looks for a newer version from time to time. Off by default. It doesn't install anything.
- **Convert temperature values to Fahrenheit**. For our US friends.

### EMS Bus \{#ems-bus\}

- **EMS Tx Mode** is how EMS-ESP sends telegrams on the EMS bus. Choose the mode that works best for your system and watch for Tx errors on the Status page or with `show ems` in the Console. A change works immediately.
  - `Off` sends nothing at all.
  - `EMS` is for EMS1.0 systems but also compatible with most other bus protocols.
  - `EMS+` is designed to work better for EMS2.0/EMS+ systems.
  - `HT3` for Heatronics3 used primarily by Junkers.
  - `Hardware` uses the ESP's own hardware to send the telegram. It is the fastest and most efficient method but works only on some systems.
  - `Auto` is the default. It checks the received telegrams to choose between `EMS`, `EMS+` and `HT3`.
- **EMS Bus ID**. The device EMS-ESP pretends to be on the bus. Keep the default `Gateway 2 (0x49)` unless you use more than one EMS gateway or it conflicts with another device. Up to version 3.8.1 the default was `Service Key (0x0B)`, which service engineers also use. If you still use it, change it or switch off EMS-ESP before maintenance, otherwise they can't connect to your heating system.
- **Enable read-only mode** blocks all writes to your heating system. EMS-ESP still sends read requests, because it needs them to detect your devices. To send nothing at all, set the Tx Mode to `Off`.
- **Protect the EMS devices from repeated and frequent writes** (from 3.10.0) is on by default. It skips repeated writes and warns when there are more than 10 writes a minute to one entity. See [Limit how often values are written](Securing.md#limit-how-often-values-are-written).
- **Start boiler with forced heating off**. See [Force Heating Off](Special-Functions.md#force-heating-off).
- **Disable remote on missing room temperature** is a safety feature for [remote thermostats](Special-Functions.md#remote-thermostats) that EMS-ESP simulates. It stops the simulation when no new room temperature arrives within the **Remote Timeout**. From 3.10.0 this is in minutes, not hours, so set it again after upgrading.
- **Enable Shower Timer** measures how long the hot water runs and sends the duration in an MQTT message. **Wait Time** is how long the water must run before it counts as a shower, 180 seconds by default.
- **Enable Shower Alert** warns you with cold water when a shower takes too long. It needs the Shower Timer. **Trigger Time** is when it starts (7 minutes by default) and **Cold Shot Duration** is how long the water is cold (10 seconds by default). The boiler goes into test mode to do this, which may not work on all boilers, so use with caution!

### Board

**Board Profile**. A profile sets the GPIO pins for a common ESP32 board or EMS gateway. Changing it restarts EMS-ESP. These profiles are available:

| `profile name` | `based on board`            | `led` | `led type` | `dallas` | `rx` | `tx` | `button` | `phy_type` | `eth_power` | `eth_phy_addr` | `eth_clock_mode`             |
| -------------- | --------------------------- | ----- | ---------- | -------- | ---- | ---- | -------- | ---------- | ----------- | -------------- | ---------------------------- |
| S32            | BBQKees Gateway S32         | 2     | LED        | 18       | 23   | 5    | 0        |            |             |                |                              |
| E32            | BBQKees Gateway E32         | 2     | LED        | 4        | 5    | 17   | 33       | LAN8720    | 16          | 1              | input to GPIO0               |
| E32V2          | BBQKees Gateway E32 V2      | 2     | LED        | 14       | 4    | 5    | 34       | LAN8720    | 15          | 0              | output from GPIO0            |
| E32V2_2        | BBQKees Gateway E32 V2.2    | 32    | RGB-LED    | 14       | 4    | 5    | 34       | LAN8720    | 15          | 0              | output from GPIO0            |
| S32S3          | BBQKees Gateway S3          | 2     | LED        | 18       | 5    | 17   | 0        |            |             |                |                              |
| MH-ET          | MH-ET Live D1 Mini          | 2     | LED        | 18       | 23   | 5    | 0        |            |             |                |                              |
| NODEMCU        | NodeMCU 32S                 | 2     | LED        | 18       | 23   | 5    | 0        |            |             |                |                              |
| LOLIN          | Lolin D32                   | 2     | LED        | 18       | 17   | 16   | 0        |            |             |                |                              |
| OLIMEX         | Olimex ESP32-EVB            | 0     | LED        | 0        | 36   | 4    | 34       | LAN8720    | -1          | 0              | input to GPIO0               |
| OLIMEXPOE      | Olimex ESP32-POE            | 0     | LED        | 0        | 36   | 4    | 34       | LAN8720    | 12          | 0              | output from GPIO17, inverted |
| OLIMEXPOEW     | Olimex ESP32-POE-ISO WROVER | 0     | LED        | 0        | 36   | 4    | 34       | LAN8720    | 12          | 0              | output from GPIO0            |
| C3MINI         | Lolin C3 Mini               | 7     | RGB-LED    | 1        | 4    | 5    | 9        |            |             |                |                              |
| S2MINI         | Lolin S2 Mini               | 15    | LED        | 7        | 11   | 12   | 0        |            |             |                |                              |
| S3MINI         | Liligo S3                   | 17    | LED        | 18       | 8    | 5    | 0        |            |             |                |                              |

A `0` for `led` or `dallas` means the board has none. The first version of the C3 Mini has a normal LED.

To set the pins yourself, turn on **Developer Mode** under [Advanced](#advanced) and choose `Custom`. These settings then appear:

- **Rx GPIO** and **Tx GPIO**. Connect these to the RX and TX pins of the EMS interface board. They can be almost any free pin.
- **Button GPIO**. The button is a pull-up and does the following:
  - A double click clears the WiFi settings, so EMS-ESP falls back to its access point.
  - Holding it for 3 seconds and releasing restarts EMS-ESP.
  - Holding it for 9.5 seconds does a factory reset. The LED flashes yellow for 5 seconds, then all settings are erased and EMS-ESP restarts.
  - Restart and factory reset do nothing when **Disable Factory Reset** is on.
- **Temperature GPIO**. The pin for external temperature sensors. The Dallas chips DS1822, DS18S20, DS18B20 and DS1825 are supported, including their parasite versions. You can connect up to 20 sensors to one line. 0 turns it off.
- **LED GPIO** and **LED Type** (a normal LED or an RGB-LED). 0 turns it off.
- **Eth PHY Type** is the Ethernet chip: `LAN8720`, `TLK110` or `RTL8201`. When you choose one, you can also set its power pin (-1 turns it off), I²C address and clock.

:::note
On ESP32 development boards there are often also pins marked RX and TX. However, these are usually connected to the USB chip and cannot be used for the EMS interface circuit.
:::

### Sensors

- **Enable Analog Sensors** lets you use free GPIOs as digital input or output, pulse counter, voltage (ADC) and more. See [Analog and Temperature Sensors](Sensors).
- **Enable 1-Wire Parasite Power**. Turn this on when your Dallas temperature sensors use parasitic power.

### Formatting Options

- **Boolean Format Web** is how on/off values look in the WebUI.
- **Boolean Format API/MQTT** is how they are written in MQTT payloads and the API.
- **Enum Format API/MQTT** is how values from a list are written, as text (`Value`) or as their position in the list (`Index`). With `Index`, Home Assistant shows `0, 1, 2` instead of, for example, `off, hot, cold`.

### Services

- **Enable Telnet Console** opens the [Console](Console) on port 23. Telnet isn't encrypted, so leave it off if you don't use it. It is off by default on new installs from 3.10.0. Existing installs keep their setting.
- **Enable Modbus** starts the Modbus TCP server. It needs a board with PSRAM and is off by default. See [Modbus Settings](Modbus-Settings).
- **Enable Syslog** sends the log to another computer:
  - **Host** is the address of the syslog server.
  - **Port**. The default is 514, using UDP (not TCP).
  - **Log Level** is the most detailed level that is sent. The default is `ERR`. `ALL` sends a lot of data, so use it with caution.
  - **Mark Interval** sends a `mark` message every so many seconds, which shows that the connection still works. 0 turns it off.

  EMS-ESP uses the [RFC5424](https://datatracker.ietf.org/doc/html/rfc5424) protocol, so your server must support that and not only RFC3164 (BSD Syslog).
- **Enable Email Notifications** lets EMS-ESP send emails, for example for [Alerts](Alerts). It needs a board with PSRAM. Fill in the details of your mail server and use **Send Test Email** to check them.

### Advanced \{#advanced\}

- **Log EMS telegrams in hexadecimal** writes the telegrams in the log as raw hexadecimal values.
- **Hide LED** turns off the LED when everything is working. It still shows when starting up or when there is a problem.
- **Underclock CPU Speed** lowers the processor speed to 160MHz (80MHz on the ESP32-C3). This saves power and heat but makes EMS-ESP slower. It needs a restart.
- **Developer Mode** lets you choose a `Custom` board profile, and lets admins run console commands on the System Log page.
- **Disable Factory Reset** blocks a factory reset, whether from the button, the WebUI or a command. The button also no longer restarts EMS-ESP.

## NTP

- **Time Zone**. The default is "Europe/Amsterdam". Choose any of the [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) time zones.
- **Enable NTP** gets the time from the internet. It is off by default. Without it, use **Set Time** to set the clock by hand.
- **NTP Server**. The default is `time.google.com`. You can use a local server or another one, such as `pool.ntp.org`.
- **Set the Thermostat Clock** sets the date and time on your EMS thermostat, in the time zone of EMS-ESP or one of its own. It is off by default on new installs from 3.10.0.

## Security

**Settings > Security > Users** lists who can use the WebUI and the Telnet console. Admins can change everything. Guests can view values and run the commands that guests may run. A new install only has the `admin` user.

**Settings > Security > API Keys** (from 3.10.0) is for integrations such as Prometheus, Node-RED or scripts that call the `/api`. A "Read" key can read values, a "Read and Write" key can also change values and settings. The key is shown only once, so copy it straight away. See [Securing your gateway](Securing.md#passwords-and-accounts).

## Modules

**Settings > Modules** turns external add-on modules on or off. Most installs have none.

## Download/Upload

- **System Backup** saves all EMS-ESP settings to a file. Passwords and keys are left out by default from 3.10.0. Tick "Include passwords and keys" when you want to move to a new device, and keep that file safe. Restoring a backup restarts EMS-ESP.
- **Heating Settings** (from 3.10.0) saves the current settings of your boiler, thermostat and other EMS devices, so you can put them back later.
- **Fault Code Packs** (from 3.10.0) add explanations for the fault codes of a manufacturer. They need a board with at least 16MB flash.
- **Data Export** is for support. You can't upload these files again.

## EMS-ESP Firmware

Shows your version and installs updates. See [Upgrading the firmware](Upgrading).

## Customizing Entities \{#customizing-entities\}

**Modules > Customizations** lists all entities of a device, including those without a value. An entity without a value is supported by EMS-ESP but not by your boiler or thermostat, so it isn't shown on the Dashboard or in Home Assistant. From 3.10.0 only admins can change customizations.

For each entity you can:

- mark it as a favorite
- make it read-only
- exclude it from MQTT and the API
- hide it from the Devices page
- remove it from memory, which saves memory when you don't need it
- change its name, and for numbers also the minimum and maximum. From 3.10.0 EMS-ESP refuses to write a value outside this range.

You can also rename the device itself.

## Other pages in the Modules menu

- <span id="adding-analog-and-temperature-sensors">[Analog and Temperature Sensors](Sensors)</span>
- <span id="scheduling-actions">[Scheduler](Scheduler)</span>
- <span id="adding-custom-entities">[Custom Entities](Custom-Entities)</span>
- [Profiles](Profiles), [Alerts](Alerts) and [Spot Price](Spot-Price) (from 3.10.0)
