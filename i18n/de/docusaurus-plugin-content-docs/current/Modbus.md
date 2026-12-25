---
id: Modbus
title: Modbus Integration
description: Access EMS-ESP entities using Modbus/TCP protocol for industrial automation systems
---

# Modbus

Über den Modbus-Anschluss können Sie Entitäten mithilfe des Modbus/TCP-Protokolls lesen und schreiben. Dazu ist eine Platine mit PSRAM erforderlich. Informationen zur Aktivierung und Konfiguration finden Sie unter [Settings](Modbus-Settings.md).

:::warning
Modbus verfügt weder über eine Anmeldung noch über eine Verschlüsselung. Jeder in Ihrem Netzwerk, der auf den Modbus-Port zugreifen kann, kann Werte lesen und ändern. Aktivieren Sie den Port nur, wenn Sie ihn tatsächlich nutzen, und machen Sie ihn niemals über das Internet erreichbar. Siehe [Securing your gateway](Securing).
:::

## Zuordnung von EMS-Entitäten zu Modbus-Registern

In diesem Dokument wird das Gerät, das eine Modbus-Anfrage sendet, als _Client_ (früher als _Modbus-Master_ bezeichnet) bezeichnet, und
das Gerät, das die Anfragen empfängt und bearbeitet, d. h. EMS-ESP, als _Server_ (früher als _Modbus-Slave_ bezeichnet).

EMS-ESP richtet für jedes an den EMS-Bus angeschlossene Gerät, einschließlich EMS-ESP selbst, einen Modbus-Server ein. Jeder Server wird
mit einer numerischen Kennung adressiert, die den Gerätetyp angibt. Eine Liste aller möglichen Server-IDs finden Sie unter [Server Unit Identifiers](Modbus-Server-IDs.md).

Ein Server ordnet alle Entitäten des von ihm repräsentierten Geräts in Blöcke ein, die den Entitäts-Tags entsprechen (z. B. `hc1` für
den ersten Heizkreis). Die Entitäten werden mit einem Offset innerhalb des Registerblocks adressiert. Eine Liste aller Block-Offsets finden Sie unter
[Register Blocks](Modbus-Register-Blocks.md).

Alle Werte werden in einem oder mehreren Registern gespeichert.

- Jedes Modbus-Register enthält einen 16-Bit-Wert.
- Numerische Werte werden als 16- oder 32-Bit-Ganzzahlen in einem oder zwei Registern gespeichert. Bei Werten, die in zwei Registern gespeichert sind, steht das höhere Wort
  an erster Stelle. Werte, die negativ sein können (`int8` und `int16`), werden als vorzeichenbehaftete 16-Bit-Ganzzahlen gespeichert.
- Viele Werte verfügen über einen Skalierungsfaktor, der für jedes Gerät und jede Entität separat definiert wird. Multiplizieren Sie den abgelesenen Wert mit dem
  Skalierungsfaktor. Beim Schreiben dividieren Sie den Wert zunächst durch diesen Faktor. Bei einem Skalierungsfaktor von 1/10 bedeutet beispielsweise ein Registerwert
  von 215 den Wert 21,5.
- Boolesche Werte werden in einem einzigen Register als 0 oder 1 gespeichert.
- Enums werden in einem einzigen Register als Nummer der Option gespeichert, beginnend bei 0.
- Zeichenketten sind null-terminiert und werden mit zwei Zeichen pro Register gespeichert.

Eine Liste aller Register-Offsets, Datentypen und Skalierungsfaktoren
finden Sie unter [Entity/Register Mapping](Modbus-Entity-Registers.md).

:::tip[Beispiel]
Ein Modbus-Client möchte die Soll-Vorlauftemperatur des zweiten Heizkreises (hc2) eines Thermostats vom Typ RC310 abfragen.

1. Die Tabelle [Server IDs](Modbus-Server-IDs.md) zeigt, dass die Geräte-ID eines Thermostats `7` lautet.
2. Die Tabelle [Register Blocks](Modbus-Register-Blocks.md) zeigt, dass der Offset für HC2 2000 beträgt.
3. Suchen Sie in [Entity/Register Mapping](Modbus-Entity-Registers.md) nach dem Thermostat „RC3*0, Moduline 3000/1010H, CW400, Sense II, HPC410“. Die Zeile `hc1.targetflowtemp` zeigt einen Register-Offset von 19, eine Registeranzahl von 1 und einen Skalierungsfaktor von 1. Die Liste zeigt nur den ersten Stromkreis an, der Offset ist für die anderen identisch.

Die Registeradresse lautet also 2000 + 19 = 2019. Der Client liest ein Register an der Adresse 2019 aus der Geräte-ID `7` aus. Der Skalierungsfaktor beträgt 1, daher entspricht der Wert der Temperatur in °C.
:::

Die Registeradressen beginnen bei 0, da sie in der Modbus-Anfrage so übermittelt werden. In einigen Programmen wird das erste Register als 1, 30001 oder 40001 angezeigt. In diesem Fall addieren Sie bitte 1 zur Adresse hinzu.

## Adressen nach einer Aktualisierung registrieren

Bei 3.10.0 behält ein Register seine Adresse bei, wenn EMS-ESP aktualisiert wird. Neue Entitäten erhalten neue Adressen, und die Adressen entfernter Entitäten werden nicht erneut verwendet.

3.10.0 verwendet dieselben Adressen wie 3.9.1. Wenn Sie ein Upgrade von einer älteren Version durchführen, überprüfen Sie alle von Ihnen verwendeten Adressen anhand von [Entity/Register Mapping](Modbus-Entity-Registers.md), da sich viele davon geändert haben.

Sollte sich eine Adresse jemals ändern müssen, wird der Wert von `REGISTER_MAP_VERSION` im [system server](Modbus-System-Server.md) erhöht. Ihr Modbus-Client kann diesen Wert auslesen und den Vorgang abbrechen, wenn er nicht Ihren Erwartungen entspricht.

## Der SYSTEM-Server

EMS-ESP weist einem Server, der allgemeine Informationen zu EMS-ESP bereitstellt, eine spezielle Einheitskennung zu: `1`. Die
Systemserver-Register sind unter [here](Modbus-System-Server.md) dokumentiert.

## Entity-Werte lesen und schreiben

Die folgenden Modbus-Funktionscodes sind implementiert:

- `READ_HOLD_REGISTER` (`0x03`)
- `READ_INPUT_REGISTER` (`0x04`)
- `WRITE_HOLD_REGISTER` (`0x06`)
- `WRITE_MULT_REGISTERS` (`0x10`)

Der Modbus-Anschluss unterstützt das Lesen und Schreiben einer einzelnen Entität pro Anfrage. Das Lesen oder Schreiben mehrerer Entitäten,
selbst wenn diese auf aufeinanderfolgende Register abgebildet sind, wird nicht unterstützt. Eine einzelne Entität, die auf mehrere Register abgebildet ist,
muss jedoch in einer einzigen Anfrage gelesen oder geschrieben werden.

Wenn Sie über mehr als ein Gerät desselben Typs verfügen, beispielsweise zwei Mischpulte, teilen sich diese eine Geräte-ID. EMS-ESP verwendet das erste Gerät, für das ein Wert für die Entität vorliegt.

### Fehler

| Code | Name | Ursache |
| --- | --- | --- |
| `02` | Ungültige Datenadresse | An dieser Adresse befindet sich keine Entität, oder die Anzahl der Register stimmt nicht mit der Registeranzahl der Entität überein |
| `03` | Ungültiger Datenwert | Der Schreibvorgang wurde abgelehnt, beispielsweise weil der Wert außerhalb des zulässigen Bereichs liegt oder die Entität nicht geändert werden kann |
| `04` | Ausfall eines Servergeräts | Die Entität hat keinen Wert oder das Gerät ist nicht vorhanden |
| `06` | Servergerät belegt | Es gab zu viele Schreibvorgänge, und die Option **„Schreibvorgänge über dem Limit ablehnen“** ist aktiviert. Siehe [Limit how often values are written](Securing#limit-how-often-values-are-written) |

Unter [System Log](Console#protokollstufen) finden Sie weitere Details.

Im schreibgeschützten Modus akzeptiert EMS-ESP einen Schreibvorgang ohne Fehlermeldung, leitet ihn jedoch nicht an das Gerät weiter.

## Registerzuordnungen aktualisieren (für Entwickler)

Nach dem Hinzufügen oder Ändern von EMS-Entitäten muss auch die Registerzuordnung aktualisiert werden. Diese ist in der Datei `src/core/modbus_entity_parameters.hpp` gespeichert, die für jede Entität den Tag-Typ, den Register-Offset und die Anzahl der Register enthält.

Um die Registerzuordnung zu aktualisieren, führen Sie diesen Befehl im Stammverzeichnis von EMS-ESP aus. Dazu wird [PlatformIO](https://docs.platformio.org/en/latest/core/installation/index.html) benötigt:

```sh
pio run -e build_modbus -t clean -t build
```

Es erstellt ein EMS-ESP für Ihren Computer, listet alle Entitäten auf und aktualisiert die Zuordnung. Vorhandene Entitäten behalten ihre Register bei, und neue Entitäten werden am Ende ihres Blocks hinzugefügt.

Um die Register aufzulisten, die seit einer Version verschoben, entfernt oder hinzugefügt wurden, führen Sie folgenden Befehl aus:

```sh
python3 ./scripts/modbus_register_diff.py v3.9.1 src/core/modbus_entity_parameters.hpp
```

Um `docs/dump_entities.csv` und die Modbus-Seiten im Ordner `docs` zu aktualisieren, führen Sie folgenden Befehl aus:

```sh
pio run -e build_standalone -t clean -t build
```

:::note

    Die Größe von String-Entitäten ist EMS-ESP zur Laufzeit nicht bekannt. Wenn Sie also eine neue String-Entität hinzufügen, müssen Sie
    auch die Größe des String-Feldes der Variablen `string_sizes` in `scripts/update_modbus_registers.py` hinzufügen, die die Kurznamen der Entitäten den String-Größen zuordnet.

:::
