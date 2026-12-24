---
id: Thermostats
title: Thermostats
description: Complete list of supported thermostat models from Bosch, Buderus, Nefit, Junkers, and Sieger brands
---

# Thermostats

This is the current list of supported thermostats from brands like Buderus, Nefit, Sieger, Junkers and Bosch:

| Models | Shown in EMS-ESP as | Product ID | Notes |
| --- | --- | --- | --- |
| RT800, RC220 | `RT800, RC220` | 3 | Remote |
| UI800, Logamatic BC400 | `UI800, BC400` | 4 |  |
| CR11 | `CR11` | 10 |  |
| RC10 | `RC10` | 65 |  |
| RC30 | `RC30` | 67 |  |
| RC20, Moduline 300 | `RC20, Moduline 300` | 77 |  |
| Moduline 400 | `Moduline 400` | 78 |  |
| RC10, Moduline 100 | `RC10, Moduline 100` | 79, 90 |  |
| Moduline 200 | `Moduline 200` | 80 |  |
| RC35 | `RC35` | 86 |  |
| RC20RF | `RC20RF` | 93 |  |
| RFM20 | `RFM20 Remote` | 94 | Remote |
| RC25 | `RC25` | 151 |  |
| RC200, CW100, CR50, CR120 | `RC200, CW100, CR120, CR50` | 157 |  |
| RC300, RC310, Moduline 3000, 1010H, CW400, Sense II, HPC410, HMC310 | `RC3*0, Moduline 3000/1010H, CW400, Sense II, HPC410` | 158 |  |
| RC100, CR10, Moduline 1000, 1010 | `RC100, CR10, Moduline 1000/1010` | 165 |  |
| Rego 2000, 3000 | `Rego 2000/3000` | 172 |  |
| RC100H, CR10H | `RC100H, CR10H` | 200 | Remote |
| Buderus Logamatic TC100, Nefit Moduline Easy | `Logamatic TC100, Moduline Easy` | 202 | Read-only |
| Bosch EasyControl CT200 | `EasyControl, CT200` | 203 | Detected, but sends almost no data |
| Comfort RF | `Comfort RF` | 215 | Read-only |
| CRF200S | `CRF200S` | 216 | Read-only |
| Worcester Comfort+ II RF, Bosch CR 110 RF | `Comfort+2RF` | 246 | Read-only |
| RC120RF, TR120RF, CR20RF | `RC120RF, TR120RF, CR20RF` | 249 | Remote |
| Rego 3000, UI800, Logamatic BC400 | `Rego 3000, UI800, Logamatic BC400` | 253 |  |
| Sieger ES72, RC20 | `ES72, RC20` | 66, 113 |  |
| Sieger ES73 | `ES73` | 76 |  |
| Sieger ES79 | `ES79` | 156 |  |
| Junkers FW100 | `FW100` | 105 |  |
| Junkers FW120 | `FW120` | 192 |  |
| Junkers FW200 | `FW200` | 106 |  |
| Junkers FW500 | `FW500` | 116 |  |
| Junkers FR10 | `FR10` | 111 |  |
| Junkers FR50 | `FR50` | 147 |  |
| Junkers FR100 | `FR100` | 107 |  |
| Junkers FR110 | `FR110` | 108 |  |
| Junkers FR120 | `FR120` | 191 |  |
| Junkers FB10 | `FB10` | 109 |  |
| Junkers FB100 | `FB100` | 110 |  |

EMS-ESP recognises a device by its product ID. Models that share a product ID also share a name, so yours may appear under the name of another model. Newer devices report their own name too, which is shown first, for example `K40RF/MX400`.

A model that is not listed may still work, because many models share a product ID. The [BBQKees compatibility list](https://bbqkees-electronics.nl/ems-device-compatibility/) covers more models and shows where to connect.

:::note
These thermostats below unfortunately do not support direct EMS write commands so will appear in EMS-ESP as read-only devices:

    - Comfort RF, CRF200S, Comfort+ II RF, CR 110 RF
    - Buderus Logamatic TC100, Bosch EasyControl CT200, Junkers CT100, Moduline Easy. See [here](https://community.home-assistant.io/t/buderus-tc100-junkers-ct100-thermostat/67992)
    - Junkers FW/FR build before 9/2008 (FD889). See [here](https://github.com/emsesp/EMS-ESP32/issues/105#issuecomment-915874482)
    - Tado Thermostats

:::

## Not Compatible \{#not-compatible\}

These have no EMS bus that EMS-ESP can use. The list comes from BBQKees and is not complete.

| Models | Bus |
| --- | --- |
| Nefit Moduline IV, 10, 20, 30 | iRT |
| Junkers TR21, TR200 | 3-wire Junkers bus |
| Bosch CR12005 | OpenTherm |

## Device Entities

:::warning
The actual thermostat commands below will vary depending on which Thermostat brand and model you have.
This list is also not complete and subject to change between versions.
:::

| command          | data                                               | id              | comments                                                                                                              |
| ---------------- | -------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `datetime`       | `<ntp \| dd.mm.yyyy-hh:mm:ss-dw-dst>`              |                 | RC35, RC100, RC300, `dw`:day of week: 0-mo,.. `dst`:daylight saving 0/1                                               |
| `dhw.mode`       | `<off \| on \| auto>`                              |                 | RC100, RC300, RC30, RC35                                                                                              |
| `dhw.settemp`    | `<degrees>`                                        |                 | RC100, RC300                                                                                                          |
| `dhw.settemplow` | `<degrees>`                                        |                 | RC100, RC300                                                                                                          |
| `dhw.circmode`   | `<off \| on \| auto \| own>`                       |                 | RC30, RC35, RC100, RC300                                                                                              |
| `dhw.charge`     | `<off \| on>`                                      |                 | RC100, RC300                                                                                                          |
| `clockoffset`    | `<seconds>`                                        |                 | RC30                                                                                                                  |
| `language`       | `<n>`                                              |                 | RC30 (0=de, 1=nl, 2=fr, 3=it)                                                                                         |
| `display`        | `<n>`                                              |                 | RC30 (0=int temp, 1= int set, 2=ext temp, 3=burner, 4=dhw, 5=mode, 6=time, 7=date, 8=smoke)                           |
| `minexttemp`     | `<degrees>`                                        |                 | RC30, RC35, RC100, RC300                                                                                              |
| `calinttemp`     | `<degrees>`                                        |                 | RC30, RC35                                                                                                            |
| `building`       | `<light \| medium \| heavy>`                       |                 | RC30, RC35, RC100, RC300                                                                                              |
| `temp`           | `<degrees>`                                        | heating circuit | actual setpoint depending on mode                                                                                     |
| `mode`           | `<auto \| night \| day \| nofrost \| heat \| eco>` | heating circuit |                                                                                                                       |
| `manualtemp`     | `<degrees>`                                        | heating circuit | RC100, RC300                                                                                                          |
| `ecotemp`        | `<degrees>`                                        | heating circuit | RC100, RC300, Junkers                                                                                                 |
| `heattemp`       | `<degrees>`                                        | heating circuit | Junkers                                                                                                               |
| `comforttemp`    | `<degrees>`                                        | heating circuit | RC100, RC300                                                                                                          |
| `summermode`     | `<winter \| auto \| summer>`                       | heating circuit | RC100, RC300                                                                                                          |
| `summertemp`     | `<degrees>`                                        | heating circuit | RC30, RC35, RC100, RC300                                                                                              |
| `nighttemp`      | `<degrees>`                                        | heating circuit | RC20, RC30, RC35                                                                                                      |
| `daytemp`        | `<degrees>`                                        | heating circuit | RC20, RC30, RC35                                                                                                      |
| `daytemp2`       | `<degrees>`                                        | heating circuit | RC20                                                                                                                  |
| `daytemp3`       | `<degrees>`                                        | heating circuit | RC20                                                                                                                  |
| `daytemp4`       | `<degrees>`                                        | heating circuit | RC20                                                                                                                  |
| `nofrosttemp`    | `<degrees>`                                        | heating circuit | RC30, RC35, RC100, RC300, Junkers                                                                                     |
| `remotetemp`     | `<degrees>`                                        | heating circuit | RC30, RC35                                                                                                            |
| `control`        | `<off \| RC20 \| RC3x>`                            | heating circuit | RC30, RC35 (roomcontrol for hc)                                                                                       |
| `pause`          | `<hours>`                                          | heating circuit | RC30, RC35                                                                                                            |
| `party`          | `<hours>`                                          | heating circuit | RC30, RC35                                                                                                            |
| `holiday`        | `<dd.mm.yyyy-dd.mm.yyyy \| dd.mm.yyyy+dd.mm.yyyy>` | heating circuit | RC30, RC35, use `-` for 'away from home', `+` for 'at home'                                                           |
| `designtemp`     | `<degrees>`                                        | heating circuit | RC30, RC35, RC100, RC300                                                                                              |
| `offsettemp`     | `<degrees>`                                        | heating circuit | RC30, RC35, RC100, RC300                                                                                              |
| `holidaytemp`    | `<degrees>`                                        | heating circuit | RC30, RC35                                                                                                            |
| `roominfluence`  | `<degrees>`                                        | heating circuit | RC30, RC35, RC100, RC300                                                                                              |
| `minflowtemp`    | `<degrees>`                                        | heating circuit | RC30, RC35, RC100, RC300                                                                                              |
| `maxflowtemp`    | `<degrees>`                                        | heating circuit | RC30, RC35, RC100, RC300                                                                                              |
| `flowtempoffset` | `<degrees>`                                        | heating circuit | RC30, RC35                                                                                                            |
| `program`        | `<0 - 10 \| 1 - 9 \| 1 - 2>`                       | heating circuit | RC30, RC35, RC20, RC100, RC300                                                                                        |
| `controlmode`    | `<room \| outdoor>`                                | heating circuit | RC30, RC35, RC100, RC300                                                                                              |
| `reducemode`     | `<nofrost \| reduce \| room \| outdoor>`           | heating circuit | RC30, RC35                                                                                                            |
| `roomtemp`       | `<degrees>`                                        | heating circuit | only v2.2: fake HA-thermostat roomtemp, use `-1` to clear                                                             |
| `switchtime`     | `<nn.d.o.hh:mm>`                                   | heating circuit | only v3: set one of the programs switch times, nn=number(00-42), d=day(0-6), o=on(0,1), hh:mm=time, d=7 or o=7 clears |
