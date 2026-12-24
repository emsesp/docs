---
id: Thermostats
title: Thermostats
description: Complete list of supported thermostat models from Bosch, Buderus, Nefit, Junkers, and Sieger brands
---

# Thermostate

Dies ist die aktuelle Liste der unterstützten Thermostate von Marken wie Buderus, Nefit, Sieger, Junkers und Bosch:

| Modelle | Anzeige in EMS-ESP | Produkt-ID | Hinweise |
| --- | --- | --- | --- |
| RT800, RC220 | `RT800, RC220` | 3 | Fernbedienung |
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
| RFM20 | `RFM20 Remote` | 94 | Fernbedienung |
| RC25 | `RC25` | 151 |  |
| RC200, CW100, CR50, CR120 | `RC200, CW100, CR120, CR50` | 157 |  |
| RC300, RC310, Moduline 3000, 1010H, CW400, Sense II, HPC410, HMC310 | `RC3*0, Moduline 3000/1010H, CW400, Sense II, HPC410` | 158 |  |
| RC100, CR10, Moduline 1000, 1010 | `RC100, CR10, Moduline 1000/1010` | 165 |  |
| Rego 2000, 3000 | `Rego 2000/3000` | 172 |  |
| RC100H, CR10H | `RC100H, CR10H` | 200 | Fernbedienung |
| Buderus Logamatic TC100, Nefit Moduline Easy | `Logamatic TC100, Moduline Easy` | 202 | Nur lesen |
| Bosch EasyControl CT200 | `EasyControl, CT200` | 203 | Wird erkannt, sendet aber fast keine Daten |
| Comfort RF | `Comfort RF` | 215 | Nur lesen |
| CRF200S | `CRF200S` | 216 | Nur lesen |
| Worcester Comfort+ II RF, Bosch CR 110 RF | `Comfort+2RF` | 246 | Nur lesen |
| RC120RF, TR120RF, CR20RF | `RC120RF, TR120RF, CR20RF` | 249 | Fernbedienung |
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

EMS-ESP erkennt ein Gerät an seiner Produkt-ID. Modelle mit derselben Produkt-ID haben auch denselben Namen, daher kann Ihr Gerät unter dem Namen eines anderen Modells erscheinen. Neuere Geräte melden zusätzlich ihren eigenen Namen, der zuerst angezeigt wird, zum Beispiel `K40RF/MX400`.

Auch ein nicht aufgeführtes Modell kann funktionieren, da viele Modelle dieselbe Produkt-ID haben. Die [Kompatibilitätsliste von BBQKees](https://bbqkees-electronics.nl/ems-device-compatibility/) enthält weitere Modelle und zeigt, wo das Gateway angeschlossen wird.

:::note
Diese Thermostate unterstützen leider keine direkten EMS-Schreibbefehle und erscheinen daher im EMS-ESP als Nur-Lese-Geräte:

    - Comfort RF, CRF200S, Comfort+ II RF, CR 110 RF
    - Buderus Logamatic TC100, Bosch EasyControl CT200, Junkers CT100, Moduline Easy. Siehe [here](https://community.home-assistant.io/t/buderus-tc100-junkers-ct100-thermostat/67992)
    - Junkers FW/FR Baujahr vor 9/2008 (FD889). Siehe [here](https://github.com/emsesp/EMS-ESP32/issues/105#issuecomment-915874482)
    - Tado Thermostate

:::

## Nicht kompatibel \{#not-compatible\}

Diese haben keinen EMS-Bus, den EMS-ESP nutzen kann. Die Liste stammt von BBQKees und ist nicht vollständig.

| Modelle | Bus |
| --- | --- |
| Nefit Moduline IV, 10, 20, 30 | iRT |
| Junkers TR21, TR200 | 3-Draht-Junkers-Bus |
| Bosch CR12005 | OpenTherm |

## Geräte-Entitäten

:::warning
Die tatsächlichen Thermostat-Befehle unten variieren je nach Thermostat-Marke und -Modell. Diese Liste ist auch nicht vollständig und kann sich von Version zu Version ändern.
:::

| Befehl | Daten | ID | Kommentare |
| ---------------- | -------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------- |
| `datetime` | `<ntp \| dd.mm.yyyy-hh:mm:ss-dw-dst>` | | RC35, RC100, RC300, `dw`:Tag der Woche: 0-mo,.. `dst`:Sommerzeit 0/1 |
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
| `temp` | `<degrees>` | Heizkreis | aktueller Sollwert je nach Modus |
| `mode` | `<auto \| night \| day \| nofrost \| heat \| eco>` | Heizkreislauf | |
| `manualtemp` | `<degrees>` | Heizkreis | RC100, RC300 |
| `ecotemp` | `<degrees>` | Heizkreislauf | RC100, RC300, Junkers |
| `heattemp` | `<degrees>` | Heizkreislauf | Junkers |
| `comforttemp` | `<degrees>` | Heizkreis | RC100, RC300 |
| `summermode` | `<winter \| auto \| summer>` | Heizkreis | RC100, RC300 |
| `summertemp` | `<degrees>` | Heizkreis | RC30, RC35, RC100, RC300 |
| `nighttemp` | `<degrees>` | Heizkreis | RC20, RC30, RC35 |
| `daytemp` | `<degrees>` | Heizkreis | RC20, RC30, RC35 |
| `daytemp2` | `<degrees>` | Heizkreis | RC20 |
| `daytemp3` | `<degrees>` | Heizkreis | RC20 |
| `daytemp4` | `<degrees>` | Heizkreis | RC20 |
| `nofrosttemp` | `<degrees>` | Heizkreislauf | RC30, RC35, RC100, RC300, Junkers |
| `remotetemp` | `<degrees>` | Heizkreis | RC30, RC35 |
| `control` | `<off \| RC20 \| RC3x>` | Heizkreis | RC30, RC35 (Raumsteuerung für hc) |
| `pause` | `<hours>` | Heizkreis | RC30, RC35 |
| `party` | `<hours>` | Heizkreis | RC30, RC35 |
| `holiday` | `<dd.mm.yyyy-dd.mm.yyyy \| dd.mm.yyyy+dd.mm.yyyy>` | Heizkreislauf | RC30, RC35, verwenden Sie `-` für 'außer Haus', `+` für 'zu Hause' |
| `designtemp` | `<degrees>` | Heizkreis | RC30, RC35, RC100, RC300 |
| `offsettemp` | `<degrees>` | Heizkreis | RC30, RC35, RC100, RC300 |
| `holidaytemp` | `<degrees>` | Heizkreis | RC30, RC35 |
| `roominfluence` | `<degrees>` | Heizkreis | RC30, RC35, RC100, RC300 |
| `minflowtemp` | `<degrees>` | Heizkreis | RC30, RC35, RC100, RC300 |
| `maxflowtemp` | `<degrees>` | Heizkreis | RC30, RC35, RC100, RC300 |
| `flowtempoffset` | `<degrees>` | Heizkreis | RC30, RC35 |
| `program` | `<0 - 10 \| 1 - 9 \| 1 - 2>` | Heizkreis | RC30, RC35, RC20, RC100, RC300 |
| `controlmode` | `<room \| outdoor>` | Heizkreis | RC30, RC35, RC100, RC300 |
| `reducemode` | `<nofrost \| reduce \| room \| outdoor>` | Heizkreis | RC30, RC35 |
| `roomtemp` | `<degrees>` | Heizkreis | nur v2.2: HA-Thermostat Raumtemperatur fälschen, `-1` zum Löschen verwenden |
| `switchtime` | `<nn.d.o.hh:mm>` | Heizkreis | nur v3: eines der Programme Schaltzeiten einstellen, nn=Nummer(00-42), d=Tag(0-6), o=ein(0,1), hh:mm=Zeit, d=7 oder o=7 löscht |
