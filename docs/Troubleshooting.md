---
id: Troubleshooting
title: Troubleshooting Guide
description: Solutions to common EMS-ESP problems including installation, connection, and configuration issues
---
# Troubleshooting

Below are responses to some common problems.

## Firmware Installation issues

### Unable to upload via the Web interface

If you see "Upload failed: wrong file type or a firmware for another board", check that the firmware file matches your board and ESP32 chip. See [how the firmware files are named](Installing#how-the-firmware-binary-files-are-named).

If the file is correct, the firmware may be too large for the partition, for example when you upgrade from 3.6.5 to 3.7.0. In that case [flash it over USB](Installing#manual-flashing-the-firmware).

From 3.10.0, firmware that isn't an official EMS-ESP build asks before it installs. See [Official and custom builds](Upgrading#official-and-custom-builds).

### The old firmware is back after an update

From 3.10.0, if new firmware crashes or loses power in its first 2 minutes, EMS-ESP can go back to the previous version. This only works if the 3.10.0 bootloader is installed. See [Firmware rollback](Upgrading#firmware-rollback).

### Web Interface shows old data or errors in browser after an update

This is caused by the browser caching the old files. To fix this, clear the browser cache and reload the page. CTRL-R or CMD-R or F5 on most browsers.

### EMS-ESP fails to connect to a hidden WiFi network

Some WiFi routers (e.g. Unifi) have a known issue with hidden networks and the ESP32. Enter the name of the network as the SSID, and the MAC address of the access point as the BSSID, in **Settings > Network**.

## Stability

### EMS-ESP can not connect to the WiFi

EMS-ESP only connects to 2.4GHz WiFi networks. If it can't connect, it starts its own access point, unless you turned that off:

1. Connect to the WiFi network `ems-esp` and open `http://192.168.4.1` in a browser.
2. Check the WiFi settings in **Settings > Network**.
3. Once EMS-ESP is connected, open `http://ems-esp` or `http://ems-esp.local`, or look up its IP address in your router.

If you can't reach the access point, double click the button on the gateway. This clears the WiFi name, so EMS-ESP starts the access point.

On boards with Ethernet, EMS-ESP tries Ethernet first and uses WiFi if there is no Ethernet connection.

### The LED is constantly flashing

The LED repeats a short set of flashes when something isn't connected. A plain LED shows the same number of flashes without the colours.

| Flashes | Meaning | What to do |
| --- | --- | --- |
| One blue | No connection to the EMS bus | Check the cable, the EMS Tx Mode and the board profile. See [EMS Bus is not connecting](#ems-bus-is-not-connecting) |
| Two red | No network connection | See [EMS-ESP can not connect to the WiFi](#ems-esp-can-not-connect-to-the-wifi) |
| Two red, one blue | No EMS bus and no network | Normal for the first few seconds after a restart. If it keeps going, check the board profile |
| Fast yellow | The button was held long enough for a factory reset | All settings are erased after 5 seconds |

See [the status LED](Getting-Started#the-status-led) for more details.

### EMS-ESP often restarts

A healthy gateway/interface board running EMS-ESP should run happily for long periods without spontaneous restarts so, if yours is restarting by itself at random intervals, then something's not right.

Record how often it crashes and whether there is any relation to activity on the network (e.g. wifi or mqtt reconnecting) or something incoming/outgoing to one of the EMS devices. A good way to spot this is to use Home Assistant or simple MQTT Explorer to watch the system up time.

The **Status** page shows the reason for the last restart, for example a crash, a watchdog or a brownout. A brownout points to a power problem. After a crash, see [What to do when EMS-ESP crashes](Crashes).

From 3.10.0, EMS-ESP restarts itself if it has been stuck for about 2 minutes. The System Log then shows `Restarted because the main loop was stuck`.

Things to check:

#### It may be power related

- Power down the gateway and check wiring connections are secure. Check that the ESP32, DC-DC converter and any jumpers on the gateway are securely seated onto their connectors.
- Try powering the gateway from the ESP32's USB socket (check the [wiki](https://bbqkees-electronics.nl/wiki/) for how to do this on your particular gateway model). If the restarts stop, then you've got a problem with the external power source (BUS or service jack) or the DC-DC converter inside the gateway.
- If on WiFi, try a lower **Tx Power** in **Settings > Network**, for example about 10 dBm, and see if that helps.

#### It may be memory related

The ESP32 has very limited RAM, split between run-time stack and the heap. The heap can quickly become fragmented reducing the maximum size of a buffer, and we use A LOT of buffers to prepare all that lovely JSON files for sending to MQTT and populating the Web pages. When the ESP32 runs out of available it will simply restart itself. Things to check:

- Go to **Status > Hardware** and look at the Heap. If there is little free memory, turn off services you don't use, such as mDNS and SysLog, one by one and see if that helps. Below 60KB of free memory (including PSRAM) EMS-ESP stops publishing to MQTT and logs `Publish failed: low memory`.
- On boards with PSRAM, set the **Max Buffer Size** in **Status > System Log** to its lowest value (25). Boards without PSRAM adjust it themselves.
- Each network protocol (Ethernet, WiFi, Access Point) uses memory. If you only use Ethernet, leave the WiFi SSID blank.
- If you have many EMS entities use the Customizations page and set any unused entities (shown by having a blank value) to "remove from memory".

#### It could be code related

- Go to **Status > System Log** and set the **Log Level** to `INFO`, which is the default. After a restart, one of the first messages is `Last system reset reason`.
- If none of the above works, try to capture the log just before it crashes (SysLog is good for this) and report it as described in [Reporting a crash](Crashes#reporting-a-crash).

### EMS-ESP becomes unresponsive

If the EMS-ESP becomes unresponsive and you cannot access the WebUI, follow these steps:

- Check your network router to see if ems-esp is still active. If you're running a Mesh of WiFi Access Points it may have been roamed to a new location or switched WiFi channels. The work-around for this is to set a BSSID in EMS-ESP (WiFI only).
- Look at the on-board LED, if you haven't disabled it. If the LED is flashing or solid it means EMS-ESP is still running.
- Next check the EMS-ESP services. Can you access the [Console](Console) with telnet on port 23, if you turned that on? Are MQTT messages still being sent, if enabled?
- If you're using the Ethernet port, do you see the LED on the port flashing showing traffic in and out?
- If EMS-ESP has restarted itself, check the reason for the last restart. See [above](#ems-esp-often-restarts).
- Attach the board to a computer via USB, without restarting on powering down EMS-ESP and access the Serial console to see if there are any errors.
- Lastly, log a GitHub issue with the [Support Information](Support) and details of your setup.

### You forgot the admin password

If there is another admin user, sign in to the WebUI as that user and change the password in **Settings > Security > Users**.

If there isn't, from 3.10.0 you have to erase all settings and set up EMS-ESP again:

- Do a [factory reset](FAQ#how-to-factory-reset-ems-esp) with the button on the gateway.
- If there is no button, or factory reset is disabled, erase the flash over USB with `esptool erase-flash` and then [flash the firmware again](Installing#manual-flashing-the-firmware).

The console can't help here, because `su` also needs the password of an admin user.

Before 3.10.0 you can still set a new password in the [Console](Console), if you know the `su` password (`ems-esp-neo` unless you changed it):

```sh
ems-esp:$ su
ems-esp:# set admin password
```

## EMS Data and Connectivity

### Not all EMS devices are recognized

Try another **EMS Tx Mode** in **Settings > Application**. The default is `Auto`, which chooses between `EMS`, `EMS+` and `HT3`. You can also choose one yourself: `EMS` for older EMS1.0 systems, `EMS+` for EMS2 and EMS+ systems, and `HT3` for Junkers/Worcester with the Heatronics protocol. `Hardware` only works on some systems. See [EMS Bus](Configuring#ems-bus).

If you have EMS devices that may not yet be supported by EMS-ESP then use `scan` from the [Console](Console) to find out their details and then post an enhancement issue on GitHub. You need [admin rights](Console#admin-rights) for this. For example:

```sh
ems-esp:# scan
000+00:01:41.034 N 1: [emsesp] Unrecognized EMS device (deviceID 0x08, productID 123). Please report on GitHub.
ems-esp:#
```

If you want to see the EMS data streaming in, use the `watch` command. See [Console](Console#monitoring-the-ems-traffic).

### I'm missing certain data from an EMS device

If data is missing then this is where we need your help to expand our database. Try and locate which telegram could contain the data by making the change on the device (e.g. boiler or thermostat) with EMS-ESP running and looking at the System Log in Trace mode to spot which commands are being sent and what the new values are from incoming telegrams.

When you have located the telegram, find the offset and use the `Custom Entities` page in the WebUI to create a new entity which you can then test. Pay attention to the Unit of Measure. Then take a screenshot of this screen and post it to a new GitHub issue, along with a suitable 'long' name and a 'short' name in English and your native language, which will allow us to quickly implement it in the code.

Note that not all EMS devices allow their data to be published on the EMS bus, for example the smart thermostats like the Nefit Easy and Buderus Easy Control CT200 which only transmits the current room and setpoint temperatures as read-only attributes.

See this article on [Decoding EMS Telegrams](FAQ#what-is-an-ems-telegram) for more information.

### Many Rx errors

A few incomplete telegrams are normal and harmless, because EMS-ESP waits for the next broadcast or fetches the telegram again. From 3.10.0 they only show in the log at trace level. If more than 5% are incomplete, the log shows the warning `Poor EMS bus Rx quality`. This can be due to interference on the line, inadequate power or a wrong Tx Mode. Try:

- a different Tx Mode, for example switch between EMS+ and EMS.
- powering the EMS-ESP by USB or service-jack. We've seen examples where a noisy or failing DC supply can cause RX Fail or incomplete telegrams and trying USB power (check how to switch to USB powering in the [BBQKees wiki](https://bbqkees-electronics.nl/wiki/)) can help track this down.
- removing disruptions on the bus line from emc, reflections, other units. Connect the EMS-ESP to another device on the bus. In general a previously unconnected bus-out on a devices like MM100 is better than a split connection on an already used connector.

### EMS Bus is not connecting

If you're using the EMS wires, on some systems the order is important. Try switching them!

A BBQKees Gateway is DCE, and the ESP32s are DTE so you have to connect TX(esp)-TX(gateway) and RX-RX. TX on the ESP32 is sending data, TX on gateway is the input for sending data to the ems-bus. Note a crossed (nullmodem) connection is only used for DTE-DTE connections.

The most common wiring mistake though is that when people connect the interface board to an ESP32 module, they connect it to the pins marked TX and RX on the ESP32 module. If you're unsure which pins to use, go to **Settings > Application**, select the board profile for your board and then select `Custom` to see its default GPIOs. `Custom` is only shown when **Developer Mode** is on.

### Changing a value on an EMS Device doesn't work

If you notice that setting/writing an EMS device value has no effect then from the WebUI set the System Log level to DEBUG and repeat the action, noticing any errors or warnings in the System Log. For a more thorough analysis use the [Console](Console) with [admin rights](Console#admin-rights), type `log debug` and then repeat the action using the `call` command. Post the output to a new GitHub issue as described in the [Support Section](Support).

Note on some systems with for example a gateway or controller attached, any change will be reset or overwritten. This is just the behavior of the other master controllers and not much we can do about it.

### Changing a value works at first, but is then reset to its original value

It may occur in some scenarios that EMS changes will be overwritten or ignored by another connected EMS device. For example when using `heatingactivated` to turn off the heating. A solution here is to turn on `boiler/heatingoff`. EMS-ESP then sends 0 as the flow temperature every minute. See [Force Heating Off](Special-Functions#force-heating-off).

Certain boilers with manual temperature knobs/dials will override any EMS-ESP settings. To change a temperature value via EMS-ESP make sure the value you are sending is less than what the boiler is physically set to via the dial. The boiler will reset itself to the dialed in value every 2 minutes so use EMS-ESP's Scheduler to reset the temperature value automatically every minute.

### Incorrect values are shown from a specific device

If you notice that certain values are displayed incorrectly, either in the WebUI, Console or MQTT then please help us correct this by logging a GitHub issue, along with the expected value. When asked to provide debug information, go to the [Console](Console), make sure you have [admin rights](Console#admin-rights) and type

```sh
ems-esp:# log trace
```

and then either a `read` or `watch`, e.g. `read 21 2D8` to show all the data from HC2 on a Mixing MM100.

## Temperature Sensors \{#temperature-sensors\}

### Unusual sensor readings

If you're seeing unusual Dallas sensor readings (crazy negative temperatures, sudden spikes in readings etc.) check the following:

- Wiring to the JST connector on the gateway.
- That you're in the right powering mode for your application : parasitic or non-parasitic
- Whether powering from USB fixes the issue (the [wiki](https://bbqkees-electronics.nl/wiki/) explains how to switch to/from USB power for your model of gateway). If it does, this might suggest a problem with power to the gateway from the BUS or service jack connectors.

## MQTT

### Messages are not always coming in via MQTT

If you're noticing that MQTT messages are failing to arrive at the MQTT broker/server try:

- Check the EMS-ESP logs for errors. If you see "low memory" errors then read [It may be memory related](#it-may-be-memory-related) to see how you reduce memory usage
- Check the MQTT broker for errors. You may have incorrect credentials or duplicate Client IDs causing a connection conflict
- Set the EMS-ESP System log level to ALL (via Web or Console) and monitor the traffic
- Use the [Console](Console) with [admin rights](Console#admin-rights) to force a publish and see what happens: `log debug`, then `call system publish`
- Increase the **Publish Intervals** in **Settings > MQTT**. Perhaps there are too many messages and the queue is flooded
- If it still fails, run a local copy of the MQTT mosquitto broker and monitor the output like:
  - download the latest version of Mosquitto from `https://mosquitto.org/download/`
  - create a new `mosquitto.conf` file or update an existing with just:

  ```yaml
  listener 1883
  allow_anonymous true
  ```

  - run with the -v flag so you see all the verbose messages, e.g. on Windows its:

  ```txt
  "C:\Program Files\mosquitto\mosquitto.exe" -v -c "C:\Program Files\mosquitto\mosquitto.conf"
  ```

  Note, running with allow_anonymous true is not recommended for production environments.

### Commands sent via MQTT are not working

From 3.10.0:

- Commands published with the retain flag are ignored. The log shows `Ignoring retained command`. Publish them without the retain flag.
- System commands, such as a restart, are off by default. Change **Commands received over MQTT** in **Settings > MQTT** if you need them. See [Securing](Securing).

Use the [Console](Console) with [admin rights](Console#admin-rights) to manually test the commands, with logging on. For example if changing the thermostat temperature is not working try:

```sh
ems-esp:# log debug
ems-esp:# call thermostat seltemp 15
```

The console then shows which telegrams are sent, and any errors. If you see errors, create a GitHub issue (see [Support](Support)).

### Integration with Home Assistant breaks when MQTT broker restarts

The integration with Home Assistant uses MQTT Discovery which are 'retained' topics in the MQTT broker. If the MQTT service stops and restarts and the MQTT server is not saving the topics in a database then these messages will obviously be lost and the integration with Home Assistant removed. To solve this add persistence to your MQTT service. For example using Mosquitto a `.conf` file would look like:

```
listener 1883
allow_anonymous false
persistence true
persistence_location /mosquitto/data/
log_dest file /mosquitto/log/mosquitto.log
```

To read up more on this visit [this article](https://pagefault.blog/2020/02/05/how-to-set-up-persistent-storage-for-mosquitto-mqtt-broker).

An alternative option without persistence on the MQTT server is to let EMS-ESP publish the Home Assistant topics again. It does this each time it connects to the broker. To do it yourself, type `call system publish ha` in the [Console](Console).

## API

### Calls to /api are refused

From 3.10.0 every call to `/api` needs an API key, also to read values. Create one in **Settings > Security > API Keys** and send it in the `Authorization` header. See [Commands](Commands#http), and [Upgrading](Upgrading#home-assistant) for Home Assistant.

A web page on another address, such as your own dashboard, also needs [CORS](Configuring#cors-cross-origin-resource-sharing).

## Home Assistant

### HA is showing errors like _"Received message on illegal discovery topic"_ or _"Template variable warning: 'dict object' has no attribute..."_

This could happen when either upgrading from an earlier EMS-ESP version and some of the device entity names may have changed. Use a tool like MQTTExplorer to remove all the `homeassistant/*/ems-esp/*` topics from your MQTT broker and restart EMS-ESP.

### HA has duplicate entities, prefixed with \_2

See swa72's fix [here](https://github.com/swa72/home-assistant/blob/main/README-mqtt.md).

### HA has messed up the names of my entities

This happens, when HA make changes to MQTT Discovery. There's a nice tool called [homeassistant-entity-renamer](https://github.com/saladpanda/homeassistant-entity-renamer) that can help you fix this.

## Specific EMS settings

### Thermostat Date/Time

EMS-ESP can keep the clock of the thermostat right. Turn on NTP and **Set the Thermostat Clock** in **Settings > NTP**. From 3.10.0 this is off by default on new installs. EMS-ESP then corrects the clock when it is more than 15 seconds off.

To set the clock yourself, write a value to `thermostat/datetime`:

```
NTP
dd.mm.yyyy-hh:mm
dd.mm.yyyy-hh:mm:ss
dd.mm.yyyy-hh:mm:ss-day(0-6)-dst(0/1)
```

- `NTP` uses the time of EMS-ESP.
- If you leave out the day of the week and daylight saving time, EMS-ESP works them out. If you do enter the day, Monday is 0 and Sunday is 6.
- Daylight saving time should match the setting on your thermostat.
