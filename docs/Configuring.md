---
id: Configuring
title: Configuring EMS-ESP
description: Complete guide to configuring EMS-ESP including first-time setup, WiFi, application settings, and customization options
---

# Configuring

## First time setup

The default 'factory' configuration will start an WiFi Access Point called `ems-esp`. Connect to this using the WPA password `ems-esp-neo`. When prompted with a login screen (captive portal) sign-in with the username `admin` and password `admin`. These can be modified later. If you have an Ethernet board then you can connect directly to it's IP address or via `http://ems-esp` or `http://ems-esp.local`.

Now you're ready to further configure the settings. If not connected to your WiFi network, do this first from the Settings->Network page. You can also do this via the Console when connected to a Serial/USB port and using the commands `set wifi ssid` and `set wifi password`.

If you're seeing warnings that it failed to connect to the EMS bus, or there are Tx or Rx errors then follow the [troubleshooting](Troubleshooting) guide.

:::note
If you see 'Rx incomplete telegrams' reported in the log, don't panic. Some telegrams can be missed and this is usually caused by noise interference on the line.
:::

This next section describes some of key settings that can be adjusted via the WebUI, found under the Settings section. Most are self-explanatory so only the important ones are described here.

## Application Settings

### Services

- **Enable Telnet Console**. This is on by default and allows users to connect to the in-secure Telnet server on port 23.
- **Enable Modbus**. This is off by default and allows users to connect to the Modbus TCP server (default port 502). Due to memory constraints this feature is only available on boards with additional PSRAM.
- **Enable Syslog**:
  - **IP** is the IP address of a syslog server for capturing remote logs. Leave blank is not using SysLog. Note EMS-ESP uses the standard [RFC5424](https://datatracker.ietf.org/doc/html/rfc5424) protocol so make sure your syslog server is setup to process these messages and not for example RFC3164 (BSD Syslog).
  - **Port** if using an alternate port number. The default is 514. And it uses UDP (not TCP).
  - **Log Level** sets the maximum log level for reported messages. The highest level is DEBUG which will send a lot of log data so use with caution.
  - **Mark Interval** will send out a special `mark` message to the SysLog. This is useful for timing events.

### Sensors

- **Enable Analog Sensors**. This enables any GPIO to collect signals, whether it's a digital I/O, a pulse counter or ADC measuring mv. There are many more options available too. Note the `Factor` is a divider.
- **Enable 1-Wire Parasite-Power**. Select this option when using (Dallas) temperature sensors with parasitic power.

### Formatting Options

- **Language**. This sets the language to be used for the EMS Device Entity names, as shown in the WebUI Devices and Dashboard, and also for MQTT Discovery. The default is English. When using Home Assistant, and switching the language you may need to remove the previous EMS-ESP MQTT entries (from HA's Settings->Devices & Services->MQTT) and restart EMS-ESP just to be sure.
- **Boolean Format Dashboard**. This is how boolean values are displayed in the WebUI and MQTT payloads.
- **Boolean Format API/MQTT**. This is how boolean values are written in the MQTT payloads and API JSON output.
- **Enum Format API/MQTT**. This is how list values are presented in the MQTT payloads and API JSON, either by it's value or the index position within the list. Not if using Home Assitant you will not see the values but integer numbers for some entities, e.g. instead of `off, hot, cold` it will display `0, 1, 2`.
- **Convert temperature values to Fahrenheit**. For our US friends.
- **Log EMS telegrams in hexadecimal** will write the telegrams in raw format as hexadecimal values everywhere.

### Hardware Settings

- **Board Profile**. Board Profiles are pre-configured GPIO settings for a set of common ESP32 development boards and EMS Gateway circuits. The following profiles are available:

| `profile name` | `based on board`       | `led` | `dallas` | `rx` | `tx` | `button` | `phy_type` | `eth_power` | `eth_phy_addr` | `eth_clock_mode`             |
| -------------- | ---------------------- | ----- | -------- | ---- | ---- | -------- | ---------- | ----------- | -------------- | ---------------------------- |
| S32            | BBQKees Gateway S32    | 2     | 18       | 23   | 5    | 0        |            |             |                |                              |
| E32            | BBQKees Gateway E32    | 2     | 4        | 5    | 17   | 33       | LAN8720    | 16          | 1              | input to GPIO0               |
| E32V2          | BBQKees Gateway E32 V2 | 2     | 14       | 4    | 5    | 34       | LAN8720    | 15          | 0              | output from GPIO0            |
| S32S3          | BBQKees Gateway S3     | 2     | 18       | 5    | 17   | 0        |            |             |                |                              |
| MH-ET          | MH-ET Live D1 Mini     | 2     | 18       | 23   | 5    | 0        |            |             |                |                              |
| NODEMCU        | NodeMCU 32S            | 2     | 18       | 23   | 5    | 0        |            |             |                |                              |
| LOLIN          | Lolin D32              | 2     | 18       | 17   | 16   | 0        |            |             |                |                              |
| OLIMEX         | Olimex ESP32-EVB       | 0     | 0        | 36   | 4    | 34       | LAN8720    | -1          | 0              | input to GPIO0               |
| OLIMEXPOE      | Olimex ESP32-POE       | 0     | 0        | 36   | 4    | 34       | LAN8720    | 12          | 0              | output from GPIO17, inverted |
| C3MINI         | Lolin C3 Mini          | 7     | 1        | 4    | 5    | 9        |            |             |                |                              |
| S2MINI         | Lolin S2 Mini          | 15    | 7        | 11   | 12   | 0        |            |             |                |                              |
| S3MINI         | Liligo S3              | 17    | 18       | 8    | 5    | 0        |            |             |                |                              |

For configuring a custom board, enable `Developer mode` first. Choosing `Custom` will show the following additional settings to manually configure the GPIOs to match your own board. You can also select `Custom` at any time to display the current board profile settings, without saving.

_Custom board Settings:_

- **Rx GPIO**. This is the GPIO pin the Rx signal is assigned to. By default this is GPIO 23 but it can be almost any free pin. Connect this GPIO pin to the RX port on the EMS interface board.
- **Tx GPIO**. This is the GPIO pin the Tx signal is assigned to. By default this is GPIO 5 but it can be almost any free pin. Connect this GPIO pin to the TX port on the EMS interface board.
- **Button GPIO**. This is the GPIO pin the button is assigned to. It's a pull-up. The button is used for different functions. A single click does nothing. A double click clears the WiFi settings so EMS-ESP falls back to its Access Point. Holding it for 3 seconds and releasing restarts EMS-ESP. Holding it for 9.5 seconds does a factory reset: the LED flashes yellow for 5 seconds, then all settings are erased and EMS-ESP restarts. Restart and factory reset do nothing if factory reset is disabled in the settings.
- **Temperature GPIO**. This is the pin where any external temperature sensors are attached. The Dallas chips DS1822, DS18S20, DS18B20, DS1825 are supported including their parasite varieties and can also be daisy-chained onto a single line, up to 100 sensors.
- **LED GPIO**. This is the pin for the LED, defaulted to the onboard LED on the ESP dev board.
- **Eth PHY Type**. This is type of Ethernet chip used.

:::note
On ESP32 development boards there are often also pins marked RX and TX. However, these are usually connected to the USB chip and cannot be used for the EMS interface circuit.
:::

- **EMS Tx Mode**. Tx Mode is the mode in which EMS-ESP sends telegrams on the EMS bus. Choose the mode that works best for your system and watch for Tx errors in the Web Dashboard and `show ems` in the Console. Changing the value has immediate effect.
  - `EMS` is the default for EMS1.0 systems but also compatible with most other bus protocols.
  - `EMS+` is designed to work better for EMS2.0/EMS+ systems.
  - `HT3` for Heatronics3 used primarily by Junkers.
  - `Hardware` uses the internal ESP's hardware to send out the telegram. Telegrams are sent immediately. It is the fastest and most efficient method but works only on some systems.
  - `Auto` checks the received bus telegrams to find the best timing of `EMS`, `EMS+`, or `HT3`.
- **EMS Bus ID**. The EMS-ESP can simulate multiple devices. Keep to the default `Gateway 2 (0x49)` unless using more than one EMS gateways/interface board or have conflicts with other EMS devices. It's important to note the Service Key (0x0B) that is used as the default up until EMS-ESP version 3.8.1 will also be used by certified service/maintenance engineers when servicing your heating systems and could cause conflicts. Make sure you power-down EMS-ESP before any maintenance or change the EMS bus ID before they arrive or they will not be able to connect and service your heating system.
- **Enable Read only mode**. This disables any outgoing Tx write commands to the EMS bus, essentially putting EMS-ESP into listening mode. However Tx is needed to detect EMS devices (as it sends out a Version command). If you want to explicitly put EMS-ESP into a read-only/sniffer mode use `set tx_mode 0` from the console.
- **Hide LED**. Turns off the LED when in normal operating mode. The LED is still shown when booting or when there are connection issues.
- **Underclock CPU speed**. Under-clocks the ESP to 160Mhz, saving on power, heat and prolonging the lifespan of the chip at the cost of performance and response time. A reboot of EMS-ESP is required.

### Special Functions

- **Developer Mode** will enable advanced features in the WebUI, like the Read command from the System Log and configuring a custom board.
- **Start boiler with forced heating off**.
- **Disable remote on missing room temperature**. This is a safety feature to prevent the boiler from starting when the simulated room temperature sensor is missing or not working.
- **Enable Shower Timer**. Enable to time how long the hot water runs for and it will send out an MQTT message with the duration. The timer starts after a minimal of 2 minutes running time.
- **Enable Shower Alert**. This is somewhat experimental and may not work on all boilers. After 7 minutes (configurable) running the hot water it will send out a warning by sending cold water for 10 seconds (also configurable). The boiler goes into test mode to perform this operation so use with caution!

## Network Setup

The Network page allows you to connect EMS-ESP to your home network. You can choose between WiFi and Ethernet if the hardware board support this. Note WiFi must be 2.4GHz/WPA2. It will not connect to a 5GHz WifFi access point.

### CORS (Cross-Origin Resource Sharing)

CORS, when enabled adds new HTTP headers to each Web request to allow the Web API to make `fetch` and `XMLHttpRequest` requests across different domains. It disables the pre-flight check which follows the same-origin policy by default. See [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS) for more details. There is also a "CORS unblock" browser addon that works the same way.

Enable this function when running in VPNs or you have other servers (like Grafana) running on other domains that are making calls to EMS-ESP's API.

## MQTT Setup

- **Broker Address**. Use the IP address, not a FQDN.
- **Port**. The default is 1883 and 8883 for SSL.
- **Enable TLS** encrypts the connection to the broker. **Check the broker with** a CA certificate or the SHA-1 fingerprint of the broker's certificate, so EMS-ESP only connects to your broker. See [Securing your gateway](Securing.md#mqtt).
- **Base**. All topics are prefixed with the `Base` so this is important. Make sure this is unique when using more than one EMS-ESP with the same broker.
- **Client ID**. This is used internally to identify EMS-ESP with the broker and is optional. Note MQTT topics will be postfixed with the hostname (default `ems-esp`) and not the client ID. Use when having multiple devices.
- **Username** and **Password** are optional but recommended for security. By default Mosquitto MQTT broker requires a username/password so pay attention if using the Home Assistant Add-On here.
- **Set Clean Session**. Creates a non-persistent session when enabled. Default and recommended setting is disabled to keep it disabled when using home automation systems.
- **QoS**. Quality of Service, 0, 1 or 2. 0 is the default and suitable for more scenarios. A value of 1 will give a guarantee that the message has been sent, but will create slightly more network traffic and overhead.
- **Always set Retain Flag**. Enable if you want to persist all the messages on the MQTT broker. Default is disabled.
- **Formatting**. The `Nested` option will group all the device data into a single MQTT topic by using embedded JSON objects such as `dhw` in `boiler_data`, `hc1` in `thermostat_data` etc. `As individual topics` will split this into separate MQTT topics without grouping, so MQTT topics will become `boiler_data` and `boiler_data_dhw`, `thermostat_data` and `thermostat_data_hc1` and so on. The same applies to the Analog and Temperature sensors. The default is nested.
- **Publish command output to a 'response' topic'**. This takes the output from an API command and publishes the result in a topic called `response`.
- **Publish single value topics on change**. This option will immediately publish the topic and payload for each operation and only available when MQTT Discovery is disabled.
- **Enable MQTT Discovery** enables the integration using MQTT Discovery, fully supported with Home Assistant and partially with Domoticz.
  - **Discovery type**. Choose between "Home Assistant" and two protocols for "Domoticz". `Domoticz (latest)` will use Numbers, Switches, Select and other modern types, while `Domoticz` will just use Sensors for everything and also remove any templating conditions.
  - **Entity ID format**: There are 3 options. The first `single instance, long names` uses the older `< v3.5` format. The default and recommended setting for all new installs is the 2nd option called `Single instance, short name` which uses the EMS-ESP device entity name, which is fixed and can be seen in the `Settings->Customization` page. The last option must be used when running more than one version of the EMS-ESP firmware as it makes each unique by prefixing all MQTT topics with the base name.
  - **Input Number Format**: (HA only) Select box or slider mode. Sliders will only be used for number entities with a range less than 100.
- **Publish Intervals**. This section is per device and sets how frequently an MQTT message is sent. When set to 0 EMS-ESP will send data automatically when there is a noticeable change, which could be within a few seconds.

## NTP Setup

- The default **NTP Server** is `time.google.com`. This can be changed to a local NTP server or a specific one, such as `pool.ntp.org`.
- The default **Time Zone** is "Europe/Amsterdam". This can be changed to any of the [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones) time zones.

## Managing Users and Roles

The Users page allows you to create additional users for the WebUI and the Telnet console. A new install only has the `admin` user with password `admin`, and from 3.10.0 that factory password must be changed before the WebUI can be used. Admin users can change settings, guest users can only view values.

Integrations such as Home Assistant, Node-RED or scripts that call the `/api` use an API key instead of a user. Create one in **Settings > Security > API Keys**: a "Read" key can read values, a "Read and Write" key can also change values and settings. See [Securing your gateway](Securing.md#passwords-and-accounts).

![Web](/media/screenshot/web_users.png)

## Customizing Entities

The Customization page shows all registered entities and allows to exclude commands and values from publishing via MQTT/API or remove them from WebUI pages. The Devices and Dashboard only show entities with value while the Customization module will show all of them. If an entity has no value then it is supported by EMS-ESP, but not by your boiler/thermostat/etc and will not be published or visible to any integrations like Home Assistant.

![Web](/media/screenshot/web_customizations.png)

## Profiles, Alerts and Spot Price

From **3.10.0** the Modules menu also has:

- [**Profiles**](Profiles) — named multi-write actions (Web UI, API, MQTT, Scheduler)
- [**Alerts**](Alerts) — threshold notifications (email, MQTT, webhook; not the hardware Alert Module)
- [**Spot Price**](Spot-Price) — day-ahead electricity prices that apply a Profile from ordered scenarios (off by default)

## Sensors, Scheduler and Custom Entities

These have their own pages:

- <span id="adding-analog-and-temperature-sensors">[Analog and Temperature Sensors](Sensors)</span>
- <span id="scheduling-actions">[Scheduler](Scheduler)</span>
- <span id="adding-custom-entities">[Custom Entities](Custom-Entities)</span>
