---
id: Boilers
title: Boilers
description: Complete list of supported boiler models from Bosch, Buderus, Nefit, Junkers, Sieger, and Worcester brands
---

# Kessel

Dies ist die aktuelle Liste der unterstützten Heizkessel von Marken wie Buderus, Nefit, Sieger, Junkers und Bosch:

| Modelle | Anzeige in EMS-ESP | Produkt-ID | Hinweise |
| --- | --- | --- | --- |
| Worcester Greenstar 2000 | `Greenstar 2000` | 11 |  |
| Bosch C1200W | `C1200W` | 12 |  |
| Bosch Compress Hybrid CS5800iG (Gasgerät) | `CS5800iG` | 16 |  |
| BK13, BK15, Nefit Smartline, Buderus GB142, GB152 | `BK13/BK15, Smartline, GB1*2` | 64 |  |
| Buderus Logano GB125, GB135 (MC10) | `Logano GB1*5, Logamatic MC10` | 72 |  |
| CM10 | `Cascade CM10` | 81 |  |
| Buderus Logamax Plus GB022 | `Logamax Plus GB022` | 84 |  |
| Bosch Condens 2500, 3000W, Junkers Cerapur Top, Cerapur Compact, Cerapur ZSB 14-3 A, Worcester Greenstar 550CDi | `Condens, Logamax/Logomatic, Cerapur Top, Greenstar, Generic HT3` | 95 |  |
| Nefit Topline, Buderus GB162 | `Topline, GB162` | 115 |  |
| MCM10 | `Cascade MCM10` | 121 |  |
| Nefit Proline | `Proline` | 122 | Nicht die Proline NxT, siehe [unten](#not-compatible) |
| Nefit Trendline, Buderus GB072, GB172, Bosch GC7000iW, Junkers Cerapur, Worcester Greenstar Si | `GB*72, Trendline, Cerapur, Greenstar Si` | 123 |  |
| Buderus GB212 | `GB212` | 131 |  |
| Bosch GC7000F, Condens 7400iF | `GC7000F` | 132 |  |
| Buderus Logano GB125 (MC110), KB195i | `Logano GB125/KB195i, Logamatic MC110` | 133 |  |
| Worcester Greenstar 30Ri Compact | `Greenstar 30Ri Compact` | 154 |  |
| Junkers Suprapur-o | `Suprapur-o` | 155 |  |
| Junkers Cerapur Aero | `Cerapur Aero` | 167 |  |
| Buderus Logano GB212 | `Logano GB212` | 170 |  |
| Bosch Condens 5000i, 5700i, GC9800iW, Buderus GB172i.2, GB182i.2, GB192i.2, Worcester Greenstar 8000 | `Condens 5000i, Greenstar 8000/GC9800IW, GB192i*2` | 195 |  |
| Buderus Logamax U122, Junkers Cerapur | `Logamax U122, Cerapur` | 203 | Ältere U122-Modelle haben einen iRT-Bus, siehe [unten](#not-compatible) |
| Kessel, der über einen Easy-Connect-Adapter angeschlossen ist | `Ecomline Excellent` | 206 | Die Ecomline Excellent selbst hat keinen EMS-Bus, siehe [unten](#not-compatible) |
| Buderus Logamax Plus GB192, GBH192i, Bosch Condens GC9000, Worcester Greenstar ErP | `Logamax Plus, GB192, Condens GC9000, Greenstar ErP` | 208 |  |
| MC400 | `Cascade MC400` | 210 |  |
| Kessel, der über einen EasyControl Adapter angeschlossen ist | `EasyControl Adapter` | 211 |  |
| Worcester Greenstar HIU, Buderus Logamax kompakt WS170 | `Greenstar HIU, Logamax kompakt WS170` | 219 |  |
| Buderus Logamax Plus GB122, Bosch Condens 2300, Junkers Cerapur GC2200W, Vulcano Lifestar Connect | `Logamax Plus GB122, Condense 2300, Junkers Cerapur GC2200W` | 234 | Ältere GB122-Modelle haben einen iRT-Bus, siehe [unten](#not-compatible) |

Wärmepumpen erscheinen in EMS-ESP als Kessel, sind aber unter [Wärmepumpen](Heat-Pumps) aufgeführt.

EMS-ESP erkennt ein Gerät an seiner Produkt-ID. Modelle mit derselben Produkt-ID haben auch denselben Namen, daher kann Ihr Gerät unter dem Namen eines anderen Modells erscheinen. Neuere Geräte melden zusätzlich ihren eigenen Namen, der zuerst angezeigt wird, zum Beispiel `K40RF/MX400`.

Auch ein nicht aufgeführtes Modell kann funktionieren, da viele Modelle dieselbe Produkt-ID haben. Die [Kompatibilitätsliste von BBQKees](https://bbqkees-electronics.nl/ems-device-compatibility/) enthält weitere Modelle und zeigt, wo das Gateway angeschlossen wird.

## Nicht kompatibel \{#not-compatible\}

Diese haben keinen EMS-Bus, den EMS-ESP nutzen kann. Die Liste stammt von BBQKees und ist nicht vollständig.

| Modelle | Bus |
| --- | --- |
| Nefit Ecomline Classic, Excellent, Economy | iRT |
| Buderus U104, U112, U114, U122, U124, Linea Kombi 23 | iRT |
| Ältere Buderus GB112, GB122 | iRT |
| Nefit Proline NxT, Proline Eco, Buderus GB012, Bosch 4500FM | OpenTherm |
| Junkers mit Heatronic oder Heatronic 2 | 3-Draht-Junkers-Bus |
| Buderus Logamatic 2105, 2107 | ECO-CAN |
| Buderus Logamatic 4000, 4121, 4212 | ECO-CAN, EMS (nicht nutzbar) |
| Bosch Tronic Heat 3000, 3500, Junkers Cerapur Balcony, Worcester Greenstar 12-24 Ri ErP | Kein Bus |

Ein Kessel mit iRT-Bus kann trotzdem ausgelesen werden, wenn er über einen Bosch EasyControl Adapter angeschlossen ist und ein EMS-Thermostat hat.

## Geräte-Entitäten mit Befehlen

:::info
Die nachstehenden Kesselbefehle variieren je nach Kessel type/brand und Systemkonfiguration. Einige Befehle funktionieren nicht, weil sie vom Regler oder Thermostat überschrieben werden. In diesem Fall gibt es Thermostatbefehle für diese Einstellung.
:::

:::warning
Diese Liste ist nicht vollständig und kann sich von Version zu Version ändern.
:::

| `command` | `data` | `id` | `comments` |
| -------------------- | ------------------------------------------- | ---- | ---------------------------------------------------------------------------------- |
| `comfort` | `<hot \|eco \| intelligent>` | | |
| `flowtemp` | `<degrees>` | | Begrenzt auf Heiztemperatur, eingestellt durch Thermostat, falls vorhanden |
| `dhw.settemp` | `<degrees>` | Nur wenn der Thermostat es nicht schafft |
| `boilhyston` | `<degrees>` | | Brenner unterhalb der Vorlauftemperatur starten (negativer Wert), erlaubter Bereich hängt vom Kesseltyp ab |
| `boilhystoff` | `<degrees>` | | Brenner oberhalb der Vorlauftemperatur stoppen (positiver Wert), erlaubter Bereich hängt vom Kesseltyp ab |
| `burnperiod` | `<minutes>` | | |
| `burnminpower` | `<%>` | | Nur für modulierte Brenner änderbar |
| `burnmaxpower` | `<%>` | | Nur für modulierte Brenner änderbar |
| `pumpdelay` | `<minutes>` | | |
| `dhw.activated` | `<off \| on>` | | |
| `dhw.tapactivated` | `<off \| on>` | | Sonderfunktion im Kesseltestmodus |
| `dhw.onetime` | `<off \| on>` | | Wird von einigen Thermostaten überschrieben, siehe Thermostatbefehle |
| `dhw.circpump` | `<off \| on>` | | |
| `dhw.circ` | `<off \| on>` | | Wird von einigen Thermostaten überschrieben, siehe Thermostatbefehle |
| `dhw.circmode` | `<n>` | | (1=1x3min, .. 6=6x3min, 7=ein) |
| `dhw.flowtempoffset` | `<degrees>` | | Offset zur Kesseltemperatur bei der Warmwasserbereitung |
| `dhw.maxpower` | `<%>` | | Maximale Leistung für Warmwasserheizung |
| `heatingactivated` | `<off \| on>` | | Bei einigen Systemen nicht änderbar. z.B. Einstellung durch MC10-Drehschalter |
| `heatingtemp` | `<degrees>` | | Obere Grenze für flowtemp, bei einigen Systemen nicht änderbar oder überschreibbar (MC10) |
| `maintenance` | `<off \| <hours> \| <dd.mm.yyyy> \| reset>` | | Wartung auf Datum oder Uhrzeit einstellen oder Meldung zurücksetzen |
| `pumpmodmin` | `<%>` | | Nur für modulierte Pumpen änderbar |
| `pumpmodmax` | `<%>` | | Nur für modulierte Pumpen änderbar |
| `reset` | `<error \| maintenance>` | | Verwenden Sie `reset error` nur, wenn es einen aktiven Fehler gibt!                                |
