---
id: Thermostats
title: Thermostats
description: Complete list of supported thermostat models from Bosch, Buderus, Nefit, Junkers, and Sieger brands
---

# Thermostaten

Dit is de huidige lijst met ondersteunde thermostaten van merken zoals Buderus, Nefit, Sieger, Junkers en Bosch:

| Modellen | Weergave in EMS-ESP | Product-ID | Opmerkingen |
| --- | --- | --- | --- |
| RT800, RC220 | `RT800, RC220` | 3 | Afstandsbediening |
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
| RFM20 | `RFM20 Remote` | 94 | Afstandsbediening |
| RC25 | `RC25` | 151 |  |
| RC200, CW100, CR50, CR120 | `RC200, CW100, CR120, CR50` | 157 |  |
| RC300, RC310, Moduline 3000, 1010H, CW400, Sense II, HPC410, HMC310 | `RC3*0, Moduline 3000/1010H, CW400, Sense II, HPC410` | 158 |  |
| RC100, CR10, Moduline 1000, 1010 | `RC100, CR10, Moduline 1000/1010` | 165 |  |
| Rego 2000, 3000 | `Rego 2000/3000` | 172 |  |
| RC100H, CR10H | `RC100H, CR10H` | 200 | Afstandsbediening |
| Buderus Logamatic TC100, Nefit Moduline Easy | `Logamatic TC100, Moduline Easy` | 202 | Alleen lezen |
| Bosch EasyControl CT200 | `EasyControl, CT200` | 203 | Wordt herkend, maar verstuurt bijna geen gegevens |
| Comfort RF | `Comfort RF` | 215 | Alleen lezen |
| CRF200S | `CRF200S` | 216 | Alleen lezen |
| Worcester Comfort+ II RF, Bosch CR 110 RF | `Comfort+2RF` | 246 | Alleen lezen |
| RC120RF, TR120RF, CR20RF | `RC120RF, TR120RF, CR20RF` | 249 | Afstandsbediening |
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

EMS-ESP herkent een apparaat aan zijn product-ID. Modellen met dezelfde product-ID hebben ook dezelfde naam, dus jouw apparaat kan onder de naam van een ander model verschijnen. Nieuwere apparaten melden ook hun eigen naam, die als eerste wordt getoond, bijvoorbeeld `K40RF/MX400`.

Een model dat niet in de lijst staat kan toch werken, omdat veel modellen dezelfde product-ID hebben. De [compatibiliteitslijst van BBQKees](https://bbqkees-electronics.nl/ems-device-compatibility/) bevat meer modellen en laat zien waar je de gateway aansluit.

:::note
Deze onderstaande thermostaten ondersteunen helaas geen directe EMS-schrijfopdrachten en zullen daarom in EMS-ESP verschijnen als apparaten die alleen lezen:

    - Comfort RF, CRF200S, Comfort+ II RF, CR 110 RF
    - Buderus Logamatic TC100, Bosch EasyControl CT200, Junkers CT100, Moduline Easy. Zie [here](https://community.home-assistant.io/t/buderus-tc100-junkers-ct100-thermostat/67992)
    - Junkers FW/FR gebouwd vóór 9/2008 (FD889). Zie [here](https://github.com/emsesp/EMS-ESP32/issues/105#issuecomment-915874482)
    - Tado thermostaten

:::

## Niet compatibel \{#not-compatible\}

Deze hebben geen EMS-bus die EMS-ESP kan gebruiken. De lijst komt van BBQKees en is niet volledig.

| Modellen | Bus |
| --- | --- |
| Nefit Moduline IV, 10, 20, 30 | iRT |
| Junkers TR21, TR200 | 3-draads Junkers-bus |
| Bosch CR12005 | OpenTherm |

## Apparaat entiteiten

:::warning
De werkelijke thermostaatcommando's hieronder zijn afhankelijk van het merk en model thermostaat dat je hebt. Deze lijst is ook niet volledig en kan tussen versies veranderen.
:::

| commando | gegevens | id | commentaar |
| ---------------- | -------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `datetime` | `<ntp \| dd.mm.yyyy-hh:mm:ss-dw-dst>` | RC35, RC100, RC300, `dw`:dag van de week: 0-mo,. `dst`:zomertijd 0/1 |
| `dhw.mode` | `<off \| on \| auto>` | | RC100, RC300, RC30, RC35 |
| `dhw.settemp` | `<degrees>` | | RC100, RC300 |
| `dhw.settemplow` | `<degrees>` | | RC100, RC300 |
| `dhw.circmode` | `<off \| on \| auto \| own>` | | RC30, RC35, RC100, RC300 |
| `dhw.charge` | `<off \| on>` | | RC100, RC300 |
| `clockoffset` | `<seconds>` | | RC30 |
| `language` | `<n>` | | RC30 (0=de, 1=nl, 2=fr, 3=it) |
| `display` | `<n>` | | RC30 (0=int temp, 1= int set, 2=ext temp, 3=burner, 4=dhw, 5=mode, 6=time, 7=date, 8=smoke) |
| `minexttemp` | `<degrees>` | | RC30, RC35, RC100, RC300 |
| `calinttemp` | `<degrees>` | | RC30, RC35 |
| `building` | `<light \| medium \| heavy>` | | RC30, RC35, RC100, RC300 |
| `temp` | `<degrees>` | verwarmingscircuit | werkelijke instelpunt afhankelijk van modus |
| `mode` | `<auto \| night \| day \| nofrost \| heat \| eco>` | verwarmingscircuit | |
| `manualtemp` | `<degrees>` | verwarmingscircuit | RC100, RC300 |
| `ecotemp` | `<degrees>` | verwarmingscircuit | RC100, RC300, Junkers |
| `heattemp` | `<degrees>` | verwarmingscircuit | Junkers |
| `comforttemp` | `<degrees>` | verwarmingscircuit | RC100, RC300 |
| `summermode` | `<winter \| auto \| summer>` | verwarmingscircuit | RC100, RC300 |
| `summertemp` | `<degrees>` | verwarmingscircuit | RC30, RC35, RC100, RC300 |
| `nighttemp` | `<degrees>` | verwarmingscircuit | RC20, RC30, RC35 |
| `daytemp` | `<degrees>` | verwarmingscircuit | RC20, RC30, RC35 |
| `daytemp2` | `<degrees>` | verwarmingscircuit | RC20 |
| `daytemp3` | `<degrees>` | verwarmingscircuit | RC20 |
| `daytemp4` | `<degrees>` | verwarmingscircuit | RC20 |
| `nofrosttemp` | `<degrees>` | verwarmingscircuit | RC30, RC35, RC100, RC300, Junkers |
| `remotetemp` | `<degrees>` | verwarmingscircuit | RC30, RC35 |
| `control` | `<off \| RC20 \| RC3x>` | verwarmingscircuit | RC30, RC35 (ruimteregeling voor hc) |
| `pause` | `<hours>` | verwarmingscircuit | RC30, RC35 |
| `party` | `<hours>` | verwarmingscircuit | RC30, RC35 |
| `holiday` | `<dd.mm.yyyy-dd.mm.yyyy \| dd.mm.yyyy+dd.mm.yyyy>` | verwarmingscircuit | RC30, RC35, gebruik `-` voor 'buitenshuis', `+` voor 'thuis' |
| `designtemp` | `<degrees>` | verwarmingscircuit | RC30, RC35, RC100, RC300 |
| `offsettemp` | `<degrees>` | verwarmingscircuit | RC30, RC35, RC100, RC300 |
| `holidaytemp` | `<degrees>` | verwarmingscircuit | RC30, RC35 |
| `roominfluence` | `<degrees>` | verwarmingscircuit | RC30, RC35, RC100, RC300 |
| `minflowtemp` | `<degrees>` | verwarmingscircuit | RC30, RC35, RC100, RC300 |
| `maxflowtemp` | `<degrees>` | verwarmingscircuit | RC30, RC35, RC100, RC300 |
| `flowtempoffset` | `<degrees>` | verwarmingscircuit | RC30, RC35 |
| `program` | `<0 - 10 \| 1 - 9 \| 1 - 2>` | verwarmingscircuit | RC30, RC35, RC20, RC100, RC300 |
| `controlmode` | `<room \| outdoor>` | verwarmingscircuit | RC30, RC35, RC100, RC300 |
| `reducemode` | `<nofrost \| reduce \| room \| outdoor>` | verwarmingscircuit | RC30, RC35 |
| `roomtemp` | `<degrees>` | verwarmingscircuit | alleen v2.2: valse HA-thermostaat kamertemperatuur, gebruik `-1` om te wissen |
| `switchtime` | `<nn.d.o.hh:mm>` | verwarmingscircuit | alleen v3: stel een van de schakeltijden van de programma's in, nn=aantal(00-42), d=dag(0-6), o=on(0,1), hh:mm=tijd, d=7 of o=7 wist |
