---
id: Boilers
title: Boilers
description: Complete list of supported boiler models from Bosch, Buderus, Nefit, Junkers, Sieger, and Worcester brands
---

# Ketels

Dit is de huidige lijst met ondersteunde boilers van merken als Buderus, Nefit, Sieger, Junkers en Bosch:

| Modellen | Weergave in EMS-ESP | Product-ID | Opmerkingen |
| --- | --- | --- | --- |
| Worcester Greenstar 2000 | `Greenstar 2000` | 11 |  |
| Bosch C1200W | `C1200W` | 12 |  |
| Bosch Compress Hybrid CS5800iG (gasketel) | `CS5800iG` | 16 |  |
| BK13, BK15, Nefit Smartline, Buderus GB142, GB152 | `BK13/BK15, Smartline, GB1*2` | 64 |  |
| Buderus Logano GB125, GB135 (MC10) | `Logano GB1*5, Logamatic MC10` | 72 |  |
| CM10 | `Cascade CM10` | 81 |  |
| Buderus Logamax Plus GB022 | `Logamax Plus GB022` | 84 |  |
| Bosch Condens 2500, 3000W, Junkers Cerapur Top, Cerapur Compact, Cerapur ZSB 14-3 A, Worcester Greenstar 550CDi | `Condens, Logamax/Logomatic, Cerapur Top, Greenstar, Generic HT3` | 95 |  |
| Nefit Topline, Buderus GB162 | `Topline, GB162` | 115 |  |
| MCM10 | `Cascade MCM10` | 121 |  |
| Nefit Proline | `Proline` | 122 | Niet de Proline NxT, zie [hieronder](#not-compatible) |
| Nefit Trendline, Buderus GB072, GB172, Bosch GC7000iW, Junkers Cerapur, Worcester Greenstar Si | `GB*72, Trendline, Cerapur, Greenstar Si` | 123 |  |
| Buderus GB212 | `GB212` | 131 |  |
| Bosch GC7000F, Condens 7400iF | `GC7000F` | 132 |  |
| Buderus Logano GB125 (MC110), KB195i | `Logano GB125/KB195i, Logamatic MC110` | 133 |  |
| Worcester Greenstar 30Ri Compact | `Greenstar 30Ri Compact` | 154 |  |
| Junkers Suprapur-o | `Suprapur-o` | 155 |  |
| Junkers Cerapur Aero | `Cerapur Aero` | 167 |  |
| Buderus Logano GB212 | `Logano GB212` | 170 |  |
| Bosch Condens 5000i, 5700i, GC9800iW, Buderus GB172i.2, GB182i.2, GB192i.2, Worcester Greenstar 8000 | `Condens 5000i, Greenstar 8000/GC9800IW, GB192i*2` | 195 |  |
| Buderus Logamax U122, Junkers Cerapur | `Logamax U122, Cerapur` | 203 | Oudere U122-modellen hebben een iRT-bus, zie [hieronder](#not-compatible) |
| Ketel die via een Easy Connect-adapter is aangesloten | `Ecomline Excellent` | 206 | De Ecomline Excellent zelf heeft geen EMS-bus, zie [hieronder](#not-compatible) |
| Buderus Logamax Plus GB192, GBH192i, Bosch Condens GC9000, Worcester Greenstar ErP | `Logamax Plus, GB192, Condens GC9000, Greenstar ErP` | 208 |  |
| MC400 | `Cascade MC400` | 210 |  |
| Ketel die via een EasyControl Adapter is aangesloten | `EasyControl Adapter` | 211 |  |
| Worcester Greenstar HIU, Buderus Logamax kompakt WS170 | `Greenstar HIU, Logamax kompakt WS170` | 219 |  |
| Buderus Logamax Plus GB122, Bosch Condens 2300, Junkers Cerapur GC2200W, Vulcano Lifestar Connect | `Logamax Plus GB122, Condense 2300, Junkers Cerapur GC2200W` | 234 | Oudere GB122-modellen hebben een iRT-bus, zie [hieronder](#not-compatible) |

Warmtepompen verschijnen in EMS-ESP als ketel, maar staan onder [Warmtepompen](Heat-Pumps).

EMS-ESP herkent een apparaat aan zijn product-ID. Modellen met dezelfde product-ID hebben ook dezelfde naam, dus jouw apparaat kan onder de naam van een ander model verschijnen. Nieuwere apparaten melden ook hun eigen naam, die als eerste wordt getoond, bijvoorbeeld `K40RF/MX400`.

Een model dat niet in de lijst staat kan toch werken, omdat veel modellen dezelfde product-ID hebben. De [compatibiliteitslijst van BBQKees](https://bbqkees-electronics.nl/ems-device-compatibility/) bevat meer modellen en laat zien waar je de gateway aansluit.

## Niet compatibel \{#not-compatible\}

Deze hebben geen EMS-bus die EMS-ESP kan gebruiken. De lijst komt van BBQKees en is niet volledig.

| Modellen | Bus |
| --- | --- |
| Nefit Ecomline Classic, Excellent, Economy | iRT |
| Buderus U104, U112, U114, U122, U124, Linea Kombi 23 | iRT |
| Oudere Buderus GB112, GB122 | iRT |
| Nefit Proline NxT, Proline Eco, Buderus GB012, Bosch 4500FM | OpenTherm |
| Junkers met Heatronic of Heatronic 2 | 3-draads Junkers-bus |
| Buderus Logamatic 2105, 2107 | ECO-CAN |
| Buderus Logamatic 4000, 4121, 4212 | ECO-CAN, EMS (niet bruikbaar) |
| Bosch Tronic Heat 3000, 3500, Junkers Cerapur Balcony, Worcester Greenstar 12-24 Ri ErP | Geen bus |

Een ketel met een iRT-bus kan toch worden uitgelezen als hij via een Bosch EasyControl Adapter is aangesloten en een EMS-thermostaat heeft.

## Apparaatentiteiten met opdrachten

:::info
De onderstaande ketelcommando's variëren afhankelijk van de ketel type/brand en systeemconfiguratie Sommige commando's zullen niet werken omdat ze worden overschreven door regelaar of thermostaat. In dit geval zijn er thermostaatcommando's voor deze instelling.
:::

:::warning
Deze lijst is niet volledig en kan tussen versies veranderen.
:::

| `command` | `data` | `id` | `comments` |
| -------------------- | ------------------------------------------- | ---- | ---------------------------------------------------------------------------------- |
| `comfort` | `<hot \|eco \| intelligent>` | | |
| `flowtemp` | `<degrees>` | | Beperkt tot verwarmingstemperatuur, ingesteld door thermostaat indien aanwezig |
| `dhw.settemp` | `<degrees>` | | Alleen als thermostaat het niet beheert |
| `boilhyston` | `<degrees>` | Start brander onder flowtemp (negatieve waarde), toegestaan bereik hangt af van keteltype |
| `boilhystoff` | `<degrees>` | Stop brander boven flowtemp (positieve waarde), toegestaan bereik hangt af van keteltype |
| `burnperiod` | `<minutes>` | | |
| `burnminpower` | `<%>` | | Alleen te wijzigen voor gemoduleerde branders |
| `burnmaxpower` | `<%>` | | Alleen te wijzigen voor gemoduleerde branders |
| `pumpdelay` | `<minutes>` | | |
| `dhw.activated` | `<off \| on>` | | |
| `dhw.tapactivated` | `<off \| on>` | | Speciale functie die werkt in boilertestmodus |
| `dhw.onetime` | `<off \| on>` | | Overschreven door sommige thermostaten, zie thermostaatopdrachten |
| `dhw.circpump` | `<off \| on>` | | |
| `dhw.circ` | `<off \| on>` | | Overschreven door sommige thermostaten, zie thermostaatopdrachten |
| `dhw.circmode` | `<n>` | | (1=1x3min, ... 6=6x3min, 7=on) |
| `dhw.flowtempoffset` | `<degrees>` | Offset naar boilertemperatuur bij het bereiden van warm water |
| `dhw.maxpower` | `<%>` | Maximumvermogen voor verwarming van warm water |
| `heatingactivated` | `<off \| on>` | | Niet wijzigbaar voor sommige systemen. bijv. Ingesteld door MC10 draaiknop |
| `heatingtemp` | `<degrees>` | Bovengrens voor flowtemp, niet wijzigbaar voor sommige systemen of overschrijfbaar (MC10) |
| `maintenance` | `<off \| <hours> \| <dd.mm.yyyy> \| reset>` | Stel onderhoud in op datum of tijd of reset bericht |
| `pumpmodmin` | `<%>` | | Alleen te wijzigen voor gemoduleerde pompen |
| `pumpmodmax` | `<%>` | | Alleen te wijzigen voor gemoduleerde pompen |
| `reset` | `<error \| maintenance>` | Gebruik `reset error` alleen als er een actieve fout is!                                |
