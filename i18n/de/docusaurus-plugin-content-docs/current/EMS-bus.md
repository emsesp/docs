---
id: EMS-bus
title: The EMS Bus Explained
description: Technical documentation of the EMS bus protocol including telegram structure and communication details
---

# Der EMS-Bus im Überblick

Pakete werden von jedem anderen kompatiblen, angeschlossenen Gerät über eine serielle TTL-Übertragung mit dem Protokoll 9600 Baud, 8N1 (8 Byte, keine Parität, 1 Stoppbit) an den EMS-„Bus“ übertragen. Jedes Paket wird mit einem Break-Signal `<BRK>` abgeschlossen, einem 11 Bit langen Low-Signal aus Nullen.

Ein Paket kann aus einem einzelnen Byte bestehen (siehe „Polling“ weiter unten) oder aus einer Zeichenfolge von 6 oder mehr Bytes, die ein eigentliches Datentelegramm bilden. Ein Telegramm für EMS 1.0 hat immer das folgende Format:

`[src] [dest] [type] [offset] [data] [crc] <BRK>` (Write/Broadcast)

`[src] [dest|0x80] [type] [offset] [length] [crc] <BRK>` (Lesen)

Die ersten 4 Bytes werden in diesem Dokument als „_header_“ bezeichnet.

Bei EMS+/EMS2.0 ist der Typ länger als 1 Byte. Die Kodierung lautet:

`[src] [dest] FF [offset] [typeHigh] [typeLow] [data] [crc] <BRK>` (Write/Broadcast)

`[src] [dest|0x80] FF [offset] {length] [typeHigh] [typeLow] [crc] <BRK>` (Lesen)

Und der _Header_ ist 6/7 Bytes groß.

Geräte von Junkers setzen das MSB in `[src]` auf `[src|0x80]`, alle anderen Marken tun dies nicht.

### EMS-IDs

Jedes Gerät verfügt über eine eindeutige ID.

In diesem Beispiel hat ein UBA-Heizkessel die ID 0x08 (z. B. ein MC10) und wird auch als „Bus-Master“ bezeichnet.

Die Schaltung fungiert als Service-Schlüssel und verwendet daher die ID 0x0B. Diese ID ist für spezielle Geräte reserviert, die für Servicetechniker bestimmt sind.

### EMS-Umfrage

Der Bus-Master (Heizkessel) sendet jede Sekunde eine Abfrage, indem er eine fortlaufende Liste aller möglichen IDs als einzelnes Byte, gefolgt vom Break-Signal, aussendet. Das 8. Bit (MSB) der ID ist immer gesetzt, daher suchen wir im Code nach 1-Byte-Nachrichten, die dem Format `[dest|0x80] <BRK>` entsprechen. Bei Junkers-Geräten ist das MSB nicht gesetzt.

Jedes verbundene Gerät kann auf eine Polling-Anfrage mit einer Bestätigung reagieren, indem es ein einzelnes Byte mit seiner eigenen ID zurücksendet. In unserem Fall würden wir auf ein `[0x8B] <BRK>` (das uns bezeichnet) warten und dann `[0x0B] <BRK>` zurücksenden, um zu signalisieren, dass wir aktiv und bereit sind.

Die Abfrage ist zudem der Auslöser für den Start der Übertragung aller zum Versand in der Warteschlange befindlichen Pakete. Dies muss innerhalb von 200 ms erfolgen, da sonst beim Bus-Master ein Timeout auftritt.

### EMS-Rundfunk

Wenn ein Gerät eine Übertragung an alle sendet, ist kein bestimmtes Ziel erforderlich. `[dest]` ist immer 0x00.

Die folgenden Tabellen zeigen, welche Typen regelmäßig vom Heizkessel (in diesem Fall ID 0x08) und vom Thermostat (ID 0x17) gesendet werden. Die **Datenlänge** versteht sich ohne den 4-Byte-Header und den CRC, und der **Name** bezieht sich auf die Angaben im deutschen [EMS wiki](https://emswiki.thefischer.net/doku.php?id="wiki:ems:telegramme").

| `Source (ID)`   | `Type ID` | `Name` | `Description` | `Data length` | `Frequency`  |
| ------------- | ------- | ------------------- | -------------------------------------- | ----------- | ---------- |
| Heizkessel (0x08) | 0x34    | UBAMonitorWWMessage | Warmwassertemperatur | 19 Byte    | 10 Sekunden |
| Heizkessel (0x08) | 0x18    | UBAMonitorFast | Kessel-Temperaturen, Leistung, gas/pump-Schalter | 25 Byte    | 10 Sekunden |
| Heizkessel (0x08) | 0x19    | UBAMonitorSlow | Temperatur und Zeitangaben des Heizkessels | 22 Bytes    | 60 Sekunden |
| Kessel (0x08) | 0x1C    | UBA-Wartungsmeldung  | Wartungsmeldungen | 27 Byte    | 60 Sekunden |
| Heizkessel (0x08) | 0x2A    | n/a | Status, spezifisch für den Heizkesseltyp | 21 Byte    | 10 Sekunden |
| Heizkessel (0x08) | 0x07    | n/a | ? | 21 Byte    | 30 Sekunden |

| Quelle (ID) | Typ-ID | Name | Beschreibung | Häufigkeit  |
| ----------------- | ------- | ----------------- | --------------------------------------------------- | ---------- |
| Thermostat (0x17) | 0x06    | RCTime | gibt Uhrzeit und Datum am Thermostat zurück | 60 Sekunden |
| Thermostat (0x17) | 0x91    | RC30StatusMessage | gibt die aktuelle und die eingestellte Temperatur zurück | 60 Sekunden |
| Thermostat (0x17) | 0xA3    | RCTempMessage     | gibt Temperaturwerte von externen (Außen-)Sensoren zurück | 60 Sekunden |

### EMS – Lesen und Schreiben

Telegramme können erst gesendet werden, nachdem der Master (Kessel) eine Abfrage an das Empfangsgerät gesendet hat. Die Antwort kann ein Lese-Befehl zum Anfordern von Daten oder ein Schreib-Befehl zum Senden von Daten sein. Am Ende der Übertragung wird vom Client (`<ID> <BRK>`) eine Poll-Antwort gesendet, um anzuzeigen, dass der Vorgang abgeschlossen ist, und den Bus für andere Clients freizugeben.

Bei der Ausführung einer Anfrage zum Auslesen von Daten ist `[src]` unser Gerät `(0x0B)`, und bei `[dest]` muss das MSB (8. Bit) gesetzt sein. Angenommen, wir würden Daten vom Thermostat anfordern, würden wir `[dest] = 0x97` verwenden, da RC20 die ID 0x17 hat. In den emsesp-Protokollen wird diese Anfrage mit `R` zwischen `[src]` und `[dst]` angezeigt: _„Me(0x0B) R Thermostat(0x17) ...“_.

Nach einem Schreibbefehl ist das 8. Bit des `[dest]` nicht gesetzt, und nach diesem Schreibbefehl sendet das Zielgerät entweder ein einzelnes Byte 0x01 bei Erfolg oder 0x04 bei einem Fehler. In den emsesp-Protokollen wird dieser Schreibvorgang mit `W` zwischen `[src]` und `[dst]` angezeigt: _„Me(0x0B) W Thermostat(0x17) ...“_.

### EMS-Telegramme abrufen

Nicht alle Telegramme werden regelmäßig gesendet; viele Einstelltelegramme werden nur teilweise gesendet, wenn sich etwas ändert. Um alle Werte aus einem Telegramm abzurufen, muss EMS-ESP eine Leseanforderung an das Gerät senden, woraufhin das Gerät das Telegramm ausschließlich an EMS-ESP zurücksendet; dies bezeichnen wir als „Abrufen eines Telegramms“.

In `system/info` sind die Geräte mit den Handlern (zu verarbeitende Typ-IDs) aufgeführt:

- `handlers received`: Telegramme, die häufig vom Gerät an alle gesendet werden: _"Boiler(0x08) B All(0x00)..."_
- `handlers fetched`: Telegramme, die nicht gesendet werden und einmal pro Minute von EMS-ESP angefordert werden: _"Me(0x0B) R Boiler(0x08) .. Boiler(0x08) W Me(0x0B)..."_
- `handlers pending`: Telegramme sind noch nicht empfangen worden oder beim Abruf leer. Beispiel: „ems-boilers“ verwendet das Telegramm 0x18 zur Überwachung der Istwerte, „ems+ boilers“ nutzt das Telegramm 0xE4 für dieselben Informationen. Wenn Sie 0x18 in der Liste der empfangenen Telegramme finden, besitzen Sie einen ems-Boiler, und 0xE4 steht noch aus.
