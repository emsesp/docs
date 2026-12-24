---
id: Commands
title: Commands and API Reference
description: Complete command reference for controlling EMS-ESP via Console, MQTT, and REST API
---

# Commands

EMS-ESP has a command API which can be used to read and write the values of EMS devices and to run commands.

You can send commands in 3 ways:

- via the [**Console**](#console) using Telnet or Serial
- via [**HTTP**](#http) using RESTful API calls
- via [**MQTT**](#mqtt) via topics and their payloads

## Definitions

:::info[Important Definitions]

- `<device>` is the short name. It can be:
  - an EMS device: `boiler` `thermostat` `mixer` `solar` `heatpump` `heatsource` `ventilation` `gateway` `switch` `water` `pool` `connect` `alert` `extension`
  - `system` for EMS-ESP itself
  - `temperaturesensor` for the Dallas temperature sensors
  - `analogsensor` for the [analog sensors](Sensors)
  - `custom` for the [Custom Entities](Custom-Entities)
  - `scheduler`, `commands`, `profiles` and `price` for the [Scheduler](Scheduler), your own Commands, [Profiles](Profiles) and the [Spot Price](Spot-Price)
- `<command>` is the name of either
  - a generic command, or
  - an EMS device entity, also referred to as an `<entity>`. See the [Supported Devices](All-Entities) page for the complete list
- `<id>` is an optional identifier and has different meanings depending on the context
- `<circuit>` is optional and selects a circuit of the device: `hc1` to `hc8` (heating), `dhw1` to `dhw10` (hot water), `hs1` to `hs16` (heat source), `ahs1` (alternative heat source) or `src1` to `src16` (source). It goes in front of the entity, for example `hc2/seltemp`
- `<data>` is the value to write. It is either a single value (integer, float, string or boolean) or a JSON object with these keys:
  - **"cmd"** is the `<command>`. You can also use **"entity"**
  - **"value"** is the value: a text in quotes, a number or a boolean. You can also use **"data"**
  - **"hc"**, **"dhw"**, **"hs"**, **"ahs"** and **"src"** hold the number of the circuit, for example `"hc":2`. A number outside the range is refused. The old key `"wwc"` is ignored, so use `"dhw"`
  - **"id"** is the `<id>`

- A boolean value can be written in many forms:
  - True: "TRUE", "yes", true, "true", "on", 1
  - False: "FALSE", "no", false, "false", "off", 0
- The API key authenticates HTTP requests. Create one in the WebUI's `Settings->Security->API Keys` page: a "Read" key can read values and run Commands that guests may run, a "Read and Write" key can also change values and settings. Send it in the HTTP header as `"Authorization: Bearer {API_KEY}"`. From 3.10.0 every call to `/api` needs it, including reads.

:::

## Console

- Commands can be executed using the `call` command
- You need to be admin to use the `call` command. On telnet, sign in as an admin user. On the serial console, enter `su` first. See [Admin Rights](Console#admin-rights)
- For a list of all available commands use `show commands`
- The syntax is `call <device> <command> [data] [id]`
- For a complete list of commands use `call <device> commands`

For more information on how to use the Telnet Console see the [**Console**](Console) section.

## HTTP

Things to note:

- The REST API follows the [OpenAPI Specification](https://github.com/OAI/OpenAPI-Specification)
- The URL path always starts with `http://<hostname>/api/`
- `<hostname>` is either an IP address or the mDNS name, which default is `ems-esp.local`
- Every call needs an API key, created in the WebUI's Security->API Keys, in the HTTP header like `"Authorization: Bearer {API_KEY}"`. Calls without one get HTTP 401. Changing values or settings needs a "Read and Write" key
- To look at a value in a browser, open its address, for example `http://ems-esp.local/api/boiler/curflowtemp`, and sign in with your EMS-ESP username and password when the browser asks. This only reads values, also for admins. Tools that only support a username and password can use an API key as the password, with any username, for example `http://user:emsesp_...@ems-esp.local/api/boiler`. The key keeps its rights there, except in a browser, where it only reads
- With HTTP POST commands an HTTP body may be required. This can be in the form of either plain text or as a JSON object `<data>`, the Content-Type-header has to be set to `application/json` in both cases.
- EMS-ESP itself only supports HTTP, not HTTPS
- For a complete list of commands use `http://<hostname>/api/<device>/commands`
- The old v2 style GET calls still work: `http://<hostname>/api?device=<device>&cmd=<cmd>&data=<value>&id=<id>`. This is the only way to send a value with a GET

In the tables below, **Read** means that any API key works. **Read and Write** means that the key needs that access.

If a call fails, the HTTP status tells you why. In most cases the response also has a `message`:

| status | meaning                                                                                                                     |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| `400`  | the value or command is not valid, for example a number outside the range of the entity                                     |
| `401`  | there is no valid API key, or the key only has "Read" access                                                                |
| `403`  | a web page on another address made the call. Allow it with [CORS](Configuring) in the network settings                      |
| `404`  | the device or entity doesn't exist, or has no value yet                                                                     |
| `429`  | too many writes. See [Limit how often values are written](Securing#limit-how-often-values-are-written)                       |

If you write the same value to the same entity again within a minute, EMS-ESP skips it when the device still has that value. You still get status 200.

### Reading and Writing EMS Device information

The URL path is `http://<hostname>/api/<device>/`

| endpoint             | HTTP method | action                                                         | API key        | post body |
| -------------------- | ----------- | -------------------------------------------------------------- | -------------- | --------- |
| `info`               | `GET`       | outputs all values with their full names                       | Read           |           |
| blank or `values`    | `GET`       | outputs all values with their short names                      | Read           |           |
| `commands`           | `GET`       | lists the available commands                                   | Read           |           |
| `entities`           | `GET`       | lists all enabled entities                                     | Read           |           |
| `metrics`            | `GET`       | outputs the values for [Prometheus](Prometheus)                | Read           |           |
| `<entity>`           | `GET`       | outputs the details of an entity                               | Read           |           |
| `<entity>/value`     | `GET`       | outputs only the value of an entity                            | Read           |           |
| `<circuit>/<entity>` | `GET`       | the same for a specific circuit, for example `hc2/seltemp`     | Read           |           |
| `<entity>`           | `POST`      | changes the value of an entity                                 | Read and Write | `<data>`  |
| `<circuit>/<entity>` | `POST`      | the same for a specific circuit                                | Read and Write | `<data>`  |

Examples:

| URL                                               | post body                                                    | action                                                                           |
| ------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `http://ems-esp.local/api/thermostat/seltemp`     | `22`                                                         | sets the selected room temperature of the master thermostat on heating circuit 1 |
| `http://ems-esp.local/api/thermostat/hc2/seltemp` | `{"data":22}`                                                | sets the selected room temperature of the master thermostat on heating circuit 2 |
| `http://ems-esp.local/api/thermostat/mode`        | `'auto'`                                                     | sets the thermostat mode to auto for heating circuit 1                           |
| `http://ems-esp.local/api/thermostat`             | `{"cmd":"mode", "data":"auto"}`                              | sets the thermostat mode to auto for heating circuit 1                           |
| `http://ems-esp.local/api/thermostat`             | `{"cmd":"seltemp", "data":23, "hc":3}`                        | sets the selected room temperature to 23 degrees for heating circuit 3           |
| `http://ems-esp.local/api/thermostat/hc2`         | `{"cmd":"seltemp", "data":20.5}`                              | sets the selected room temperature to 20.5 degrees for heating circuit 2         |
| `http://ems-esp.local/api`                        | `{"device":"thermostat", "cmd":"seltemp", "data":23, "hc":3}` | sets the selected room temperature of the master thermostat on heating circuit 3 |

### Fetching and writing to custom entities

The URL path is `http://<hostname>/api/custom/`

| endpoint             | HTTP method | action                                                   | API key        | post body |
| -------------------- | ----------- | -------------------------------------------------------- | -------------- | --------- |
| blank or `info`      | `GET`       | outputs all custom entities and their values             | Read           |           |
| `commands`           | `GET`       | lists the available custom entity commands               | Read           |           |
| `<name>`             | `GET`       | outputs the details of a custom entity                   | Read           |           |
| `<name>/<attribute>` | `GET`       | outputs an attribute of a custom entity                  | Read           |           |
| `<name>`             | `POST`      | changes the value of a custom entity                     | Read and Write | `<data>`  |

### Fetching Temperature Sensor information

The URL path is `http://<hostname>/api/temperaturesensor/`

| endpoint       | HTTP method | action                                                 | API key |
| -------------- | ----------- | ------------------------------------------------------ | ------- |
| blank          | `GET`       | outputs the names and readings of the sensors          | Read    |
| `info`         | `GET`       | outputs all details of the sensors                     | Read    |
| `<name>`       | `GET`       | outputs the details of a sensor                        | Read    |
| `<name>/value` | `GET`       | outputs only the value of a sensor                     | Read    |

### Controlling the Analog Sensors

The URL path is `http://<hostname>/api/analogsensor/`

| endpoint   | HTTP method | action                                                                    | API key        | post body                      |
| ---------- | ----------- | ------------------------------------------------------------------------- | -------------- | ------------------------------ |
| blank      | `GET`       | outputs the names and readings of the sensors                             | Read           |                                |
| `info`     | `GET`       | outputs all details of the sensors                                        | Read           |                                |
| `<name>`   | `GET`       | outputs the details of a sensor                                           | Read           |                                |
| `commands` | `GET`       | lists the available commands                                              | Read           |                                |
| `setvalue` | `POST`      | sets a counter or output. For a counter, `+` or `-` in front adds or subtracts | Read and Write | `{"value":<val>, "id":<gpio>}` |
| `<name>`   | `POST`      | the same, using the name of the sensor                                    | Read and Write | `{"value":<val>}`              |

### Commands, Profiles, Scheduler and Spot Price

The URL path is `http://<hostname>/api/` followed by the endpoint

| endpoint           | HTTP method     | action                                                                    | API key        | post body                  |
| ------------------ | --------------- | ------------------------------------------------------------------------- | -------------- | -------------------------- |
| `commands`         | `GET`           | outputs your Commands and their values                                    | Read and Write |                            |
| `commands/<name>`  | `GET` or `POST` | **runs** the Command, with its stored value or the value you send         | Read and Write | `<data>`, optional         |
| `profiles`         | `GET`           | outputs your Profiles and their number of steps                           | Read           |                            |
| `profiles/info`    | `GET`           | outputs the details of your Profiles                                      | Read           |                            |
| `profiles/<name>`  | `GET` or `POST` | **runs** the Profile                                                      | Read and Write |                            |
| `scheduler`        | `GET`           | outputs the schedules and if they are active                              | Read           |                            |
| `scheduler/<name>` | `POST`          | turns a schedule on or off                                                | Read and Write | `<bool>`                   |
| `price`            | `GET`           | outputs the Spot Price values                                             | Read           |                            |

A "Read" key can also run a Command or Profile that has "Guests may run" turned on. It can't send its own value to a Command.

### System Commands

The URL path is `http://<hostname>/api/system/`

| endpoint                 | HTTP method     | action                                                                                               | API key        | post body                                                      |
| ------------------------ | --------------- | ---------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------- |
| blank, `info` or `values` | `GET`          | outputs the system information                                                                       | Read           |                                                                |
| `commands`               | `GET`           | lists the available system commands                                                                   | Read           |                                                                |
| `entities`               | `GET`           | outputs the details of all system values                                                             | Read           |                                                                |
| `metrics`                | `GET`           | outputs the system values for [Prometheus](Prometheus)                                               | Read           |                                                                |
| `response`               | `GET`           | outputs the last response, for example to `read`                                                     | Read           |                                                                |
| `history`                | `GET` or `POST` | outputs the [Energy History](Energy-History), by day or by month                                     | Read           | `day` or `month`, optional                                     |
| `history`                | `POST`          | leaves a day out of the Energy History or puts it back, or deletes the whole history                 | Read and Write | `exclude <yyyymmdd>` or `reset`                                |
| `message`                | `POST`          | sends a message to the log and MQTT. It can also be a calculation, as in the [Scheduler](Scheduler)  | Read           | `".."` or `{"value":"system/settings/locale"}`                 |
| `publish`                | `GET` or `POST` | publishes all values to MQTT, all values and the Home Assistant configuration (`ha`), or one device  | Read           | `ha` or `<device>`, optional                                   |
| `watch`                  | `POST`          | watches incoming telegrams                                                                           | Read           | `on`, `off`, `raw` or `<type ID (hex)>`                        |
| `fetch`                  | `GET` or `POST` | reads all values from the EMS devices again, or only those of one device                             | Read and Write | `boiler`, `thermostat`, `solar` or `mixer`, optional           |
| `read`                   | `POST`          | reads a telegram from an EMS device. The IDs are in hex, the offset and length are decimal           | Read and Write | `<device ID> <type ID> [offset] [length]`                      |
| `send`                   | `POST`          | sends a telegram to the EMS bus                                                                      | Read and Write | `"XX XX...XX"`                                                 |
| `txpause`                | `POST`          | pauses (`on`) or resumes (`off`) sending to the EMS bus                                              | Read and Write | `<bool>`                                                       |
| `sendmail`               | `POST`          | sends an email. What you leave out comes from the email settings. Not on 4MB boards without PSRAM    | Read and Write | `{"to":"..", "from":"..", "subject":"..", "body":".."}`       |
| `led`                    | `POST`          | flashes the LED, see below                                                                           | Read and Write | `[color]:[pattern]`                                            |
| `restart`                | `GET`           | restarts EMS-ESP                                                                                     | Read and Write |                                                                |
| `coredump`               | `GET`           | erases the [crash dump](Crashes)                                                                     | Read and Write |                                                                |
| `format`                 | `GET`           | **resets EMS-ESP to the factory settings and erases all your settings**, without asking first        | Read and Write |                                                                |
| `mqtt/enabled`           | `POST`          | turns MQTT on or off                                                                                 | Read and Write | `<bool>`                                                       |
| `ap/enabled`             | `POST`          | turns the Access Point on or off                                                                     | Read and Write | `<bool>`                                                       |
| `ntp/enabled`            | `POST`          | turns NTP on or off                                                                                  | Read and Write | `<bool>`                                                       |
| `syslog/enabled`         | `POST`          | turns Syslog on or off                                                                               | Read and Write | `<bool>`                                                       |
| `settings/analogenabled` | `POST`          | turns the analog sensors on or off                                                                   | Read and Write | `<bool>`                                                       |
| `settings/hideled`       | `POST`          | hides or shows the LED                                                                               | Read and Write | `<bool>`                                                       |
| `settings/showeralert`   | `POST`          | turns the shower alert on or off                                                                     | Read and Write | `<bool>`                                                       |
| `settings/showertimer`   | `POST`          | turns the shower timer on or off                                                                     | Read and Write | `<bool>`                                                       |

For `led`, the color is `white`, `red`, `green`, `blue`, `yellow`, `orange`, `cyan` or `pink`. The pattern is `blink1`, `blink2` or `blink3` for the number of flashes, for example `red:blink2`. The patterns `rgb` and `cpc` have their own colors, so use them without one.

### Examples

:::tip
In these examples the URL is `http://ems-esp.local/api/` but adjust to your actual hostname. Also change the API key to your own as described in the [Definitions](#definitions) section.
:::

#### ...via the command line

```bash
# GETs need an API key too, a "Read" key is enough
% curl http://ems-esp.local/api/thermostat/seltemp -H 'Authorization: Bearer emsesp_...'

# POSTs (with -d) that change a value need a "Read and Write" key
% curl http://ems-esp.local/api/thermostat/seltemp \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer emsesp_...' \
  -d '{ "value" : 22.5 }'

# GET to restart EMS-ESP, needs a "Read and Write" key
curl http://ems-esp.local/api/system/restart -H 'Authorization: Bearer emsesp_...'

# This example will get the system info, via a GET request
curl -X GET -H "Authorization: Bearer ${emsesp_token}" ${emsesp_url}/api/system/info

# This example will read type ID 1 from device ID 8 (both in hex)
curl -X POST \
    -H "Authorization: Bearer ${emsesp_token}" \
    -H "Content-Type: application/json" \
    -d '{"data":"8 1"}' \
    ${emsesp_url}/api/system/read
```

#### ...using a Python script

```python
import requests
import json

url = "http://ems-esp.local/api/thermostat/seltemp"
token = "emsesp_..."  # a "Read and Write" API key
body = json.dumps({ "value": 22.5 })
headers = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }

response = requests.post(url, headers=headers, data=body)

print(response.json())
```

## MQTT

MQTT uses the same format as the API, but with a few differences. For the **topic** the `<hostname>` is replaced with the MQTT Base name as defined in the Settings (default is `ems-esp`). The `<device>` follows the same names as listed at the top of this page. For example `ems-esp/thermostat/<entity>` or `ems-esp/custom/<name>`.

The MQTT **payload** is the same as the `<data>` as described above and used in the API, and can be a JSON object or a string.

What MQTT may do is set in the MQTT settings with "Commands Received Over MQTT": "Off, Only Read Values", "Change values and run commands" (the default) or "Everything, Also System Commands". `system/...` commands, such as `system/send` or `system/restart`, need "Everything, Also System Commands". A factory reset (`system/format`) and erasing the crash dump (`system/coredump`) are never accepted over MQTT. Publish commands without the retain flag; retained commands are ignored.

To get the result of a command, turn on **Publish command output to a `response` topic** in the MQTT settings. It is off by default. EMS-ESP then publishes values, answers and errors to the topic `ems-esp/response`.

Examples:

| topic                           | payload                                | action                                                                                 |
| ------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------- |
| `ems-esp/system/send`           | `XX XX...XX`                           | send raw ems-command (needs "Everything, Also System Commands")                        |
| `ems-esp/thermostat/seltemp`    |                                        | fetches the details of seltemp and publishes them to `ems-esp/response`, if turned on   |
| `ems-esp/thermostat/seltemp`    | `23`                                   | change the selected setpoint temperature to 23 degrees on the master thermostat on hc1 |
| `ems-esp/thermostat/mode`       | `auto`                                 | sets the thermostat mode to auto for hc1                                               |
| `ems-esp/thermostat`            | `{"cmd":"mode","value":"heat","hc":1}` | sets the thermostat mode to heat for hc1                                               |
| `ems-esp/custom/myCustomEntity` | `7`                                    | sets the value of the EMS-ESP Custom Entity named `myCustomEntity` to 7                |

### Publishing Commands

EMS-ESP listens to the topics of the EMS devices it has found, for example `boiler` and `thermostat`, and to those of the other [devices](#definitions) listed above.

Commands can be sent to EMS-ESP via these MQTT topics using the payload format:

```json
{"cmd":"<cmd>", "data":<data>, "id":<n>}
```

where

- `cmd` is one of the commands on this page and **_must_** be enclosed in quotes as a String. The key `entity` may also be used instead of `cmd`.
- `data` (or `value`) holds the value for the command, and can be either a String or numeric value.
- `id` is a generic number. For a circuit use `hc`, `dhw`, `hs`, `ahs` or `src` instead, for example `"hc":2`.

Some more examples:

| topic                             | payload                                   | action                                                           |
| --------------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| `ems-esp/boiler`                  | `{"cmd":"heatingactivated", "data":"on"}` | turn on heatingactivated in boiler                               |
| `ems-esp/boiler/heatingactivated` | `{"data":"on"}`                           | the same as the command above                                    |
| `ems-esp/boiler`                  | `{"cmd":"dhw.disinfecting", "data":"on"}` | turn on DHW disinfecting in boiler                               |

Check the System Log to see if EMS-ESP accepted the command.

The first command in the table above was valid and thus accepted:\
Topic:`ems-esp/boiler` Command/payload: `{"cmd":"heatingactivated", "data":"on"}`

```
[command] Called command boiler/heatingactivated (heating activated) with value on (by mqtt)
```

A command for something that doesn't exist is not accepted. EMS-ESP writes the reason to the log:\
Topic:`ems-esp/boiler` Command/payload: `{"cmd":"bogus", "data":"on"}`

```
[command] Command failed: no 'bogus' in boiler
[mqtt] MQTT command failed with error no 'bogus' in boiler (Not Found)
```

:::note
You can easily test the MQTT commands with [MQTT Explorer](https://www.mqtt-explorer.com). Just connect to the MQTT broker and publish the payload to the topic.
:::

Each value also has its own topic, such as `ems-esp/boiler/dhw/seltemp` and `ems-esp/thermostat/hc1/daytemp`. Without a circuit, `ems-esp/thermostat/daytemp` uses the first heating circuit.

You can also use MQTT to read a telegram. This needs "Everything, Also System Commands" and the `response` topic turned on in the MQTT settings. For example, send the payload `{"cmd":"send", "data":"0B 88 19 19 02"}` to `ems-esp/system`. EMS-ESP then publishes the answer to the topic `ems-esp/response`, for example `{"src":"08","dest":"0B","type":"19","offset":"19","data":"7D 00","value":32000}`.
