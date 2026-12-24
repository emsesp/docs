---
id: Profiles
title: Profiles
description: Named multi-write actions you can run from the Web UI, API, MQTT or Scheduler
---

# Profiles

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Profiles are named bundles of entity writes (for example eco, boost or baseline). Instead of chaining several Commands or Scheduler rows for “go into eco mode”, you define the steps once and run that name from the Web UI, API, MQTT or Scheduler.

Introduced in **3.10.0**. See also [Alerts](Alerts) and [Spot Price](Spot-Price).

## Limits

- Up to **20** Profiles
- Up to **8** steps per Profile (`cmd` + `value`)
- Steps run in order through the normal command pipeline: **read-only mode**, **write-rate limits** and logging still apply
- Stops on the first failing step

## Web UI

Open **Modules → Profiles** (admin only).

- Each step is a command path and a value, same idea as a Command or Scheduler write (for example `thermostat/hc1/seltemp` → `19.5`)
- Tick **Guests may run** so a guest session or a Read API key can run that Profile. The Profiles page itself stays admin-only
- You can run a Profile from the Profiles page or from the Dashboard when it is listed there

## API and MQTT

| How | Example |
| --- | --- |
| HTTP | `POST /api/profiles/<name>` with an API key (Read is enough when Guests may run is ticked; otherwise Read and Write / admin) |
| MQTT | publish to `profiles/<name>` (empty payload or any value; the name selects the Profile) |
| Console | `call profiles <name>` |

Status for named Profiles is published on MQTT as `profiles_data`, similar to Commands and the Scheduler.

## Scheduler

A schedule can target a **Profile** instead of a Command. In the schedule JSON set `"target": "profile"` and put the Profile name in the command field. Omit `target`, or use `"command"`, for a normal Command (as before).

Example use: a timer that applies `eco_high_price` every evening, or Spot Price scenarios that pick a Profile when the market is expensive.

## Tips

- Prefer Profiles for multi-write “modes”; keep single writes as Commands
- Give Profiles short, stable names — they become MQTT topics and API paths
- Spot Price never writes entities directly; it only applies a Profile when a scenario matches
