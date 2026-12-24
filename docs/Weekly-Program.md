---
id: Weekly-Program
title: Weekly Program
description: View and edit the weekly heating, hot water and circulation program of your thermostat from EMS-ESP
---

# Weekly Program

The weekly program is the time program stored in your thermostat: when the heating is on comfort, eco or off, for each day of the week. EMS-ESP shows it in the Web UI and lets you change it there.

This is not the [Scheduler](Scheduler), which runs commands from EMS-ESP itself.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## Supported thermostats

| Thermostat | In EMS-ESP |
| --- | --- |
| UI800, RC300, RC310, BC400 | view and edit |
| RC200, CW100, CR120, CR50 | view only, heating circuit |

## Web UI

The **Time Program** card shows the week for each heating circuit, for hot water and for the circulation pump.

- **Edit a day**: tap a day to change its switch times. A day has up to 6, in steps of 15 minutes. You need to be an admin.
- **Program A and B**: a heating circuit can have two programs. The active one is marked, and you can edit both. Use the button on the card to switch to the other one.
- **Hot water and circulation**: you can only edit these when they run on their own program. Otherwise the card shows them for viewing.

After a restart, EMS-ESP first reads the programs from the thermostat. This happens in the background, so the card can take a few minutes to fill.

## Overriding the program

When a temporary room temperature is set, the heating circuit card shows it with the time of the next switch point, for example "Set to 21° until 22:00". Click **Stop** to go back to the program. This works on the thermostats that can also be edited.

## API and MQTT

To read the whole week as JSON:

| Program | Path |
| --- | --- |
| Heating circuit 1 | `/api/thermostat/hc1/switchprogram` |
| Hot water | `/api/thermostat/dhw/switchprogram` |
| Circulation pump | `/api/thermostat/dhw/circswitchprogram` |

For a heating circuit, the value `1` returns program A and `2` returns program B. Without a value you get the active one.

To change one switch time, write to `thermostat/hc1/switchtime`. Give the day, the number of the switch time (0 to 5), the time and the level. The second line clears it again:

```text
mo 1 18:00 eco
mo 1 not_set
```

The levels are `off`, `eco`, `eco+`, `comfort` and `on`. If the program uses temperatures instead of levels, give a temperature such as `21.0`. See [Commands and API](Commands) for how to send commands.
