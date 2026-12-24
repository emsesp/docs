---
id: Energy-History
title: Energy History
description: Day, month and year bars of the energy, COP and gas use of your heating, recorded by the gateway itself
---

# Energy History

EMS-ESP records the energy counters of your boiler or heat pump every day at midnight and shows them as day, month and year bars in the Web UI. The history is stored on the gateway, so it needs no internet and no Home Assistant.

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

## What you see

The history is part of the **Energy Use** card in the Web UI. Which tabs there are depends on the counters your system reports:

- **Heat pump**: electricity and heat for heating and hot water, with the COP per day. Heat pumps that have cooled also get a **Cooling** tab with the EER.
- **Gas boiler**: a **Gas** tab with the values of the gas meter. Without a gas meter, it uses the energy calculated by EMS-ESP, which needs the nominal power to be set.

**Today** and the running month are shown too. Below the bars is the average outdoor temperature, and the heating energy per degree day, so you can compare weeks with different weather.

The **Starts & Run Time** card uses the same history. It shows how long the burner or compressor ran and how often it started. Days with many short runs are amber.

## Before it starts

- The clock must be set, so turn on NTP in the settings.
- Your boiler or heat pump must report at least one energy counter. If it reports none, there is no history.

The first full day appears after the next midnight.

## How long it is kept

| Board | Days | Months | Outdoor temperature |
| --- | --- | --- | --- |
| 16MB and 32MB | 366 | 60 | yes |
| 4MB | 32 | 24 | no |

## Hiding a bad day

A counter that is reset or replaced can cause a spike. As an admin, tap the bar of that day to hide it. Hidden days are also left out of the month and year bars. Tap the day again to show it.

## Download or delete

- **Download**: use **Download history (CSV)** on the Energy Use card to save all days and months for a spreadsheet or as a backup.
- **Delete**: admins can delete the history with **Delete energy history** in **Settings > EMS-ESP Firmware**. This can't be undone, so download it first.

## API

`GET /api/system/history` returns the stored days as JSON. The value `month` returns the months. See [Commands and API](Commands) for how to send a value and use an API key.

A counter without a reading is `null`, not `0`. Admins can also send `reset` to delete the history, or `exclude <yyyymmdd>` to hide or show a day.
