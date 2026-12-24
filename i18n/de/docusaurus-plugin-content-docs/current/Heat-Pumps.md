---
id: Heat-Pumps
title: Heat Pumps
description: List of supported heat pump modules, heat sources, and ventilation modules from Bosch and Buderus
---

# Wärmepumpen

Dies ist die aktuelle Liste der unterstützten Wärmepumpen. Wärmequellen sind ebenfalls in dieser Liste enthalten:

| Modelle | Anzeige in EMS-ESP | Produkt-ID | Hinweise |
| --- | --- | --- | --- |
| Bosch Compress CS5800i, CS6800i, Buderus Logatherm WLW176i, WLW186i | `CS5800i, CS6800i, WLW176i, WLW186i` | 8 |  |
| Bosch Compress Hybrid CSH5800iG (Wärmepumpenteil) | `CSH5800iG` | 16 |  |
| Hybrid-Wärmepumpe | `Hybrid Heatpump` | 168 |  |
| Nefit Enviline, Bosch Compress 3800i, 6000AW, 7000i, 7400i AW, 7800i LW, Hybrid 3000-7000iAW, Buderus Logatherm WLW166i, WLW196i, WSW196i, Junkers SupraEco, IVT AirX, Geo 500, Geo 600 | `Enviline, Compress 6000AW, Hybrid 3000-7000iAW, SupraEco/Geo 5xx, WLW196i/WSW196i` | 172 | Einige SupraEco-Modelle haben einen CAN-Bus, siehe [unten](#not-compatible) |
| IVT Geo 500 | `Geo 5xx` | 173 |  |
| AM200 | `AM200` | 228 | Alternative Wärmequelle |
| HM200 | `Hybrid Manager HM200` | 248 | Hybrid-Manager |
| MH210 | `MH210` | 248 | Hybrid-Manager, wird als Mischer angezeigt |
| Buderus Wärmepumpenmodul | `HP Module` | 252 |  |

EMS-ESP erkennt ein Gerät an seiner Produkt-ID. Modelle mit derselben Produkt-ID haben auch denselben Namen, daher kann Ihr Gerät unter dem Namen eines anderen Modells erscheinen. Neuere Geräte melden zusätzlich ihren eigenen Namen, der zuerst angezeigt wird, zum Beispiel `K40RF/MX400`.

Auch ein nicht aufgeführtes Modell kann funktionieren, da viele Modelle dieselbe Produkt-ID haben. Die [Kompatibilitätsliste von BBQKees](https://bbqkees-electronics.nl/ems-device-compatibility/) enthält weitere Modelle und zeigt, wo das Gateway angeschlossen wird.

## Lüftungsmodule \{#ventilation\}

Dies ist die aktuelle Liste der unterstützten Lüftungsmodule:

| Modelle | Anzeige in EMS-ESP | Produkt-ID |
| --- | --- | --- |
| Buderus Logavent HRV156, HRV176, Bosch Vent 5000C, V5001C, MV200 | `HRV176, HRV156, 5000c, MV200` | 231 |

## Nicht kompatibel \{#not-compatible\}

Diese haben keinen EMS-Bus, den EMS-ESP nutzen kann. Die Liste stammt von BBQKees und ist nicht vollständig.

| Modelle | Bus |
| --- | --- |
| Junkers SupraEco STM 60/80/100-1, STE 60/80-1, STE 100/170-1 | CAN |
| Bosch Compress 6000 LWM, 7000 LW | CAN |
| Buderus Logatherm WPS mit HMC10-Display | CAN |
| Bosch Compress 2000 AWF | Modbus |
| Bosch Compress 5000 AW | Carel pCO |
| Buderus WLW156 MB AR | Kein Bus |
| Warmwasser-Wärmepumpen wie Bosch Compress 5000DW, Buderus Logatherm WPT | Kein Bus |
| Ältere Lüftungssysteme Buderus Logavent und Junkers Aerastar | Kein Bus |
