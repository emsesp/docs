---
id: Crashes
title: What to do when EMS-ESP crashes
description: How to report an EMS-ESP crash, download the crash dump and decode it yourself
---

# Was tun, wenn EMS-ESP abstürzt?

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

Aus 3.10.0: Wenn EMS-ESP abstürzt (Panik, `abort()`, Stapelüberlauf oder Watchdog), speichert der ESP32 vor dem Neustart einen Absturz-Dump in seinem Flash-Speicher. Der Dump bleibt nach dem Neustart erhalten und wird so lange aufbewahrt, bis er durch den nächsten Absturz ersetzt wird oder bis Sie ihn löschen.

Nur Boards mit 16 MB oder 32 MB Flash-Speicher bieten Platz für einen Crash-Dump, die 4-MB-Boards hingegen nicht. Bei einer Spannungsabsenkung, einem Stromausfall oder einem normalen Neustart wird kein Dump geschrieben.

## Einen Absturz melden \{#reporting-a-crash\}

Nach dem Neustart schreibt EMS-ESP `Crash dump found: ...` in das Systemprotokoll, und `/api/system/info` zeigt im Abschnitt `system` dieselbe Zusammenfassung wie `coredump`. Zum Beispiel:

```text
task=async_tcp pc=0x400d1234 cause=28 vaddr=0x00000000 bt=0x400d1234 0x400d5678 0x400e9abc sha=1a2b3c4d5 reason=LoadProhibited
```

Kopieren Sie diese Zeile in ein [GitHub issue](https://github.com/emsesp/EMS-ESP32/issues), zusammen mit der EMS-ESP-Version und Ihrer Platine sowie einer Beschreibung dessen, was unmittelbar vor dem Absturz passiert ist. Die Entwickler können anhand der Adressen die Stelle im Code ermitteln, an der der Absturz aufgetreten ist.

Wenn möglich, fügen Sie dem Ticket bitte auch den vollständigen Absturz-Dump bei. Laden Sie ihn als Administrator herunter:

- in EMS-ESP: **Einstellungen > Download/Upload**, Schaltfläche **Crash-Dump**. Diese wird nur angezeigt, wenn ein Dump vorliegt. Skripte können `GET /rest/coredump` verwenden.
- in der EMS-ESP-Wiederherstellung: im Abschnitt **Crash Dump** auf dem Dashboard, nachdem Sie sich angemeldet haben. Dort wird auch die Zusammenfassungszeile angezeigt. Dies ist hilfreich, wenn EMS-ESP so häufig abgestürzt ist, dass das Board stattdessen die Wiederherstellung gestartet hat.

Beide speichern eine `coredump.bin`-Datei.

Löschen Sie anschließend den Speicherauszug, damit der nächste Absturz eindeutig als neuer Absturz erkannt wird: Führen Sie `call system coredump` in der Konsole aus oder senden Sie `POST /api/system/coredump` als Administrator.

| Feld    | Bedeutung |
| -------- | -------------------------------------------------------------------------------- |
| `task`   | die Aufgabe, bei der es zu einem Absturz kam |
| `pc`     | die Adresse in der Firmware, an der es abgestürzt ist |
| `cause`  | die Ursache der Ausnahme auf dem ESP32, z. B. 28 = LoadProhibited, 29 = StoreProhibited |
| `vaddr`  | die Speicheradresse, auf die zugegriffen wurde; ein Wert nahe 0 bedeutet in der Regel einen Nullzeiger |
| `bt`     | der Backtrace, wobei die zum Absturz führende Funktion an erster Stelle steht und danach die Funktionen, die sie aufgerufen haben |
| `sha`    | der Anfang des SHA256-Hashwerts der Firmware, bei der es zum Absturz kam |
| `reason` | der Grund für die Panik, z. B. die `abort()`- oder Watchdog-Meldung |

Bei C3 und C6 gibt es keinen Backtrace, sondern nur `ra` (Rückkehradresse), `mcause` und `mtval`.

## Einen Absturz-Dump selbst entschlüsseln

Für die Dekodierung wird die Datei `firmware.elf` genau des Builds benötigt, bei dem der Absturz aufgetreten ist. Wenn Sie EMS-ESP selbst kompilieren, wird von jedem Build eine gzip-komprimierte Kopie unter dem Namen `build/elf/<variant>-<sha>.elf.gz` gespeichert, wobei `<sha>` mit dem Eintrag `sha` in der Absturzübersicht übereinstimmt. Entpacken Sie diese mit `gunzip -k`. Diese Dateien sind jeweils etwa 20 MB groß, löschen Sie daher ab und zu alte Dateien.

Wandeln Sie die Adressen aus der Übersicht in Funktions-, Datei- und Zeilenadressen um:

```bash
# ESP32, use xtensa-esp32s3-elf-addr2line for the S3 and xtensa-esp32s2-elf-addr2line for the S2
~/.platformio/packages/toolchain-xtensa-esp-elf/bin/xtensa-esp32-elf-addr2line -pfiaC \
  -e .pio/build/s_16M_P/firmware.elf 0x400d1234 0x400d5678 0x400e9abc

# C3/C6, pass the pc and ra
~/.platformio/packages/toolchain-riscv32-esp/bin/riscv32-esp-elf-addr2line -pfiaC \
  -e .pio/build/c3_mini_4M/firmware.elf 0x42001234 0x42005678
```

Dekodiere für die Stacks und Register jeder Aufgabe das heruntergeladene `coredump.bin` mit dem `firmware.elf`:

```bash
~/.platformio/penv/bin/esp-coredump info_corefile -t raw -c coredump.bin .pio/build/s_16M_P/firmware.elf
```

Oder schließen Sie das Board über USB an und lassen Sie `esp-coredump` den Dump in einem Schritt lesen und dekodieren:

```bash
~/.platformio/penv/bin/esp-coredump --port /dev/ttyUSB0 info_corefile .pio/build/s_16M_P/firmware.elf
```

Oder speichern Sie den Dump über USB in einer Datei und dekodieren Sie diese später:

```bash
# 16MB layout: 0xFF0000, 32MB layout: 0x1FF0000
~/.platformio/penv/bin/esptool.py --port /dev/ttyUSB0 read_flash 0xFF0000 0x10000 coredump.bin
~/.platformio/penv/bin/esp-coredump info_corefile -t raw -c coredump.bin .pio/build/s_16M_P/firmware.elf
```

Verwenden Sie `dbg_corefile` anstelle von `info_corefile`, um den Speicherauszug in GDB zu öffnen. Bei anderen Partitionslayouts ermitteln Sie den Offset der `coredump`-Partition mithilfe von `python gen_esp32part.py .pio/build/<env>/partitions.bin`.

Der Panik-Handler gibt außerdem den Backtrace über den seriellen Port aus. Bei einem schwer reproduzierbaren Absturz sollten Sie einen seriellen Monitor verwenden, der die Protokolle in eine Datei schreibt; so können Sie auch nachvollziehen, was unmittelbar vor dem Absturz passiert ist:

```bash
pio device monitor -e s_16M_P -f esp32_exception_decoder -f log2file
```
