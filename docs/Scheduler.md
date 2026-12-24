---
id: Scheduler
title: Scheduler
description: Run commands on a schedule, on a change or on a condition, and call other systems over HTTP
---

# Scheduler

The Scheduler runs a Command or a [Profile](Profiles) for you: at a set time, at a regular interval, when a value changes or when a condition becomes true. A few examples:

- set the hot water temperature higher in the morning and evening
- set the flow temperature every minute, based on another value
- send a message to the log and MQTT when something happens
- fetch a value from another system, or switch a smart plug or a Home Assistant script

You find it under **Modules > Scheduler**. From 3.10.0 only admins can open and change it.

## Creating a schedule

A schedule doesn't contain the command itself. You first create a Command, and then a schedule that runs it.

### 1. Create the Command

Go to **Modules > Commands** and click **Add**.

| Field | Example | Notes |
| --- | --- | --- |
| Name | `night_mode` | Up to 19 letters, digits or `_`. Each name can be used once |
| Command | `thermostat/hc1/mode` | What to run: `<device>/<entity>`, a [system command](Commands#system-commands) such as `system/restart`, or a [web request](#http) |
| Value | `night` | The value to write. It can also be a [formula](#formulas). Leave it empty if the command needs no value |
| Guests may run this command | off | Only for running it by hand or with a "Read" API key. A schedule doesn't need it (from 3.10.0) |

You can use the same Command in several schedules, and also run it yourself from the WebUI, the Console, the API or MQTT.

To write several values at once, create a [Profile](Profiles) instead.

### 2. Create the schedule

Go to **Modules > Scheduler** and click **Add**.

| Field | Notes |
| --- | --- |
| Type | When to run: **Schedule**, **Timer**, **On Change** or **Condition**, see [below](#types) |
| Target | **Command** or **Profile** (from 3.10.0), and then the one to run |
| Name | Required. Up to 19 letters, digits or `_`. Each name can be used once |
| Active | A new schedule is off until you turn this on |

Save your changes on the page when you are done.

:::note[Upgrading from before 3.9]
Before 3.9 the command and value were part of the schedule. When you upgrade, EMS-ESP creates a Command for each schedule, with the same name. The type "Immediate" no longer exists: use the run button on the Commands page.
:::

## When a schedule runs \{#types\}

| Type | Runs | Example |
| --- | --- | --- |
| **Schedule** | At a time on the days you choose. From 3.10.0 you can also limit it to certain months and to one day of the month | Every Monday at `06:30`, or only on the 1st of November |
| **Timer** | Again and again, with this many hours and minutes in between | `00:10` runs every 10 minutes |
| **On Change** | When the value of one entity changes | `boiler/outdoortemp` |
| **Condition** | When a [condition](#conditions) becomes true | `boiler/outdoortemp < 0` |

Good to know:

- Nothing runs in the first minute after EMS-ESP starts.
- A **Schedule** needs the correct time, so turn on NTP. If you choose days of the week and a day of the month, both must match.
- A **Timer** counts from when EMS-ESP started, not from the clock. `01:00` runs every hour, but not on the hour.
- A **Timer** of `00:00` runs only once, about a minute after EMS-ESP starts. If the command fails, it's tried again a few times.
- From 3.10.0, EMS-ESP skips a write if the same value was sent to the same entity less than 55 seconds ago. A timer of `00:01` isn't affected.

### On Change

Enter one entity as `<device>/<entity>`, for example `boiler/outdoortemp`, `thermostat/hc1/seltemp`, `temperaturesensor/<name>`, `analogsensor/<name>` or `custom/<name>`. Values of `system` can't be used here.

:::warning[Only one entity from 3.8.3]
Older versions accepted a list of entities. From 3.8.3 a schedule with a list never runs, and you don't get a message about it. Create one schedule for each entity instead. They can all run the same Command.
:::

## Turning a schedule on and off

Use the switch on the Scheduler page, or its name:

- API: send `on` or `off` to `scheduler/<name>`, see [Commands](Commands#commands-profiles-scheduler-and-spot-price)
- MQTT: publish `on` or `off` to `<base>/scheduler/<name>`
- Console: `call scheduler <name> off`

The state is published in the MQTT topic `scheduler_data`. With [Home Assistant](Home-Assistant) discovery turned on, each schedule is also a switch in Home Assistant.

## Conditions

A condition is checked every 10 seconds. The command runs when the result changes to true. It doesn't run again while the condition stays true, only after it has been false first.

- The result must be exactly `1`. So `3 > 2` and `3 - 2` run the command, `3 < 2` and `3 + 2` don't.
- After a restart, or after saving the Scheduler page, a condition that is already true runs again.
- If an entity in the condition doesn't exist, the command doesn't run.

Some examples:

- `boiler/outdoortemp < 0`
- `thermostat/building == medium`
- `boiler/pumpmode == "delta-P2"`
- `solar/cylbottomtemp > (temperaturesensor/boiler_backflow + 4) && boiler/outdoortemp < 10`

## Formulas

You can use formulas in a condition and in the Value of a Command. For example, this Command sets the flow temperature from the outdoor temperature and your own [custom entity](Custom-Entities) `seltemp`. Run it with a Timer of `00:01`:

- Command: `boiler/selflowtemp`
- Value: `(custom/seltemp - boiler/outdoortemp) * 2.8 + 5`

### Entities and text

- Write an entity as `<device>/<entity>`, with the circuit in front of the entity if it has one, for example `thermostat/hc2/seltemp`.
- Put an entity in brackets if a `/` follows it: `(boiler/seltemp)/2`.
- Put text in quotes if it contains spaces, digits or punctuation: `"delta-P2"`, `"Heating is off!"`. A single word such as `medium` doesn't need quotes.
- `==` and `!=` ignore upper and lower case.
- On/off values and lists follow the Boolean Format and Enum Format under **Settings > Application**. If the format is `1/0`, compare with `1` and not with `on`. The [API](Commands#http) shows you the exact value.

### Operations

| Kind | Operations |
| --- | --- |
| Arithmetic | `+` `-` `*` `/` `%` (remainder) `^` (power, `2^3` is 8) |
| Compare | `==` `!=` `<` `<=` `>` `>=` |
| Logic | `&&` (and) `\|\|` (or) `!` (not) |
| Choice | `<condition> ? <value if true> : <value if false>` |

`&&` and `||` have the same priority and are worked out from left to right, so use brackets when you mix them.

You can put a choice in brackets inside a formula, `5 + (<condition> ? <value> : <value>)`, and inside another choice.

| Function | Result | Example |
| --- | --- | --- |
| `round` | Rounds to a whole number | `round(2.6)` is 3 |
| `int` | Removes the decimals | `int(2.6)` is 2 |
| `abs` | Removes the minus sign | `abs(-5)` is 5 |
| `sqrt` | Square root | `sqrt(9)` is 3 |
| `pow` | Square. Use `^` for other powers | `pow(3)` is 9 |
| `exp` | e to the power of the number | `exp(0)` is 1 |
| `ln` | Natural logarithm | `ln(1)` is 0 |
| `log` | Logarithm with base 10 | `log(100)` is 2 |
| `hex` | Turns a hexadecimal text into a number | `hex("ff")` is 255 |
| `tohex` | Turns a number into a hexadecimal text | `tohex(255)` is FF |
| `rnd` | Random number between 0 and the number | `rnd(10)` |

## HTTP/HTTPS requests \{#http\}

EMS-ESP can call other systems. Write the request as JSON:

`{"url":"<url>", "method":"<method>", "header":{<headers>}, "key":"<key>"}`

Only `url` is required.

- In the **Command** field, the request is sent and the answer is ignored. If the Command also has a Value, that is sent as the body.
- In the **Value** field or in a condition, the request is replaced by its answer.

| Key | Notes |
| --- | --- |
| `url` | Starts with `http://` or `https://`. You can use entities after the `?` |
| `method` | `GET` (default) or `POST`. A request with a body is always sent as `POST`. Other methods aren't supported |
| `header` | For example `{"Authorization":"Bearer <token>"}`. For a `POST`, the content type is set to JSON if the body starts with `{`, and otherwise to plain text, unless you set it here |
| `key` | Takes one value from a JSON answer, for example `"key":"POWER"`. Upper and lower case matter |
| `keys` | The same for a value deeper in the answer, for example `"keys":["stable","version"]`. Use a number for a position in a list, starting at 0 |

:::warning[Before you use web requests]

- Only the answer 200 counts as success. Anything else, also 201 or 204, gives a warning in the log.
- HTTPS certificates aren't checked, so the connection is encrypted but EMS-ESP can't tell if it's talking to the right server. HTTPS also needs more free memory, which can be a problem on boards without PSRAM.
- A request in a condition is sent every 10 seconds, and EMS-ESP waits for the answer. Only use it with a fast server in your own network. Otherwise, fetch the value into a custom entity with a Timer and use that entity in the condition.

:::

### Examples

#### Save the latest EMS-ESP version in a custom entity

- Command: `custom/latest_version`
- Value: `{"url":"https://emsesp.org/versions.json", "keys":["stable","version"]}`

`latest_version` is the name of a [custom entity](Custom-Entities) that is stored in RAM.

#### Send a notification with Pushover

- Command: `{"url":"https://api.pushover.net/1/messages.json"}`
- Value: `{"user":"<user id>", "token":"<token>", "message":custom/<name>}`

`<name>` is the custom entity that contains the message. See [Pushover](https://pushover.net) for the user ID and token.

#### Run a Home Assistant script

- Command: `{"url":"http://<HA IP>:8123/api/services/script/my_script", "method":"POST", "header":{"Authorization":"Bearer <HA token>", "Content-Type":"application/json"}}`

#### Check if a Tasmota plug is off

- Condition: `{"url":"http://<Tasmota IP>/cm?cmnd=Power", "key":"POWER"} == off`

#### Turn a Tasmota plug on

- Command: `{"url":"http://<Tasmota IP>/cm?cmnd=power%20on"}`

#### Turn a Shelly relay on

- Command: `{"url":"http://<Shelly IP>/relay/0?turn=on"}`
