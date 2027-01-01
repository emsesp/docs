---
id: Modbus-System-Server
title: Modbus System Server
description: EMS-ESP system information accessible via Modbus registers including device count and register map version
---

# Modbus-systeemserver

:::warning
Dit bestand is automatisch gegenereerd. Niet wijzigen.
:::

EMS-ESP levert aan een server algemene, alleen-lezen informatie met een apparaat-ID `1`.
Het reageert op functiecode `04` (invoerregisters lezen) en levert de volgende gegevens:

| `Name` | `Description` | `Register offset` | `Register count` |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | -------------- |
| NUM_DEVICES | Het aantal apparaten dat op de EMS-bus is herkend | 1 | 1 |
| REGISTER_MAP_VERSION | Versie van de entity/register-toewijzing. Deze begint bij 1 (momenteel 1) en wordt alleen verhoogd wanneer een bestaand register wordt verplaatst of verwijderd, niet wanneer er nieuwe registers worden toegevoegd. Een Modbus-client kan dit één keer uitlezen en stoppen als de waarde niet overeenkomt met de waarde waaraan deze was toegewezen. | 2 | 1 |
| DEVICE_TYPE_AND_ID | Het apparaattype en de ID voor elk apparaat. "n" in de registeroffset is de index van het apparaat, waarbij 0 `<=` n `<` NUM_DEVICES. De eerste byte van de 16-bits waarde bevat de [device type](Modbus-Server-IDs.md), de tweede byte bevat de apparaat-ID. | 1000 + n | 1 |
