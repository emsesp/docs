---
id: Modbus-System-Server
title: Modbus System Server
description: EMS-ESP system information accessible via Modbus registers including device count and register map version
---

# Modbus-Systemserver

:::warning
Diese Datei wurde automatisch generiert. Bitte nicht ändern.
:::

EMS-ESP stellt einem Server allgemeine, schreibgeschützte Informationen mit der Geräte-ID `1` zur Verfügung.
Es antwortet mit dem Funktionscode `04` (Eingangsregister lesen) und liefert die folgenden Daten:

| `Name` | `Description` | `Register offset` | `Register count` |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | -------------- |
| NUM_DEVICES | Die Anzahl der auf dem EMS-Bus erkannten Geräte | 1 | 1 |
| REGISTER_MAP_VERSION | Version der entity/register-Zuordnung. Sie beginnt bei 1 (derzeit 1) und wird nur erhöht, wenn ein vorhandenes Register verschoben oder entfernt wird, nicht jedoch, wenn neue Register hinzugefügt werden. Ein Modbus-Client kann diesen Wert einmal auslesen und den Vorgang abbrechen, wenn der Wert nicht mit dem übereinstimmt, dem er zugeordnet wurde. | 2 | 1 |
| DEVICE_TYPE_AND_ID | Der Gerätetyp und die ID für jedes Gerät. „n“ im Register-Offset ist der Index des Geräts, wobei 0 `<=` n `<` NUM_DEVICES gilt. Das erste Byte des 16-Bit-Werts enthält den [device type](Modbus-Server-IDs.md), das zweite Byte enthält die Geräte-ID. | 1000 + n | 1 |
