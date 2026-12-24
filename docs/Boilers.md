---
id: Boilers
title: Boilers
description: Complete list of supported boiler models from Bosch, Buderus, Nefit, Junkers, Sieger, and Worcester brands
---

# Boilers

This is the current list of supported boilers from brands like Buderus, Nefit, Sieger, Junkers and Bosch:

| Models | Shown in EMS-ESP as | Product ID | Notes |
| --- | --- | --- | --- |
| Worcester Greenstar 2000 | `Greenstar 2000` | 11 |  |
| Bosch C1200W | `C1200W` | 12 |  |
| Bosch Compress Hybrid CS5800iG (gas unit) | `CS5800iG` | 16 |  |
| BK13, BK15, Nefit Smartline, Buderus GB142, GB152 | `BK13/BK15, Smartline, GB1*2` | 64 |  |
| Buderus Logano GB125, GB135 (MC10) | `Logano GB1*5, Logamatic MC10` | 72 |  |
| CM10 | `Cascade CM10` | 81 |  |
| Buderus Logamax Plus GB022 | `Logamax Plus GB022` | 84 |  |
| Bosch Condens 2500, 3000W, Junkers Cerapur Top, Cerapur Compact, Cerapur ZSB 14-3 A, Worcester Greenstar 550CDi | `Condens, Logamax/Logomatic, Cerapur Top, Greenstar, Generic HT3` | 95 |  |
| Nefit Topline, Buderus GB162 | `Topline, GB162` | 115 |  |
| MCM10 | `Cascade MCM10` | 121 |  |
| Nefit Proline | `Proline` | 122 | Not the Proline NxT, see [below](#not-compatible) |
| Nefit Trendline, Buderus GB072, GB172, Bosch GC7000iW, Junkers Cerapur, Worcester Greenstar Si | `GB*72, Trendline, Cerapur, Greenstar Si` | 123 |  |
| Buderus GB212 | `GB212` | 131 |  |
| Bosch GC7000F, Condens 7400iF | `GC7000F` | 132 |  |
| Buderus Logano GB125 (MC110), KB195i | `Logano GB125/KB195i, Logamatic MC110` | 133 |  |
| Worcester Greenstar 30Ri Compact | `Greenstar 30Ri Compact` | 154 |  |
| Junkers Suprapur-o | `Suprapur-o` | 155 |  |
| Junkers Cerapur Aero | `Cerapur Aero` | 167 |  |
| Buderus Logano GB212 | `Logano GB212` | 170 |  |
| Bosch Condens 5000i, 5700i, GC9800iW, Buderus GB172i.2, GB182i.2, GB192i.2, Worcester Greenstar 8000 | `Condens 5000i, Greenstar 8000/GC9800IW, GB192i*2` | 195 |  |
| Buderus Logamax U122, Junkers Cerapur | `Logamax U122, Cerapur` | 203 | Older U122 models have an iRT bus, see [below](#not-compatible) |
| Boiler connected through an Easy Connect adapter | `Ecomline Excellent` | 206 | The Ecomline Excellent itself has no EMS bus, see [below](#not-compatible) |
| Buderus Logamax Plus GB192, GBH192i, Bosch Condens GC9000, Worcester Greenstar ErP | `Logamax Plus, GB192, Condens GC9000, Greenstar ErP` | 208 |  |
| MC400 | `Cascade MC400` | 210 |  |
| Boiler connected through an EasyControl Adapter | `EasyControl Adapter` | 211 |  |
| Worcester Greenstar HIU, Buderus Logamax kompakt WS170 | `Greenstar HIU, Logamax kompakt WS170` | 219 |  |
| Buderus Logamax Plus GB122, Bosch Condens 2300, Junkers Cerapur GC2200W, Vulcano Lifestar Connect | `Logamax Plus GB122, Condense 2300, Junkers Cerapur GC2200W` | 234 | Older GB122 models have an iRT bus, see [below](#not-compatible) |

Heat pumps appear in EMS-ESP as a boiler, but are listed under [Heat Pumps](Heat-Pumps).

EMS-ESP recognises a device by its product ID. Models that share a product ID also share a name, so yours may appear under the name of another model. Newer devices report their own name too, which is shown first, for example `K40RF/MX400`.

A model that is not listed may still work, because many models share a product ID. The [BBQKees compatibility list](https://bbqkees-electronics.nl/ems-device-compatibility/) covers more models and shows where to connect.

## Not Compatible \{#not-compatible\}

These have no EMS bus that EMS-ESP can use. The list comes from BBQKees and is not complete.

| Models | Bus |
| --- | --- |
| Nefit Ecomline Classic, Excellent, Economy | iRT |
| Buderus U104, U112, U114, U122, U124, Linea Kombi 23 | iRT |
| Older Buderus GB112, GB122 | iRT |
| Nefit Proline NxT, Proline Eco, Buderus GB012, Bosch 4500FM | OpenTherm |
| Junkers with Heatronic or Heatronic 2 | 3-wire Junkers bus |
| Buderus Logamatic 2105, 2107 | ECO-CAN |
| Buderus Logamatic 4000, 4121, 4212 | ECO-CAN, EMS (not usable) |
| Bosch Tronic Heat 3000, 3500, Junkers Cerapur Balcony, Worcester Greenstar 12-24 Ri ErP | No bus |

A boiler with an iRT bus can still be read if it is connected through a Bosch EasyControl Adapter and has an EMS thermostat.

## Device Entities with Commands

:::info
The boiler commands below will vary depending on boiler type/brand and system configuration Some commands will not work because they are overwritten by controller or thermostat. In this case there are thermostat commands for this setting.
:::

:::warning
This list is not complete and subject to change between versions.
:::

| `command`            | `data`                                      | `id` | `comments`                                                                         |
| -------------------- | ------------------------------------------- | ---- | ---------------------------------------------------------------------------------- |
| `comfort`            | `<hot \|eco \| intelligent>`                |      |                                                                                    |
| `flowtemp`           | `<degrees>`                                 |      | Limited to heatingtemp, set by thermostat if present                               |
| `dhw.settemp`        | `<degrees>`                                 |      | Only if thermostat does not manage it                                              |
| `boilhyston`         | `<degrees>`                                 |      | Start burner below flowtemp (negative value), allowed range depends on boiler type |
| `boilhystoff`        | `<degrees>`                                 |      | Stop burner above flowtemp (positive value), allowed range depends on boiler type  |
| `burnperiod`         | `<minutes>`                                 |      |                                                                                    |
| `burnminpower`       | `<%>`                                       |      | Changeable only for modulated burners                                              |
| `burnmaxpower`       | `<%>`                                       |      | Changeable only for modulated burners                                              |
| `pumpdelay`          | `<minutes>`                                 |      |                                                                                    |
| `dhw.activated`      | `<off \| on>`                               |      |                                                                                    |
| `dhw.tapactivated`   | `<off \| on>`                               |      | Special function working in boiler test-mode                                       |
| `dhw.onetime`        | `<off \| on>`                               |      | Overwritten by some thermostats, see thermostat commands                           |
| `dhw.circpump`       | `<off \| on>`                               |      |                                                                                    |
| `dhw.circ`           | `<off \| on>`                               |      | Overwritten by some thermostats, see thermostat commands                           |
| `dhw.circmode`       | `<n>`                                       |      | (1=1x3min, .. 6=6x3min, 7=on)                                                      |
| `dhw.flowtempoffset` | `<degrees>`                                 |      | Offset to boiler temperature while preparing warm water                            |
| `dhw.maxpower`       | `<%>`                                       |      | Maximum power for warm water heating                                               |
| `heatingactivated`   | `<off \| on>`                               |      | Not changeable for some systems. i.g. Set by MC10 rotary control                   |
| `heatingtemp`        | `<degrees>`                                 |      | Upper limit for flowtemp, not changeable for some systems or overwritten (MC10)    |
| `maintenance`        | `<off \| <hours> \| <dd.mm.yyyy> \| reset>` |      | set maintenance to date or time or reset message                                   |
| `pumpmodmin`         | `<%>`                                       |      | Changeable only for modulated pumps                                                |
| `pumpmodmax`         | `<%>`                                       |      | Changeable only for modulated pumps                                                |
| `reset`              | `<error \| maintenance>`                    |      | Use `reset error` only if there is an active error!                                |
