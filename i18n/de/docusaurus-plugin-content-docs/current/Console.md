---
id: Console
title: Console Access
description: Access the EMS-ESP console via Telnet, USB Serial or the WebUI for advanced monitoring and command execution
---

# Konsole

Die Konsole zeigt an, was auf dem EMS-Bus, in MQTT und in EMS-ESP selbst geschieht, und ermöglicht es Ihnen, Befehle auszuführen. Sie verhält sich wie eine Unix/Linux-Shell. Es gibt drei Möglichkeiten, sie zu öffnen:

| | Telnet | USB-Seriell | WebUI |
| --- | --- | --- | --- |
| Wo | Port 23 | 115.200 Baud, drücken Sie `CTRL-D`, um die Seite zu öffnen | Seite „**Systemprotokoll**“ |
| Bevor Sie beginnen | Aktivieren Sie **„Telnet-Konsole aktivieren“** im [Application Settings](Configuring) | Schließen Sie ein USB-Kabel an | Aktivieren Sie den **Entwicklermodus** im [Application Settings](Configuring#advanced) |
| Anmelden | Bei einer Verbindung mit einem WebUI-Benutzer | Nicht erforderlich. Verwenden Sie `su` für Administratorrechte | Nur für WebUI-Administratoren |

## Telnet

Verwenden Sie einen Telnet-Client wie [PuTTY](https://www.putty.org/) oder den in Ihrem Betriebssystem integrierten, zum Beispiel unter [Windows](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/telnet).

Von 3.10.0:

- Bei Neuinstallationen ist Telnet standardmäßig deaktiviert. Bei bestehenden Installationen bleibt die Einstellung unverändert.
- Sie melden sich innerhalb von 60 Sekunden mit dem Benutzernamen und dem Passwort eines WebUI-Benutzers an. Administratoren erhalten sofort Administratorrechte.
- Nach zu vielen fehlgeschlagenen Anmeldeversuchen musst du eine gewisse Zeit warten, bevor du es erneut versuchen kannst.

Es können höchstens zwei Personen gleichzeitig verbunden sein, und eine Sitzung wird nach 10 Minuten ohne Eingabe beendet. Telnet ist nicht verschlüsselt, verwenden Sie es daher nur in einem Netzwerk, dem Sie vertrauen. Siehe [Securing](Securing).

## USB-Seriell

Verbinden Sie EMS-ESP über ein USB-Kabel mit einem Computer, öffnen Sie den seriellen Port mit einer Baudrate von 115200 und drücken Sie `CTRL-D`.

Die Befehle, für die keine Administratorrechte erforderlich sind, können Sie sofort verwenden. Für die übrigen geben Sie `su` ein. Ab 3.10.0 werden der Benutzername und das Passwort eines WebUI-Administrators abgefragt. Vor 3.10.0 wurde das `su`-Passwort abgefragt, das standardmäßig `ems-esp-neo` lautete. Dieses Passwort und der Befehl `passwd` existieren nicht mehr.

## WebUI

Über 3.10.0 können Administratoren am unteren Rand der Seite **Systemprotokoll** Konsolenbefehle eingeben. Da Sie hier stets über Administratorrechte verfügen, gibt es kein `su`. Trennen Sie mehrere Befehle durch `;`, zum Beispiel `show ems; show mqtt`. `log` hat hier keine dauerhafte Wirkung: Verwenden Sie stattdessen die Protokollstufe auf der Seite selbst. Telegramme von `watch` erscheinen im Protokoll.

Befehle, die weitere Eingaben erfordern, wie `set admin password` und `set wifi password`, funktionieren hier nicht. Verwenden Sie hierfür Telnet oder die serielle USB-Schnittstelle.

## Administratorrechte \{#admin-rights\}

Die Eingabeaufforderung zeigt an, ob Sie Administratorrechte haben: `#`, wenn ja, `$`, wenn nicht. `help` listet nur die Befehle auf, die Sie verwenden können.

## Befehle

### Für alle

| Befehl | Funktion |
| --- | --- |
| `help` | Listet die verfügbaren Befehle auf |
| `exit` | Schließt die Konsole |
| `log [level]` | Legt die Protokollstufe dieser Konsolensitzung fest oder zeigt sie an, wenn die Stufe weggelassen wird. Siehe [Log Levels](#protokollstufen) |
| `show` oder `show system` | Zeigt die Systeminformationen an |
| `show devices` | Listet die EMS-Geräte auf |
| `show log` | Zeigt die letzten Protokollmeldungen an |
| `show ems` | Zeigt den Status des EMS-Busses an |
| `show values` | Zeigt die Werte aller Geräte und Sensoren an |
| `show mqtt` | Zeigt den Status von MQTT an |
| `show commands` | Listet alles auf, was Sie mit `call` verwenden können |
| `watch [off \| on \| raw \| unknown] [ID]` | Zeigt eingehende Telegramme an. Siehe [Monitoring the EMS traffic](#überwachung-des-ems-datenverkehrs) |
| `su` | Verleiht Ihnen Administratorrechte. Nur über USB-Seriell |

### Für Administratoren

| Befehl | Funktion |
| --- | --- |
| `call [device] [command] [data] [id]` | Führt einen Befehl aus, beispielsweise um einen Wert zu ändern. Siehe [Commands](Commands) |
| `read <device ID> <type ID> [offset] [length]` | Fordert ein Telegramm von einem Gerät an. Die IDs sind hexadezimal, der Offset und die Länge dezimal |
| `show users` | Listet die Benutzer auf und gibt an, ob sie Administratoren sind |
| `scan` | Löscht die Liste der EMS-Geräte und erkennt sie erneut |
| `restart [partition name]` | Startet EMS-ESP neu, von einer anderen Partition aus, wenn Sie deren Namen angeben |
| `wifi reconnect` | Stellt die Verbindung zum Netzwerk wieder her |
| `set admin password` | Ändert das Passwort des Benutzers `admin` oder fügt diesen Benutzer hinzu, falls er noch nicht existiert. Dadurch wird der Benutzer überall abgemeldet `admin` |
| `set hostname <name>` | Ändert den Hostnamen und stellt die Verbindung zum Netzwerk wieder her |
| `set wifi ssid <name>` | Wechselt das WLAN-Netzwerk und stellt die Verbindung erneut her |
| `set wifi password` | Ändert das WLAN-Passwort und stellt die Verbindung erneut her |
| `set board_profile <name>` | Ändert das Board-Profil und **startet EMS-ESP neu**. Ein falsches Profil kann dazu führen, dass der EMS-Bus oder das Ethernet nicht mehr funktionieren |
| `set bus_id <device ID>` | Ändert die EMS-Bus-ID von EMS-ESP: `0A`, `0B`, `0D`, `0E`, `0F` oder `49` in `4D` |
| `set tx_mode <n>` | Ändert den Tx-Modus |

## Protokollstufen

Von der geringsten bis zur höchsten Ausgabe lauten die Stufen `off`, `emerg`, `alert`, `crit`, `err`, `warning`, `notice`, `info`, `debug`, `trace` und `all`.

- `log debug` hilft, wenn ein Befehl oder eine Aktion nicht das tut, was man erwartet.
- `log all` zeigt ebenfalls alle Telegramme an.

Die Stufe gilt nur für diese Sitzung. Telnet startet bei jeder Verbindung bei `info`.

## Schlüssel

Diese funktionieren über Telnet und USB-Seriell. Nicht jedes Terminalprogramm leitet die Funktionstasten weiter.

| Schlüssel | Funktion |
| --- | --- |
| `TAB` | Schließt den Befehl ab |
| Aufwärts- und Abwärtspfeil | Durch die vorherigen Befehle blättern |
| `CTRL-U` oder `CTRL-C` | Löscht die Zeile |
| `CTRL-W` | Löscht das letzte Wort |
| `CTRL-D` | Schließt die Konsole |
| `F1` | `help` |
| `F2` | `show values` |
| `F3`, `F4`, `F5` | `log notice`, `log info`, `log debug` |
| `F6`, `F7`, `F8` | `watch off`, `watch on`, `watch raw` |
| `F9` | `call system info` |
| `F10` | `call system settings` |
| `F11` | Füllt `call system send "0B "` aus, sodass Sie den Rest eines Roh-Telegramms eingeben und versenden können |
| `F12` | `log debug; watch raw` |

## Beispiele

### Aufruf eines Befehls zum Ändern von Werten

`call` erfordert Administratorrechte. Damit wird die Temperatur des Thermostats auf 20 Grad eingestellt:

```sh
ems-esp:# call thermostat seltemp 20
```

Um den Wert abzulesen, lassen Sie die Zahl weg:

```sh
ems-esp:# call thermostat seltemp
```

`call thermostat commands` listet alle Befehle des Thermostats auf.

### Gerätewerte anzeigen

```sh
ems-esp:$ show values
```

### Überwachung des EMS-Datenverkehrs

Verwenden Sie `watch`, um die EMS-Telegramme in Echtzeit anzuzeigen:

| Befehl | Was wird angezeigt? |
| --- | --- |
| `watch on` | Alle Telegramme, entschlüsselt und ohne CRC-Byte |
| `watch on <ID>` oder `watch <ID>` | Nur Telegramme, die dieser ID entsprechen |
| `watch raw` | Die Rohdaten, wie sie über den EMS-Bus gesendet werden, einschließlich des CRC-Bytes |
| `watch raw <ID>` | Die Rohdaten der Telegramme, die dieser ID entsprechen |
| `watch unknown` | Nur Telegramme, die EMS-ESP noch nicht kennt |
| `watch off` | Beendet die Wiedergabe |

Die ID ist eine hexadezimale Geräte-ID, wie beispielsweise `08` für den Heizkessel, oder eine Telegrammtyp-ID.

![Console](/media/screenshot/console3.png)
