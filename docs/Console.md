---
id: Console
title: Console Access
description: Access the EMS-ESP console via Telnet, USB Serial or the WebUI for advanced monitoring and command execution
---

# Console

The console shows what happens on the EMS bus, in MQTT and in EMS-ESP itself, and lets you run commands. It behaves like a Unix/Linux shell. There are three ways to open it:

| | Telnet | USB serial | WebUI |
| --- | --- | --- | --- |
| Where | port 23 | 115200 baud, press `CTRL-D` to open it | **System Log** page |
| Before you start | Turn on **Enable Telnet Console** in the [Application Settings](Configuring) | Connect a USB cable | Turn on **Developer Mode** in the [Application Settings](Configuring#advanced) |
| Sign in | With a WebUI user, when you connect | Not needed. Use `su` for admin rights | Only for WebUI admins |

## Telnet

Use a telnet client such as [PuTTY](https://www.putty.org/), or the one in your operating system, for example on [Windows](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/telnet).

From 3.10.0:

- Telnet is off by default on new installs. Existing installs keep their setting.
- You sign in with the username and password of a WebUI user, within 60 seconds. Admins get admin rights straight away.
- After too many failed logins you have to wait before you can try again.

At most two people can be connected at the same time, and a session closes after 10 minutes without input. Telnet isn't encrypted, so only use it on a network you trust. See [Securing](Securing).

## USB Serial

Connect EMS-ESP to a computer with a USB cable, open the serial port at 115200 baud and press `CTRL-D`.

You can use the commands that don't need admin rights straight away. For the others, type `su`. From 3.10.0 it asks for the username and password of a WebUI admin. Before 3.10.0 it asked for the `su` password, which was `ems-esp-neo` by default. That password and the `passwd` command no longer exist.

## WebUI

From 3.10.0, admins can type console commands at the bottom of the **System Log** page. You always have admin rights here, so there is no `su`. Separate several commands with `;`, for example `show ems; show mqtt`. `log` has no lasting effect here: use the log level on the page itself. Telegrams from `watch` appear in the log.

Commands that ask for more input, `set admin password` and `set wifi password`, don't work here. Use telnet or USB serial for those.

## Admin Rights \{#admin-rights\}

The prompt shows whether you have admin rights: `#` if you do, `$` if you don't. `help` only lists the commands you can use.

## Commands

### For everyone

| Command | What it does |
| --- | --- |
| `help` | Lists the available commands |
| `exit` | Closes the console |
| `log [level]` | Sets the log level of this console session, or shows it if you leave out the level. See [Log Levels](#log-levels) |
| `show` or `show system` | Shows the system information |
| `show devices` | Lists the EMS devices |
| `show log` | Shows the last log messages |
| `show ems` | Shows the state of the EMS bus |
| `show values` | Shows the values of all devices and sensors |
| `show mqtt` | Shows the state of MQTT |
| `show commands` | Lists everything you can use with `call` |
| `watch [off \| on \| raw \| unknown] [ID]` | Shows incoming telegrams. See [Monitoring the EMS traffic](#monitoring-the-ems-traffic) |
| `su` | Gives you admin rights. Only on USB serial |

### For admins

| Command | What it does |
| --- | --- |
| `call [device] [command] [data] [id]` | Runs a command, for example to change a value. See [Commands](Commands) |
| `read <device ID> <type ID> [offset] [length]` | Requests a telegram from a device. The IDs are hexadecimal, the offset and length decimal |
| `show users` | Lists the users and whether they are admins |
| `scan` | Clears the list of EMS devices and detects them again |
| `restart [partition name]` | Restarts EMS-ESP, from another partition if you give its name |
| `wifi reconnect` | Reconnects to the network |
| `set admin password` | Changes the password of the user `admin`, or adds that user if it doesn't exist. This signs `admin` out everywhere |
| `set hostname <name>` | Changes the hostname and reconnects to the network |
| `set wifi ssid <name>` | Changes the WiFi network and reconnects |
| `set wifi password` | Changes the WiFi password and reconnects |
| `set board_profile <name>` | Changes the board profile and **restarts EMS-ESP**. A wrong profile can stop the EMS bus or Ethernet from working |
| `set bus_id <device ID>` | Changes the EMS bus ID of EMS-ESP: `0A`, `0B`, `0D`, `0E`, `0F` or `49` to `4D` |
| `set tx_mode <n>` | Changes the Tx Mode |

## Log Levels

From least to most output, the levels are `off`, `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, `debug`, `trace` and `all`.

- `log debug` helps when a command or action doesn't do what you expect.
- `log all` also shows all telegrams.

The level only applies to this session. Telnet starts at `info` each time you connect.

## Keys

These work on telnet and USB serial. Not every terminal program passes on the function keys.

| Key | What it does |
| --- | --- |
| `TAB` | Completes the command |
| Up and down arrow | Go through the previous commands |
| `CTRL-U` or `CTRL-C` | Clears the line |
| `CTRL-W` | Deletes the last word |
| `CTRL-D` | Closes the console |
| `F1` | `help` |
| `F2` | `show values` |
| `F3`, `F4`, `F5` | `log notice`, `log info`, `log debug` |
| `F6`, `F7`, `F8` | `watch off`, `watch on`, `watch raw` |
| `F9` | `call system info` |
| `F10` | `call system settings` |
| `F11` | Fills in `call system send "0B "`, so you can type the rest of a raw telegram to send |
| `F12` | `log debug; watch raw` |

## Examples

### Calling a command to change values

`call` needs admin rights. This sets the thermostat temperature to 20 degrees:

```sh
ems-esp:# call thermostat seltemp 20
```

To read the value, leave out the number:

```sh
ems-esp:# call thermostat seltemp
```

`call thermostat commands` lists all commands of the thermostat.

### Showing device values

```sh
ems-esp:$ show values
```

### Monitoring the EMS traffic

Use `watch` to see the EMS telegrams as they come in:

| Command | What it shows |
| --- | --- |
| `watch on` | All telegrams, decoded and without the CRC byte |
| `watch on <ID>` or `watch <ID>` | Only telegrams that match this ID |
| `watch raw` | The raw bytes as sent on the EMS bus, including the CRC byte |
| `watch raw <ID>` | The raw bytes of telegrams that match this ID |
| `watch unknown` | Only telegrams that EMS-ESP doesn't know yet |
| `watch off` | Stops watching |

The ID is a hexadecimal device ID, such as `08` for the boiler, or a telegram type ID.

![Console](/media/screenshot/console3.png)
