---
id: Modbus
title: Modbus Integration
description: Access EMS-ESP entities using Modbus/TCP protocol for industrial automation systems
---

# Modbus

Met de Modbus-connector kun je entiteiten lezen en schrijven via het Modbus/TCP-protocol. Hiervoor is een kaart met PSRAM nodig. Zie [Settings](Modbus-Settings.md)
voor informatie over het inschakelen en configureren ervan.

:::warning
Modbus kent geen aanmelding en geen versleuteling. Iedereen op uw netwerk die toegang heeft tot de Modbus-poort, kan waarden lezen en wijzigen. Schakel het alleen in als u het gebruikt, en zorg ervoor dat de poort nooit bereikbaar is via het internet. Zie [Securing your gateway](Securing).
:::

## Toewijzing van EMS-entiteiten aan Modbus-registers

In dit document wordt het apparaat dat een Modbus-verzoek verstuurt aangeduid als de _client_ (voorheen bekend als een _Modbus-master_) en
het apparaat dat de verzoeken ontvangt en afhandelt, d.w.z. EMS-ESP, als de _server_ (voorheen bekend als een _Modbus-slave_).

EMS-ESP maakt een Modbus-server aan voor elk apparaat dat op de EMS-bus is aangesloten, inclusief EMS-ESP zelf. Elke server wordt
aangeduid met een numerieke identificatiecode die het apparaattype aangeeft. Zie [Server Unit Identifiers](Modbus-Server-IDs.md)
voor een lijst met alle mogelijke server-ID’s.

Een server organiseert alle entiteiten van het apparaat dat hij vertegenwoordigt in blokken die overeenkomen met de entiteitstags (bijvoorbeeld `hc1` voor
het eerste verwarmingscircuit). De entiteiten worden aangeduid met een offset binnen het registerblok. Zie
[Register Blocks](Modbus-Register-Blocks.md) voor een lijst met alle blokoffsets.

Alle waarden worden in één of meer registers opgeslagen.

- Elk Modbus-register bevat een waarde van 16 bits.
- Getallen worden opgeslagen als 16- of 32-bits gehele getallen, in één of twee registers. Bij waarden die in twee registers zijn opgeslagen, staat het hoogste woord
  eerst. Waarden die negatief kunnen zijn (`int8` en `int16`) worden opgeslagen als 16-bits gehele getallen met teken.
- Veel getallen hebben een schaalfactor, die voor elk apparaat en elke entiteit afzonderlijk wordt gedefinieerd. Vermenigvuldig de afgelezen waarde met de
  schaalfactor. Bij het schrijven moet u de waarde eerst door deze factor delen. Bij een schaalfactor van 1/10 betekent een registerwaarde
  van 215 bijvoorbeeld 21,5.
- Booleaanse waarden worden in één enkel register opgeslagen als 0 of 1.
- Enums worden in één enkel register opgeslagen als het nummer van de optie, beginnend bij 0.
- Strings worden afgesloten met een null-teken en worden opgeslagen met twee tekens per register.

Zie [Entity/Register Mapping](Modbus-Entity-Registers.md) voor een overzicht van alle registeroffsets, gegevenstypen en schaalfactoren
.

:::tip[Voorbeeld]
Een Modbus-client wil de streefwaarde voor de aanvoertemperatuur van het tweede verwarmingscircuit (hc2) van een thermostaat van het type RC310 uitlezen.

1. Uit de tabel [Server IDs](Modbus-Server-IDs.md) blijkt dat de eenheidscode van een thermostaat `7` is.
2. Uit de tabel [Register Blocks](Modbus-Register-Blocks.md) blijkt dat de offset voor HC2 2000 is.
3. Zoek in [Entity/Register Mapping](Modbus-Entity-Registers.md) naar de thermostaat "RC3*0, Moduline 3000/1010H, CW400, Sense II, HPC410". De rij `hc1.targetflowtemp` geeft registeroffset 19, registeraantal 1 en schaalfactor 1 weer. De lijst toont alleen het eerste circuit; de offset is voor de overige circuits hetzelfde.

Het registeradres is dus 2000 + 19 = 2019. De client leest één register op adres 2019 uit apparaat-ID `7`. De schaalfactor is 1, dus de waarde is de temperatuur in °C.
:::

Registeradressen beginnen bij 0, zoals ze in het Modbus-verzoek worden verzonden. Sommige programma’s geven het eerste register weer als 1, 30001 of 40001. Tel in dat geval 1 bij het adres op.

## Adressen registreren na een update

Vanaf 3.10.0 behoudt een register zijn adres wanneer EMS-ESP wordt bijgewerkt. Nieuwe entiteiten krijgen nieuwe adressen, en adressen van verwijderde entiteiten worden niet opnieuw gebruikt.

3.10.0 gebruikt dezelfde adressen als 3.9.1. Als u een upgrade uitvoert vanaf een oudere versie, controleer dan alle adressen die u gebruikt aan de hand van [Entity/Register Mapping](Modbus-Entity-Registers.md), want veel adressen zijn verplaatst.

Als een adres ooit moet worden gewijzigd, wordt de waarde van `REGISTER_MAP_VERSION` in de [system server](Modbus-System-Server.md) verhoogd. Je Modbus-client kan deze waarde uitlezen en stoppen als deze niet overeenkomt met wat je verwacht.

## De SYSTEM-server

EMS-ESP wijst een speciale eenheidsidentificatie, `1`, toe aan een server die algemene informatie over EMS-ESP verstrekt. De
systeemregisters van de server zijn gedocumenteerd [here](Modbus-System-Server.md).

## Entiteitswaarden lezen en schrijven

De volgende Modbus-functiecodes zijn geïmplementeerd:

- `READ_HOLD_REGISTER` (`0x03`)
- `READ_INPUT_REGISTER` (`0x04`)
- `WRITE_HOLD_REGISTER` (`0x06`)
- `WRITE_MULT_REGISTERS` (`0x10`)

De Modbus-connector ondersteunt het lezen en schrijven van één entiteit per verzoek. Het lezen of schrijven van meerdere entiteiten,
zelfs als deze aan opeenvolgende registers zijn toegewezen, wordt niet ondersteund. Een enkele entiteit die aan meerdere registers is toegewezen,
moet echter in één enkel verzoek worden gelezen of geschreven.

Als je meer dan één apparaat van hetzelfde type hebt, bijvoorbeeld twee mengpanelen, delen deze één apparaat-ID. EMS-ESP gebruikt het eerste apparaat dat een waarde voor de entiteit heeft.

### Fouten

| Code | Naam | Oorzaak |
| --- | --- | --- |
| `02` | Ongeldig gegevensadres | Er is geen entiteit op dit adres, of het aantal registers komt niet overeen met het aantal registers van de entiteit |
| `03` | Ongeldige gegevenswaarde | Het schrijven is geweigerd, bijvoorbeeld omdat de waarde buiten het toegestane bereik valt of omdat de entiteit niet kan worden gewijzigd |
| `04` | Storing in het serverapparaat | De entiteit heeft geen waarde, of het apparaat is niet aanwezig |
| `06` | Serverapparaat bezet | Er waren te veel schrijfbewerkingen en de optie **Schrijfbewerkingen boven de limiet weigeren** is ingeschakeld. Zie [Limit how often values are written](Securing#limit-how-often-values-are-written) |

De [System Log](Console#logboekniveaus) geeft meer informatie.

In de alleen-lezenmodus accepteert EMS-ESP een schrijfopdracht zonder foutmelding, maar stuurt deze niet door naar het apparaat.

## Registertoewijzingen bijwerken (voor ontwikkelaars)

Na het toevoegen of wijzigen van EMS-entiteiten moet ook de registertoewijzing worden bijgewerkt. Deze wordt opgeslagen in het bestand `src/core/modbus_entity_parameters.hpp`, dat voor elke entiteit het tagtype, de registeroffset en het aantal registers bevat.

Voer deze opdracht uit vanuit de hoofdmap van EMS-ESP om de registertoewijzing bij te werken. Hiervoor is [PlatformIO](https://docs.platformio.org/en/latest/core/installation/index.html) nodig:

```sh
pio run -e build_modbus -t clean -t build
```

Het programma bouwt EMS-ESP voor je computer, geeft een overzicht van alle entiteiten en werkt de toewijzing bij. Bestaande entiteiten behouden hun registers, en nieuwe entiteiten worden aan het einde van hun blok toegevoegd.

Voer het volgende uit om een overzicht te krijgen van de registers die sinds een release zijn verplaatst, verwijderd of toegevoegd:

```sh
python3 ./scripts/modbus_register_diff.py v3.9.1 src/core/modbus_entity_parameters.hpp
```

Voer het volgende uit om `docs/dump_entities.csv` en de Modbus-pagina’s in de map `docs` bij te werken:

```sh
pio run -e build_standalone -t clean -t build
```

:::note

    De grootte van string-entiteiten is tijdens de uitvoering niet bekend bij EMS-ESP. Als je dus een nieuwe string-entiteit toevoegt, moet je
    ook de grootte van het stringveld toevoegen aan de variabele `string_sizes` in `scripts/update_modbus_registers.py`, die de korte namen van entiteiten koppelt aan de grootte van de strings.

:::
