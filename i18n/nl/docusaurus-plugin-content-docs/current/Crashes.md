---
id: Crashes
title: What to do when EMS-ESP crashes
description: How to report an EMS-ESP crash, download the crash dump and decode it yourself
---

# Wat te doen als EMS-ESP vastloopt

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Vanaf 3.10.0 slaat de ESP32, wanneer EMS-ESP crasht (een paniekfout, `abort()`, stackoverflow of watchdog), een crashdump op in het flashgeheugen voordat het apparaat opnieuw opstart. De dump blijft na de herstart behouden en wordt bewaard totdat deze bij de volgende crash wordt vervangen, of totdat je deze wist.

Alleen kaarten met 16 MB of 32 MB flashgeheugen bieden ruimte voor een crashdump; de kaarten met 4 MB hebben die ruimte niet. Bij een spanningsdaling, een stroomstoring of een normale herstart wordt er geen dump opgeslagen.

## Een crash melden \{#reporting-a-crash\}

Na de herstart schrijft EMS-ESP `Crash dump found: ...` naar het systeemlogboek, en `/api/system/info` toont hetzelfde overzicht als `coredump` in de sectie `system`. Bijvoorbeeld:

```text
task=async_tcp pc=0x400d1234 cause=28 vaddr=0x00000000 bt=0x400d1234 0x400d5678 0x400e9abc sha=1a2b3c4d5 reason=LoadProhibited
```

Kopieer deze regel naar een [GitHub issue](https://github.com/emsesp/EMS-ESP32/issues), samen met de EMS-ESP-versie en je bord, en wat er vlak voor de crash gebeurde. De ontwikkelaars kunnen aan de hand van de adressen achterhalen op welke plek in de code de crash plaatsvond.

Voeg, indien mogelijk, ook de volledige crashdump toe aan het probleem. Download deze als beheerder:

- in EMS-ESP: **Instellingen > Download/Upload**, knop **Crash Dump**. Deze wordt alleen weergegeven als er een dump is. Scripts kunnen `GET /rest/coredump` gebruiken.
- in EMS-ESP Recovery: het gedeelte **Crash Dump** op het dashboard, nadat je je hebt aangemeld. Hier wordt ook de samenvattingsregel weergegeven. Dit is handig wanneer EMS-ESP zo vaak is gecrasht dat het bord in plaats daarvan de Recovery-modus heeft gestart.

Beide slaan een `coredump.bin`-bestand op.

Wis vervolgens de dump, zodat de volgende crash duidelijk een nieuwe is: voer `call system coredump` uit in de console, of verstuur `POST /api/system/coredump` als beheerder.

| Veld    | Betekenis |
| -------- | -------------------------------------------------------------------------------- |
| `task`   | de taak die vastliep |
| `pc`     | het adres in de firmware waar het programma is vastgelopen |
| `cause`  | de oorzaak van de uitzondering op de ESP32, bijv. 28 = LoadProhibited, 29 = StoreProhibited |
| `vaddr`  | het geheugenadres waartoe toegang is verkregen; een waarde dicht bij 0 duidt meestal op een null-pointer |
| `bt`     | de backtrace, met eerst de functie die de crash veroorzaakte en daarna de functies die deze hebben aangeroepen |
| `sha`    | het begin van de SHA256-hash van de firmware die is gecrasht |
| `reason` | de reden voor de paniek, bijvoorbeeld het `abort()`- of watchdog-bericht |

Op de C3 en C6 is er geen backtrace, alleen `ra` (retouradres), `mcause` en `mtval`.

## Een crashdump zelf ontcijferen

Voor het decoderen is het `firmware.elf`-bestand van de exacte build nodig die is gecrasht. Als je EMS-ESP zelf bouwt, wordt van elke build een gzipped kopie bewaard als `build/elf/<variant>-<sha>.elf.gz`, waarbij `<sha>` overeenkomt met het `sha`-nummer in het crashverslag. Pak het uit met `gunzip -k`. Deze bestanden zijn elk ongeveer 20 MB groot, dus verwijder af en toe de oude bestanden.

Zet de adressen uit het overzicht om in functie, bestand en regel:

```bash
# ESP32, use xtensa-esp32s3-elf-addr2line for the S3 and xtensa-esp32s2-elf-addr2line for the S2
~/.platformio/packages/toolchain-xtensa-esp-elf/bin/xtensa-esp32-elf-addr2line -pfiaC \
  -e .pio/build/s_16M_P/firmware.elf 0x400d1234 0x400d5678 0x400e9abc

# C3/C6, pass the pc and ra
~/.platformio/packages/toolchain-riscv32-esp/bin/riscv32-esp-elf-addr2line -pfiaC \
  -e .pio/build/c3_mini_4M/firmware.elf 0x42001234 0x42005678
```

Decodeer voor de stacks en registers van elke taak de gedownloade `coredump.bin` met de `firmware.elf`:

```bash
~/.platformio/penv/bin/esp-coredump info_corefile -t raw -c coredump.bin .pio/build/s_16M_P/firmware.elf
```

Of sluit het bord aan via USB en laat `esp-coredump` de dump in één stap lezen en decoderen:

```bash
~/.platformio/penv/bin/esp-coredump --port /dev/ttyUSB0 info_corefile .pio/build/s_16M_P/firmware.elf
```

Of sla de dump via USB op in een bestand en decodeer dat later:

```bash
# 16MB layout: 0xFF0000, 32MB layout: 0x1FF0000
~/.platformio/penv/bin/esptool.py --port /dev/ttyUSB0 read_flash 0xFF0000 0x10000 coredump.bin
~/.platformio/penv/bin/esp-coredump info_corefile -t raw -c coredump.bin .pio/build/s_16M_P/firmware.elf
```

Gebruik `dbg_corefile` in plaats van `info_corefile` om de dump in GDB te openen. Voor andere partitie-indelingen moet je de offset van de `coredump`-partitie met behulp van `python gen_esp32part.py .pio/build/<env>/partitions.bin` opzoeken.

De paniekhandler geeft ook de backtrace weer via de seriële poort. Bij een crash die moeilijk te reproduceren is, kun je een seriële monitor laten loggen naar een bestand; hierin wordt ook weergegeven wat er vlak voor de crash gebeurde:

```bash
pio device monitor -e s_16M_P -f esp32_exception_decoder -f log2file
```
