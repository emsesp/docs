---
id: Heat-Pumps
title: Heat Pumps
description: List of supported heat pump modules, heat sources, and ventilation modules from Bosch and Buderus
---
# Heat Pumps

This is the current list of supported heat pumps. Heat sources are also included in this list:

| Models | Shown in EMS-ESP as | Product ID | Notes |
| --- | --- | --- | --- |
| Bosch Compress CS5800i, CS6800i, Buderus Logatherm WLW176i, WLW186i | `CS5800i, CS6800i, WLW176i, WLW186i` | 8 |  |
| Bosch Compress Hybrid CSH5800iG (heat pump part) | `CSH5800iG` | 16 |  |
| Hybrid heat pump | `Hybrid Heatpump` | 168 |  |
| Nefit Enviline, Bosch Compress 3800i, 6000AW, 7000i, 7400i AW, 7800i LW, Hybrid 3000-7000iAW, Buderus Logatherm WLW166i, WLW196i, WSW196i, Junkers SupraEco, IVT AirX, Geo 500, Geo 600 | `Enviline, Compress 6000AW, Hybrid 3000-7000iAW, SupraEco/Geo 5xx, WLW196i/WSW196i` | 172 | Some SupraEco models have a CAN bus, see [below](#not-compatible) |
| IVT Geo 500 | `Geo 5xx` | 173 |  |
| AM200 | `AM200` | 228 | Alternative heat source |
| HM200 | `Hybrid Manager HM200` | 248 | Hybrid manager |
| MH210 | `MH210` | 248 | Hybrid manager, shown as a mixer |
| Buderus heat pump module | `HP Module` | 252 |  |

EMS-ESP recognises a device by its product ID. Models that share a product ID also share a name, so yours may appear under the name of another model. Newer devices report their own name too, which is shown first, for example `K40RF/MX400`.

A model that is not listed may still work, because many models share a product ID. The [BBQKees compatibility list](https://bbqkees-electronics.nl/ems-device-compatibility/) covers more models and shows where to connect.

## Ventilation Modules \{#ventilation\}

This is the current list of supported ventilation modules:

| Models | Shown in EMS-ESP as | Product ID |
| --- | --- | --- |
| Buderus Logavent HRV156, HRV176, Bosch Vent 5000C, V5001C, MV200 | `HRV176, HRV156, 5000c, MV200` | 231 |

## Not Compatible \{#not-compatible\}

These have no EMS bus that EMS-ESP can use. The list comes from BBQKees and is not complete.

| Models | Bus |
| --- | --- |
| Junkers SupraEco STM 60/80/100-1, STE 60/80-1, STE 100/170-1 | CAN |
| Bosch Compress 6000 LWM, 7000 LW | CAN |
| Buderus Logatherm WPS with the HMC10 display | CAN |
| Bosch Compress 2000 AWF | Modbus |
| Bosch Compress 5000 AW | Carel pCO |
| Buderus WLW156 MB AR | No bus |
| Hot water heat pumps such as Bosch Compress 5000DW, Buderus Logatherm WPT | No bus |
| Older Buderus Logavent and Junkers Aerastar ventilation systems | No bus |
