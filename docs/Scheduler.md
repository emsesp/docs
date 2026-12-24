---
id: Scheduler
title: Scheduler
description: Run commands on a schedule, on a change or on a condition, and call other systems over HTTP
---

# Scheduler

Use the scheduler to call commands at specific intervals. A schedule can also run a [Profile](Profiles) instead of a Command (`"target": "profile"`). A few examples:

- set the hot water temperature to a higher value in the morning and evening
- do a periodic system restart each week (although you shouldn't need to!) using `system/restart` in the Command field
- send a message to the log and mqtt using the Command `system/message`
- use in combination with a custom 'ram' entity to fetch data via another API like `{"url":"http://server.tld/path/file", "key":"nameofkey"}` and using this as a condition in the scheduler
- send data to an external API, via a RESTful HTTP POST command, for example `{"url":"http://192.168.0.100/cm?cmnd=power"} == {"power":"off"}`
- use to call a Home Assistant script or service when a condition is triggered, e.g. `{ "url":"http://<ha ip>/api/services/script/my_script", "header":{"authorization":"Bearer <ha key>", "Content-Type":"application/json"} }`

:::warning[Using HTTPS in scheduler commands]
HTTPS is only supported on the ESP32 and ESP32-S3 variants with PSRAM when using with `url` to an external endpoint. The https will fall back to using http and may report an error.
:::

When creating a scheduler entry, the `name` is optional but it's useful to assign a name and then you can control it via a command (enable/disable) and see the status in the MQTT topic `scheduler_data`.

![Web](/media/screenshot/web_scheduler.png)

The scheduler can also be used to periodically set values based on another entity value, or even a user-defined custom entity (variable). For example to set the flow temperature of the boiler every minute based on a user managed entity which is controlled externally (e.g. in Home Assistant) it would look like:

![Web](/media/screenshot/web_scheduler_custom.png)
![Web](/media/screenshot/web_scheduler_flowtemp.png)

## Conditions

Introduced in **version 3.7**, the Scheduler has been extended to support conditional statements and formulas that can be used in the `Command` and/or `Value` fields for Timer, On Change and Condition types.

Conditions have a strict syntax (see below) and are evaluated every 10 seconds. The condition is only executed when the condition changes from false to true. This is powerful new feature and allows, for example, to set a schedule based on a condition or set a value based on a condition.

Pay attention to the following rules:

- a condition has to be a logic value `0` or `1`, the condition is `true` only for `1`, an arithmetic result `1` is also interpreted as `true`
  schedule command executed for `3 > 2, 3 - 2`
  schedule command not executed for `3 < 2`, `3 + 2`
- spaces are not needed, but makes the formula more readable
- EMS-ESP values are accessed `<device>/<entity>` or `<device>/<entity>/value`. The `<entity>` may contain additional prefixes like `<hc2>`.
- The user's Boolean Format (`0/1`, `off/on`, `OFF/ON`, or `false/true`) and Enum Format (value/index) Settings are used when evaluating bool and enums. Check the right value before setting a schedule by querying the API directly. For example go to `http://ems-esp.local/api/thermostat` to see if building is "medium", then create the rule with `thermostat/building == medium`.
- strings containing special characters have to be quoted. e.g. `boiler/pumpmode == "delta-P2"`, to avoid a calculation error on delta minus P2.
- all strings are converted to lowercase (before v3.7.2)
- commands followed by a divider (`/`) have to be set in parenthesis e.g. `(boiler/seltemp)/2`
- condition command is only executed on a change of the condition from `false` to `true`. If the condition stays true, the command is not repeated
- a command Value can also be a formula
- allowed operations:
  - arithmetic: `+` `-` `*` `/` `%`
  - functions: `round` `abs` `int` `exp` `log` `sqrt` `pow`, `hex`
  - logic: `==` `!=` `<=` `>=` `<` `>` `&&` `||`
  - prefix: `!` (not) and `-` (negation)
  - conditional operations: `<cond1> ? <expr1> : <expr2>` Examples:
    - (allowed before v3.7.2) `<cond> ? 5 + <expr1> : 5 + <expr2>`
    - (allowed since v3.7.2) `5 + (<cond> ? <expr1> : <expr2>)` and cascaded conditions `<cond1> ? <cond2> ? <expr1> : <expr2> : <cond3> ? <expr3> : <expr4>`

An On Change trigger is a list of entities using the format `<device>/<entity>`, for example `boiler/outdoortemp custom/setpoint`.
As entities never change at the same time using logical operations here like `&&` aren't useful. Note, using `system` as the `<device>` is not supported.

![Web](/media/screenshot/web_conditions_1.png)

![Web](/media/screenshot/web_conditions_2.png)

## HTTP/HTTPS requests

POSTing or GETing data via HTTP/HTTPS requests can be used by sending a JSON object as the Scheduler Command or Value.

Use the notation `{"url":"<url>", ["header":"<header>"], ["method":"<method>"], ["key":"<key>"], ["keys":"<keys>"]}`,

`url` is the URL of the endpoint to fetch or post to in the form `http://server.tld/path/file` and mandatory. Both HTTP and HTTPS are supported.

`header` is by default `{"content-type":application/json"}` when the Scheduler `Value` is a JSON object, otherwise set to `{"content-type":"text/plain"}`. It can be overridden with a custom header or to include a token like `{"content-type":"application/json", "token":"mytoken"}` in the header.

`method` is by default `GET` but can be overridden with the `POST`, `PUT`, `DELETE` or `PATCH` method. If the Scheduler `Value` is a JSON object it will automatically be set to `POST` when sending the data.

`key` and `keys` can be used to extract specific JSON objects from the returned payload when performing a GET request.

### Examples:

### Fetching the latest EMS-ESP versions and saving it in a Custom Entity field

Command: `custom/latest_version`
Value: `{"url":"https://emsesp.org/versions.json"}`

`latest_version` is the name of the Custom Entity to save the latest EMS-ESP version to, as a RAM-value.

### Send the contents of a Custom Entity to the Pushover notification service

Command: `{"url":"https://api.pushover.net/1/messages.json"}`
Value: `{"user":"<user id>", "token":"<token>", "message":custom/<name>}`

This uses the [Pushover](https://pushover.net) API to send a message to the Pushover notification service.

`<name>` is the name of the Custom Entity of the message to send.

### Reading the state of a Tasmota plug (GET)

Value: `{"url":"http://<tasmota IP>/cm?cmnd=Power", "key":"POWER"}`

### To see if a Tasmota plug is on or off (GET)

Value: `{"url":"http://<tasmota IP>/cm?cmnd=power", "key":"power"} == off`
or `{"url":"http://<tasmota IP>/cm?cmnd=power"} == {"power":"off"}`

### Setting the power state of a Tasmota plug (GET)

Command: `{"url":"http://<tasmota IP>/cm?cmnd=power%20on"}`

### Setting a Shelly relay on (GET)

Command: `{"url":"http://<shelly IP>/relais/0?turn=on"}`
