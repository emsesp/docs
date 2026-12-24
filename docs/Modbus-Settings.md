---
id: Modbus-Settings
title: Modbus Settings
description: Configuration options for enabling and customizing EMS-ESP Modbus/TCP functionality
---
# Modbus Settings

Turn on **Enable Modbus** in **Settings > Application**, under Services. EMS-ESP starts the Modbus server when you save, without a restart.

Modbus needs a board with PSRAM. It is not included in the firmware for 4MB boards.

## Configurable options

| Option name | Description | Default value |
| --- | --- | --- |
| Port | The port the Modbus server runs on | 502 |
| Max Clients | The maximum number of clients that can be connected, up to 50 | 10 |
| Timeout | After how many seconds without a request EMS-ESP closes a connection, from 100 to 20000 | 300 |
