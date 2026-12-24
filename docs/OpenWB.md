---
id: openWB
title: openWB Integration
description: Integrate EMS-ESP with openWB to control a heat pump with surplus solar power
---

# openWB

<img src="/media/logo/openwb-logo.png" alt="openWB logo" width="200" />

[openWB](https://openwb.de) can use EMS-ESP to control a heat pump with surplus solar power. openWB 2.3.0 added EMS-ESP as a consumer. Use 2.4.0 or newer, because 2.3.0 doesn't find heat pumps that EMS-ESP shows as `boiler`.

## What it does

- It reads the power of the heat pump from `hpcurrpower`.
- To switch the heat pump on and off, it changes the settings of its external inputs, `hpin4opt` and `hpin1opt`.
- To set a power limit, it changes `pvmaxcomp`. This doesn't work on every heat pump.

Check in the EMS-ESP WebUI that your heat pump has these entities.

:::warning
openWB overwrites the settings of external inputs 1 and 4. Write down your current values first, and don't use this if those inputs are already in use.
:::

## Setting it up

1. In EMS-ESP, go to **Settings > Security > API Keys** and create a "Read and Write" key.
2. In openWB, add a consumer and choose EMS-ESP.
3. Enter the IP address of EMS-ESP, and the API key as the token.

For the technical details, see the [pull request](https://github.com/openWB/core/pull/3969) that added EMS-ESP to openWB.
