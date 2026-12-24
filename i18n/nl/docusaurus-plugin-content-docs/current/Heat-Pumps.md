---
id: Heat-Pumps
title: Heat Pumps
description: List of supported heat pump modules, heat sources, and ventilation modules from Bosch and Buderus
---

# Warmtepompen

Dit is de huidige lijst met ondersteunde warmtepompen. Warmtebronnen zijn ook opgenomen in deze lijst:

| Modellen | Weergave in EMS-ESP | Product-ID | Opmerkingen |
| --- | --- | --- | --- |
| Bosch Compress CS5800i, CS6800i, Buderus Logatherm WLW176i, WLW186i | `CS5800i, CS6800i, WLW176i, WLW186i` | 8 |  |
| Bosch Compress Hybrid CSH5800iG (warmtepompdeel) | `CSH5800iG` | 16 |  |
| Hybride warmtepomp | `Hybrid Heatpump` | 168 |  |
| Nefit Enviline, Bosch Compress 3800i, 6000AW, 7000i, 7400i AW, 7800i LW, Hybrid 3000-7000iAW, Buderus Logatherm WLW166i, WLW196i, WSW196i, Junkers SupraEco, IVT AirX, Geo 500, Geo 600 | `Enviline, Compress 6000AW, Hybrid 3000-7000iAW, SupraEco/Geo 5xx, WLW196i/WSW196i` | 172 | Sommige SupraEco-modellen hebben een CAN-bus, zie [hieronder](#not-compatible) |
| IVT Geo 500 | `Geo 5xx` | 173 |  |
| AM200 | `AM200` | 228 | Alternatieve warmtebron |
| HM200 | `Hybrid Manager HM200` | 248 | Hybride manager |
| MH210 | `MH210` | 248 | Hybride manager, wordt als mixer getoond |
| Buderus warmtepompmodule | `HP Module` | 252 |  |

EMS-ESP herkent een apparaat aan zijn product-ID. Modellen met dezelfde product-ID hebben ook dezelfde naam, dus jouw apparaat kan onder de naam van een ander model verschijnen. Nieuwere apparaten melden ook hun eigen naam, die als eerste wordt getoond, bijvoorbeeld `K40RF/MX400`.

Een model dat niet in de lijst staat kan toch werken, omdat veel modellen dezelfde product-ID hebben. De [compatibiliteitslijst van BBQKees](https://bbqkees-electronics.nl/ems-device-compatibility/) bevat meer modellen en laat zien waar je de gateway aansluit.

## Ventilatiemodules \{#ventilation\}

Dit is de huidige lijst met ondersteunde ventilatiemodules:

| Modellen | Weergave in EMS-ESP | Product-ID |
| --- | --- | --- |
| Buderus Logavent HRV156, HRV176, Bosch Vent 5000C, V5001C, MV200 | `HRV176, HRV156, 5000c, MV200` | 231 |

## Niet compatibel \{#not-compatible\}

Deze hebben geen EMS-bus die EMS-ESP kan gebruiken. De lijst komt van BBQKees en is niet volledig.

| Modellen | Bus |
| --- | --- |
| Junkers SupraEco STM 60/80/100-1, STE 60/80-1, STE 100/170-1 | CAN |
| Bosch Compress 6000 LWM, 7000 LW | CAN |
| Buderus Logatherm WPS met het HMC10-display | CAN |
| Bosch Compress 2000 AWF | Modbus |
| Bosch Compress 5000 AW | Carel pCO |
| Buderus WLW156 MB AR | Geen bus |
| Warmwater-warmtepompen zoals Bosch Compress 5000DW, Buderus Logatherm WPT | Geen bus |
| Oudere ventilatiesystemen Buderus Logavent en Junkers Aerastar | Geen bus |
