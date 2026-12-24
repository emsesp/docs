---
id: Custom-Entities
title: Custom Entities
description: Add your own entities that read or write values in a specific EMS telegram, or that store your own values
---

# Custom Entities

With Custom Entities you add your own entities to EMS-ESP. There are two kinds:

- **A value from an EMS telegram.** Use this when EMS-ESP doesn't support an entity yet, or to watch how a value changes when you adjust something on your EMS device.
- **Your own variable.** EMS-ESP stores the value, and you can use it in the [Scheduler](Scheduler), a [Profile](Profiles) or another system.

You find them under **Modules > Custom Entities**. From 3.10.0 only admins can open and change them.

## Adding an entity

Click **Add**, fill in the fields and save your changes on the page when you are done. To make a similar entity, open an existing one and click **Duplicate**.

These fields are the same for every entity:

| Field | Notes |
| --- | --- |
| Name | Required. Up to 19 letters, digits or `_`. Each name can be used once |
| Storage | Where the value comes from, see [below](#storage) |
| exclude from MQTT and API | Hides the entity from MQTT, Home Assistant, Prometheus, the Dashboard and the list of values in `/api/custom` |

### Storage

| Storage | The value | After a restart |
| --- | --- | --- |
| **EMS** | Is read from an EMS telegram | Is read again |
| **RAM** | Is your own variable | Goes back to the default value |
| **NVS** | Is your own variable | Is kept |

`RAM` and `NVS` entities have a **Default Value** and a **Unit**, and can always be changed. The value can be a number or a text. When you save changes on this page, the current value of a `RAM` entity becomes its new default. Use `RAM` for values that change often, because the memory behind `NVS` only takes a limited number of writes.

### Fields for EMS values \{#ems\}

| Field | Notes |
| --- | --- |
| Device ID | The device that sends the telegram, in hexadecimal, such as `0x08` for the boiler |
| Type ID | The type of the telegram, in hexadecimal, such as `0x18` |
| Offset | The position of the value in the telegram, from 0 to 255. The first data byte is 0 |
| Value Type | How to read the bytes, see [below](#types) |
| Factor | EMS-ESP multiplies the number in the telegram by this. Use `0.1` if 215 means 21.5 |
| Unit | The unit of the number, such as °C |
| Bit Mask | Only for `BOOL`, in hexadecimal: which bits of the byte to look at. For example, `0x01` is the lowest bit and `0x80` the highest |
| Bytes | Only for `RAW`: the number of bytes to read, from 1 to 255 |
| Writeable | Turn this on to be able to change the value. Read [Changing a value](#writing) first |

### Value types \{#types\}

| Type | Bytes | Values |
| --- | --- | --- |
| `BOOL` | 1 | On if any bit of the Bit Mask is set |
| `INT8` | 1 | -128 to 127 |
| `UINT8` | 1 | 0 to 255 |
| `INT16` | 2 | -32768 to 32767 |
| `UINT16` | 2 | 0 to 65535 |
| `UINT24` | 3 | 0 to 16777215 |
| `TIME` | 3 | The same as `UINT24`, for times and durations |
| `UINT32` | 4 | Positive numbers. You can write up to 16777215 |
| `RAW` | 1 to 255 | The bytes as hexadecimal text, such as `01 2A FF` |

Values of more than one byte have the highest byte first.

## Example: reading a temperature

This entity reads the current flow temperature from a boiler that sends telegram `0x18`. EMS-ESP already knows this value as `boiler/curflowtemp`, so you can check that both show the same.

| Field | Value |
| --- | --- |
| Name | `my_flowtemp` |
| Storage | `EMS` |
| Device ID | `0x08` |
| Type ID | `0x18` |
| Offset | `1` |
| Value Type | `UINT16` |
| Factor | `0.1` |
| Unit | °C |
| Writeable | off |

EMS-ESP requests the telegram itself if it isn't already reading it, about once a minute. It can take a moment before the first value appears.

## Finding an unknown value

A new heat pump, for example, may have features that EMS-ESP doesn't know yet. To find such a value:

1. Open the [Console](Console#monitoring-the-ems-traffic) and use `watch` to see the EMS telegrams.
2. Change the setting on the device or its thermostat, and look for the telegram and the byte that change with it.
3. Create a custom entity with that Device ID, Type ID and offset. Try the value type and factor until the value matches the device.
4. Ask for it to be added to EMS-ESP, so everyone can use it. [Troubleshooting](Troubleshooting#im-missing-certain-data-from-an-ems-device) explains what to include.

## Using an entity

| Where | How |
| --- | --- |
| WebUI | On the Dashboard |
| [API](Commands#fetching-and-writing-to-custom-entities) | `/api/custom` for all values, `/api/custom/<name>` for one entity |
| [MQTT](MQTT) | The values are published in the topic `custom_data`. Send a new value to `custom/<name>` |
| [Console](Console) | `call custom <name> <value>` |
| [Scheduler](Scheduler) | `custom/<name>` as a command, in a formula or condition, or as the entity of an On Change schedule |
| [Home Assistant](Home-Assistant) | With MQTT Discovery the entities are added to the device "ems-esp Custom Entities" |
| [Prometheus](Prometheus) | `/api/custom/metrics` |

The MQTT topics start with your base topic, which is `ems-esp` by default.

## Changing a value \{#writing\}

:::warning
Writing to a telegram you don't fully understand can change how your boiler or heat pump works, or cause a fault. You do this at your own risk. Create the entity without **Writeable** first and check that the value is right.
:::

- **Numbers:** write the value as you see it. EMS-ESP divides it by the factor, and refuses a value that doesn't fit the value type.
- **`BOOL`:** EMS-ESP writes the whole byte: the Bit Mask for on and `0` for off. **The other bits in that byte are cleared**, so only use this if they aren't used for something else.
- **`RAW`:** write hexadecimal bytes separated by spaces or commas, such as `01 2A FF`. More bytes than set in **Bytes** are refused.

After writing, EMS-ESP reads the value back from the device. If the old value returns, the device didn't accept the change.

Many devices store settings in memory that only takes a limited number of writes. Don't let an automation change such a value all the time.
