---
id: Modbus
title: Modbus Integration
description: Access EMS-ESP entities using Modbus/TCP protocol for industrial automation systems
---

# Modbus

The Modbus connector lets you read and write entities using the Modbus/TCP protocol. It needs a board with PSRAM. See [Settings](Modbus-Settings.md)
on how to enable and configure it.

:::warning
Modbus has no login and no encryption. Anyone on your network who can reach the Modbus port can read and change values. Only turn it on if you use it, and never make the port reachable from the internet. See [Securing your gateway](Securing).
:::

## EMS Entity / Modbus Register Mapping

This document refers to the device issuing a Modbus request as the _client_ (formerly known as a _Modbus master_) and to
the device listening and fulfilling the requests, i.e. EMS-ESP, as the _server_ (formerly known as a _Modbus slave_).

EMS-ESP creates a Modbus server for each device connected to the EMS bus, including EMS-ESP itself. Each server is
addressed with a numeric identifier representing the device type. See [Server Unit Identifiers](Modbus-Server-IDs.md)
for a list of all possible server IDs.

A server organizes all entities of the device it represents in blocks that correspond to the entity tags (e.g. `hc1` for
the first heating circuit). The entities are addressed with an offset within the register block. See
[Register Blocks](Modbus-Register-Blocks.md) for a list of all block offsets.

All values are stored in one or more registers.

- Each Modbus register contains a 16 bit value.
- Numeric values are stored as 16 or 32 bit integers, in one or two registers. Values in two registers have the high word
  first. Values that can be negative (`int8` and `int16`) are stored as signed 16 bit integers.
- Many numbers have a scale factor, defined separately for each device and entity. Multiply the value you read by the
  scale factor. When you write, divide the value by it first. For example, with a scale factor of 1/10 a register value
  of 215 means 21.5.
- Booleans are stored in a single register as 0 or 1.
- Enums are stored in a single register as the number of the option, starting at 0.
- Strings are null terminated and stored with two characters per register.

See [Entity/Register Mapping](Modbus-Entity-Registers.md) for a list of all register offsets, data types and scale
factors.

:::tip[Example]
A Modbus client wants to read the target flow temperature of the second heating circuit (hc2) of a thermostat of type RC310.

1. The table [Server IDs](Modbus-Server-IDs.md) shows that the unit identifier of a thermostat is `7`.
2. The table [Register Blocks](Modbus-Register-Blocks.md) shows that the offset for HC2 is 2000.
3. In [Entity/Register Mapping](Modbus-Entity-Registers.md), look for the thermostat "RC3*0, Moduline 3000/1010H, CW400, Sense II, HPC410". The row `hc1.targetflowtemp` shows register offset 19, register count 1 and scale factor 1. The list only shows the first circuit, and the offset is the same for the others.

So the register address is 2000 + 19 = 2019. The client reads one register at address 2019 from unit ID `7`. The scale factor is 1, so the value is the temperature in °C.
:::

Register addresses start at 0, as they are sent in the Modbus request. Some programs show the first register as 1, 30001 or 40001. In that case, add 1 to the address.

## Register addresses after an update

From 3.10.0 a register keeps its address when EMS-ESP is updated. New entities get new addresses, and addresses of removed entities are not used again.

3.10.0 uses the same addresses as 3.9.1. If you upgrade from an older version, check all the addresses you use against the [Entity/Register Mapping](Modbus-Entity-Registers.md), because many have moved.

If an address ever has to change, `REGISTER_MAP_VERSION` in the [system server](Modbus-System-Server.md) goes up. Your Modbus client can read this value and stop if it isn't the one you expect.

## The SYSTEM server

EMS-ESP assigns a special unit identifier, `1`, to a server that provides general information about EMS-ESP. The
system server registers are documented [here](Modbus-System-Server.md).

## Reading and Writing Entity values

The following Modbus function codes are implemented:

- `READ_HOLD_REGISTER` (`0x03`)
- `READ_INPUT_REGISTER` (`0x04`)
- `WRITE_HOLD_REGISTER` (`0x06`)
- `WRITE_MULT_REGISTERS` (`0x10`)

The Modbus connector supports reading and writing of a single entity per request. Reading or writing multiple entities,
even if mapped to consecutive registers, is not supported. However, a single entity that is mapped to multiple registers
must be read or written in a single request.

If you have more than one device of the same type, such as two mixers, they share one unit identifier. EMS-ESP uses the first device that has a value for the entity.

### Errors

| Code | Name | Cause |
| --- | --- | --- |
| `02` | Illegal data address | There is no entity at this address, or the number of registers is not the register count of the entity |
| `03` | Illegal data value | The write was refused, for example because the value is out of range or the entity can't be changed |
| `04` | Server device failure | The entity has no value, or the device isn't there |
| `06` | Server device busy | There were too many writes, and **Refuse writes over the limit** is on. See [Limit how often values are written](Securing#limit-how-often-values-are-written) |

The [System Log](Console#log-levels) shows more details.

In read-only mode EMS-ESP accepts a write without an error, but doesn't send it to the device.

## Update register mappings (for developers)

After adding or modifying EMS entities the register mapping also needs to be updated. It is stored in the file `src/core/modbus_entity_parameters.hpp`, which contains the tag type, register offset and number of registers for each entity.

To update the register mapping, run this command from the EMS-ESP root folder. It needs [PlatformIO](https://docs.platformio.org/en/latest/core/installation/index.html):

```sh
pio run -e build_modbus -t clean -t build
```

It builds EMS-ESP for your computer, lists all entities and updates the mapping. Existing entities keep their registers, and new entities are added at the end of their block.

To list the registers that were moved, removed or added since a release, run:

```sh
python3 ./scripts/modbus_register_diff.py v3.9.1 src/core/modbus_entity_parameters.hpp
```

To update `docs/dump_entities.csv` and the Modbus pages in the `docs` folder, run:

```sh
pio run -e build_standalone -t clean -t build
```

:::note

    The size of string entities is not known to EMS-ESP at runtime. So in case you add a new string entity you must
    also add the size of the string field to variable `string_sizes` in `scripts/update_modbus_registers.py` which maps entity short names to string sizes.

:::
