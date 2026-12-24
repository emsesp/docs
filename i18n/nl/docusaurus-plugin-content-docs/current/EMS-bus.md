---
id: EMS-bus
title: The EMS Bus Explained
description: Technical documentation of the EMS bus protocol including telegram structure and communication details
---

# De EMS-bus uitgelegd

Pakketten worden vanaf elk ander compatibel aangesloten apparaat naar de EMS-„bus“ gestreamd via seriële TTL-overdracht met behulp van het protocol 9600 baud, 8N1 (8 bytes, geen pariteit, 1 stopbit). Elk pakket wordt afgesloten met een breeksignaal `<BRK>`, een 11-bits lang laag signaal bestaande uit nullen.

Een pakket kan bestaan uit één byte (zie ‘Polling’ hieronder) of uit een reeks van 6 of meer bytes die samen een daadwerkelijk datatelegram vormen. Een telegram voor de EMS 1.0 heeft altijd de volgende indeling:

`[src] [dest] [type] [offset] [data] [crc] <BRK>` (Write/Broadcast)

`[src] [dest|0x80] [type] [offset] [length] [crc] <BRK>` (Lezen)

De eerste 4 bytes worden in dit document aangeduid als de _header_.

Voor EMS+/EMS2.0 is het type langer dan 1 byte. De codering is:

`[src] [dest] FF [offset] [typeHigh] [typeLow] [data] [crc] <BRK>` (Write/Broadcast)

`[src] [dest|0x80] FF [offset] {length] [typeHigh] [typeLow] [crc] <BRK>` (Lezen)

En de _header_ is 6/7 bytes.

Apparaten van Junkers zetten de MSB in `[src]` op `[src|0x80]`, terwijl dat bij alle andere merken niet het geval is.

### EMS-ID's

Elk apparaat heeft een uniek ID.

In dit voorbeeld heeft een UBA-ketel een ID van 0x08 (zoals een MC10) en wordt deze ook wel de Bus Master genoemd.

Het circuit fungeert als servicesleutel en maakt daarom gebruik van een ID 0x0B. Deze ID is gereserveerd voor speciale apparaten die bestemd zijn voor servicetechnici.

### EMS-peiling

De busmaster (ketel) verstuurt elke seconde een poll-verzoek door een opeenvolgende lijst van alle mogelijke ID’s als één byte te verzenden, gevolgd door het breeksignaal. Bij de ID is het hoogste 8e bit (MSB) altijd ingesteld, dus in de code zoeken we naar berichten van 1 byte die overeenkomen met het formaat `[dest|0x80] <BRK>`. Bij Junkers-apparaten is het MSB niet ingesteld.

Elk aangesloten apparaat kan op een polling-verzoek reageren met een bevestiging door één byte terug te sturen met zijn eigen ID. In ons geval zouden we uitkijken naar een `[0x8B] <BRK>` (dat wij zijn) en vervolgens `[0x0B] <BRK>` terugsturen om aan te geven dat we actief en gereed zijn.

Polling is tevens de trigger om te beginnen met het verzenden van pakketten die in de wachtrij staan om te worden verzonden. Dit moet binnen 200 ms gebeuren, anders loopt de busmaster vast.

### EMS-uitzendingen

Wanneer een apparaat naar iedereen uitzendt, is er geen specifieke bestemming nodig. `[dest]` is altijd 0x00.

In de onderstaande tabellen wordt weergegeven welke typen regelmatig worden uitgezonden door de ketel (in dit geval ID 0x08) en de thermostaat (ID 0x17). De **gegevenslengte** is exclusief de header van 4 bytes en de CRC, en de **naam** verwijst naar die in het Duitse [EMS wiki](https://emswiki.thefischer.net/doku.php?id="wiki:ems:telegramme").

| `Source (ID)`   | `Type ID` | `Name` | `Description` | `Data length` | `Frequency`  |
| ------------- | ------- | ------------------- | -------------------------------------- | ----------- | ---------- |
| Boiler (0x08) | 0x34    | UBAMonitorWWMessage | warmwatertemperatuur | 19 bytes    | 10 seconden |
| Ketel (0x08) | 0x18    | UBAMonitorFast | keteltemperaturen, vermogen, gas/pump schakelaars | 25 bytes    | 10 seconden |
| Ketel (0x08) | 0x19    | UBAMonitorSlow | keteltemperatuur en tijden | 22 bytes    | 60 seconden |
| Ketel (0x08) | 0x1C    | UBA-onderhoudsmelding  | onderhoudsmeldingen | 27 bytes    | 60 seconden |
| Ketel (0x08) | 0x2A    | n/a | status, afhankelijk van het keteltype | 21 bytes    | 10 seconden |
| Ketel (0x08) | 0x07    | n/a | ? | 21 bytes    | 30 seconden |

| Bron (ID) | Type-ID | Naam | Beschrijving | Frequentie  |
| ----------------- | ------- | ----------------- | --------------------------------------------------- | ---------- |
| Thermostaat (0x17) | 0x06    | RCTime | geeft de tijd en datum op de thermostaat weer | 60 seconden |
| Thermostaat (0x17) | 0x91    | RC30StatusMessage | geeft de huidige en ingestelde temperatuur weer | 60 seconden |
| Thermostaat (0x17) | 0xA3    | RCTempMessage     | geeft temperatuurwaarden van externe (buiten)sensoren weer | 60 seconden |

### EMS Lezen en schrijven

Telegrammen kunnen pas worden verzonden nadat de Master (boiler) een poll naar het ontvangende apparaat heeft gestuurd. Het antwoord kan een leesopdracht zijn om gegevens op te vragen, of een schrijfopdracht om gegevens te verzenden. Aan het einde van de overdracht wordt er een poll-antwoord verzonden vanuit de client (`<ID> <BRK>`) om aan te geven dat we klaar zijn en de bus vrij te maken voor andere clients.

Bij het uitvoeren van een verzoek om gegevens te lezen is de `[src]` ons apparaat `(0x0B)` en moet bij de `[dest]` de MSB (8e bit) zijn ingesteld. Stel dat we gegevens opvragen van de thermostaat, dan zouden we `[dest] = 0x97` gebruiken, aangezien RC20 een ID heeft van 0x17. In emsesp-logs wordt dit verzoek weergegeven met `R` tussen `[src]` en `[dst]`: _"Me(0x0B) R Thermostaat(0x17)..."_.

Na een schrijfverzoek is het 8e bit van `[dest]` niet ingesteld en na dit schrijfverzoek stuurt het doelapparaat ofwel een enkele byte 0x01 bij succes, ofwel 0x04 bij een fout. In emsesp-logs wordt deze schrijfbewerking weergegeven met `W` tussen `[src]` en `[dst]`: _"Me(0x0B) W Thermostaat(0x17)..."_.

### EMS-telegrammen ophalen

Niet alle telegrammen worden regelmatig verzonden; veel insteltelegrammen worden alleen gedeeltelijk verzonden als er een wijziging is. Om alle waarden uit een telegram te verkrijgen, moet EMS-ESP een leesverzoek naar het apparaat sturen, waarna het apparaat het telegram uitsluitend aan EMS-ESP terugstuurt; dit noemen we „een telegram ophalen”.

In `system/info` worden de apparaten vermeld met de handlers (type-ids die worden verwerkt):

- `handlers received`: Telegrammen die regelmatig door het apparaat naar iedereen worden verzonden: _"Boiler(0x08) B All(0x00)..."_
- `handlers fetched`: Telegrammen die niet worden uitgezonden en waar EMS-ESP eens per minuut om vraagt: _"Me(0x0B) R Boiler(0x08) .. Boiler(0x08) W Me(0x0B)..."_
- `handlers pending`: Telegrammen zijn nog niet ontvangen of zijn leeg bij het ophalen. Voorbeeld: ems-boilers gebruikt telegram 0x18 om de werkelijke waarden te bewaken, ems+ boilers gebruikt telegram 0xE4 voor dezelfde informatie. Als u 0x18 in de lijst met ontvangen telegrammen aantreft, hebt u een ems-boiler en staat 0xE4 in de wachtrij.
