---
id: Custom-Entities
title: Custom Entities
description: Add your own entities that read or write values in a specific EMS telegram, or that store your own values
---

# Aangepaste entiteiten

Met ‘Aangepaste entiteiten’ kun je je eigen entiteiten aan EMS-ESP toevoegen. Er zijn twee soorten:

- **Een waarde uit een EMS-telegram.** Gebruik dit wanneer EMS-ESP een entiteit nog niet ondersteunt, of om te zien hoe een waarde verandert wanneer je iets aanpast op je EMS-apparaat.
- **Uw eigen variabele.** EMS-ESP slaat de waarde op, en u kunt deze gebruiken in de [Scheduler](Scheduler), een [Profile](Profiles) of een ander systeem.

Je vindt ze onder **Modules > Aangepaste entiteiten**. Vanaf 3.10.0 kunnen alleen beheerders ze openen en wijzigen.

## Een entiteit toevoegen

Klik op **Toevoegen**, vul de velden in en sla je wijzigingen op de pagina op als je klaar bent. Om een soortgelijke entiteit aan te maken, open je een bestaande entiteit en klik je op **Dupliceren**.

Deze velden zijn voor elke entiteit hetzelfde:

| Veld | Opmerkingen |
| --- | --- |
| Naam | Verplicht. Maximaal 19 letters, cijfers of `_`. Elke naam mag slechts één keer worden gebruikt |
| Opslag | Zie [below](#opslag) voor de herkomst van de waarde |
| uitsluiten van MQTT en API | Verbergt de entiteit in MQTT, Home Assistant, Prometheus, het dashboard en de lijst met waarden in `/api/custom` |

### Opslag

| Opslag | De waarde | Na een herstart |
| --- | --- | --- |
| **EMS** | Wordt uit een EMS-telegram gelezen | Wordt opnieuw gelezen |
| **RAM** | Is een eigen variabele | Keert terug naar de standaardwaarde |
| **NVS** | Is je eigen variabele | Wordt bewaard |

`RAM`- en `NVS`-entiteiten hebben een **standaardwaarde** en een **eenheid**, en kunnen altijd worden gewijzigd. De waarde kan een getal of tekst zijn. Wanneer u wijzigingen op deze pagina opslaat, wordt de huidige waarde van een `RAM`-entiteit de nieuwe standaardwaarde. Gebruik `RAM` voor waarden die vaak veranderen, omdat het geheugen achter `NVS` slechts een beperkt aantal schrijfbewerkingen toestaat.

### Velden voor EMS-waarden \{#ems\}

| Veld | Opmerkingen |
| --- | --- |
| Apparaat-ID | Het apparaat dat het telegram verstuurt, in hexadecimale notatie, bijvoorbeeld `0x08` voor de ketel |
| Type-ID | Het type van het telegram, in hexadecimale notatie, bijvoorbeeld `0x18` |
| Offset | De positie van de waarde in het telegram, van 0 tot 255. De eerste gegevensbyte is 0 |
| Type waarde | Zie [below](#types) voor informatie over het uitlezen van de bytes |
| Factor | EMS-ESP vermenigvuldigt het getal in het telegram met deze factor. Gebruik `0.1` als 215 staat voor 21,5 |
| Eenheid | De eenheid van het getal, bijvoorbeeld °C |
| Bitmasker | Alleen voor `BOOL`, in hexadecimale notatie: welke bits van de byte moeten worden bekeken. Zo is `0x01` bijvoorbeeld de laagste bit en `0x80` de hoogste |
| Bytes | Alleen voor `RAW`: het aantal te lezen bytes, van 1 tot 255 |
| Schrijfbaar | Schakel deze optie in om de waarde te kunnen wijzigen. Lees eerst [Changing a value](#writing) |

### Waardetypen \{#types\}

| Type | Bytes | Waarden |
| --- | --- | --- |
| `BOOL` | 1 | Ingeschakeld als er ook maar één bit van het bitmasker is ingesteld |
| `INT8` | 1 | -128 tot 127 |
| `UINT8` | 1 | 0 tot 255 |
| `INT16` | 2 | -32768 tot 32767 |
| `UINT16` | 2 | 0 tot 65535 |
| `UINT24` | 3 | 0 tot 16777215 |
| `TIME` | 3 | Hetzelfde als `UINT24`, voor tijden en duur |
| `UINT32` | 4 | Positieve getallen. Je kunt getallen tot 16777215 opschrijven |
| `RAW` | 1 tot 255 | De bytes als hexadecimale tekst, bijvoorbeeld `01 2A FF` |

Bij waarden van meer dan één byte wordt de hoogste byte eerst weergegeven.

## Voorbeeld: een temperatuur aflezen

Deze entiteit leest de huidige aanvoertemperatuur af van een ketel die het telegram `0x18` verstuurt. EMS-ESP kent deze waarde al als `boiler/curflowtemp`, dus je kunt controleren of beide dezelfde waarde weergeven.

| Veld | Waarde |
| --- | --- |
| Naam | `my_flowtemp` |
| Opslag | `EMS` |
| Apparaat-ID | `0x08` |
| Type-ID | `0x18` |
| Offset | `1` |
| Type waarde | `UINT16` |
| Factor | `0.1` |
| Eenheid | °C |
| Beschrijfbaar | uit |

EMS-ESP vraagt het telegram zelf op, als het dat nog niet aan het lezen is, ongeveer één keer per minuut. Het kan even duren voordat de eerste waarde verschijnt.

## Een onbekende waarde bepalen

Een nieuwe warmtepomp kan bijvoorbeeld functies hebben die EMS-ESP nog niet kent. Om zo’n waarde te vinden:

1. Open [Console](Console#het-ems-verkeer-monitoren) en gebruik `watch` om de EMS-telegrammen te bekijken.
2. Wijzig de instelling op het apparaat of de thermostaat ervan, en zoek het telegram en de byte die daarmee mee veranderen.
3. Maak een aangepaste entiteit aan met die apparaat-ID, type-ID en offset. Probeer verschillende waarden en factoren uit totdat de waarde overeenkomt met het apparaat.
4. Vraag of het aan EMS-ESP kan worden toegevoegd, zodat iedereen er gebruik van kan maken. In [Troubleshooting](Troubleshooting#veel-rx-fouten) wordt uitgelegd wat je moet opnemen.

## Een entiteit gebruiken

| Waar | Hoe |
| --- | --- |
| WebUI | Op het dashboard |
| [API](Commands#gegevens-ophalen-uit-en-opslaan-in-aangepaste-entiteiten) | `/api/custom` voor alle waarden, `/api/custom/<name>` voor één entiteit |
| [MQTT](MQTT) | De waarden worden gepubliceerd in het onderwerp `custom_data`. Stuur een nieuwe waarde naar `custom/<name>` |
| [Console](Console) | `call custom <name> <value>` |
| [Scheduler](Scheduler) | `custom/<name>` als opdracht, in een formule of voorwaarde, of als entiteit van een On Change-schema |
| [Home Assistant](Home-Assistant) | Met MQTT Discovery worden de entiteiten toegevoegd aan het apparaat "ems-esp Custom Entities" |
| [Prometheus](Prometheus) | `/api/custom/metrics` |

De MQTT-onderwerpen beginnen met je basisonderwerp, dat standaard `ems-esp` is.

## Een waarde wijzigen \{#writing\}

:::warning
Als je gegevens schrijft naar een telegram dat je niet volledig begrijpt, kan dit de werking van je ketel of warmtepomp beïnvloeden of een storing veroorzaken. Je doet dit op eigen risico. Maak de entiteit eerst aan zonder **Writeable** en controleer of de waarde klopt.
:::

- **Getallen:** schrijf de waarde op zoals je die ziet. EMS-ESP deelt deze door de factor en weigert een waarde die niet bij het waardetype past.
- **`BOOL`:** EMS-ESP schrijft de volledige byte: het bitmasker voor 'aan' en `0` voor 'uit'. **De overige bits in die byte worden gewist**, dus gebruik dit alleen als ze niet voor iets anders worden gebruikt.
- **`RAW`:** voer hexadecimale bytes in, gescheiden door spaties of komma’s, bijvoorbeeld `01 2A FF`. Er worden meer bytes geweigerd dan is ingesteld bij **Bytes**.

Na het schrijven leest EMS-ESP de waarde weer uit het apparaat. Als de oude waarde wordt teruggegeven, heeft het apparaat de wijziging niet geaccepteerd.

Veel apparaten slaan instellingen op in een geheugen dat slechts een beperkt aantal schrijfbewerkingen aankan. Zorg ervoor dat een automatisering zo’n waarde niet voortdurend wijzigt.
