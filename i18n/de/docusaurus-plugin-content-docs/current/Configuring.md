---
id: Configuring
title: Configuring EMS-ESP
description: Complete guide to configuring EMS-ESP including first-time setup, WiFi, application settings, and customization options
---

# Konfigurieren

Diese Seite folgt der Reihenfolge der Einstellungsseiten in der WebUI von oben nach unten. Die meisten Einstellungen sind selbsterklärend, daher werden nur die wichtigen beschrieben. Mit „ab 3.10.0“ gekennzeichnete Einträge sind in Version 3.9.x nicht enthalten.

![Settings. Connectivity, system and maintenance.](/media/screenshot/web_settings.png)

## Ersteinrichtung

1. **Verbinden.** Ein neues EMS-ESP richtet einen eigenen WLAN-Zugangspunkt namens `ems-esp` ein. Stellen Sie eine Verbindung mit dem Passwort `ems-esp-neo` her, woraufhin sich ein Anmeldebildschirm öffnet. Mit einer Ethernet-Karte können Sie auch dessen IP-Adresse `http://ems-esp` oder `http://ems-esp.local` aufrufen.
2. **Melden Sie sich** mit dem Benutzernamen `admin` und dem Passwort `admin` an.
3. **Legen Sie Ihre eigenen Passwörter fest.** Bei 3.10.0 müssen Sie das werkseitige Admin-Passwort ändern, bevor Sie fortfahren können. Falls noch kein WLAN-Netzwerk eingerichtet ist, legen Sie außerdem ein neues Passwort für den Zugangspunkt fest. Hier können Sie auch einen Gastbenutzer mit Lesezugriff anlegen.
4. **Stellen Sie unter „Einstellungen > Netzwerk“ eine Verbindung zu Ihrem Netzwerk her**. Dies ist auch über die Konsole unter Serial/USB mit `set wifi ssid` und `set wifi password` möglich.
5. **Aktivieren Sie NTP** unter **Einstellungen > NTP**, damit EMS-ESP die Uhrzeit erkennt. Diese Funktion ist standardmäßig deaktiviert, wird jedoch für Funktionen wie [Energy History](Energy-History) benötigt.

Wenn Warnmeldungen angezeigt werden, dass EMS-ESP keine Verbindung zum EMS-Bus herstellen kann, oder wenn Tx- oder Rx-Fehler auftreten, befolgen Sie die Anweisungen im [troubleshooting](Troubleshooting)-Handbuch.

:::note
Wenn im Protokoll „Rx incomplete telegrams“ gemeldet wird, geraten Sie nicht in Panik. Es kann vorkommen, dass einige Telegramme verloren gehen, was in der Regel auf Störsignale auf der Leitung zurückzuführen ist.
:::

Bei einigen Änderungen unter 3.10.0 werden Sie erneut zur Eingabe Ihres Passworts aufgefordert, beispielsweise beim Aktivieren von Telnet oder CORS oder beim Ändern von Benutzern. Siehe [why](Upgrading.md#why-am-i-asked-for-my-password-again).

## Netzwerk

EMS-ESP stellt eine Verbindung über WLAN her oder über Ethernet, sofern Ihre Platine über einen entsprechenden Anschluss verfügt. Das WLAN muss im 2,4-GHz-Band betrieben werden; eine Verbindung zu einem 5-GHz-Netzwerk ist nicht möglich. Wenn ein Ethernet-Kabel angeschlossen ist, wird das WLAN nicht genutzt.

**WLAN**

- **SSID** und **Passwort** Ihres Netzwerks. Wählen Sie mithilfe der Funktion **Scan** ein Netzwerk aus.
- **BSSID** bindet EMS-ESP an einen bestimmten Zugangspunkt. Lassen Sie das Feld leer, wenn Sie nur die SSID verwenden möchten.
- **Tx Power**. Belassen Sie diese Einstellung auf `Auto`, es sei denn, Sie haben Verbindungsprobleme.
- Die Option **„WLAN-Ruhemodus deaktivieren“** ist standardmäßig aktiviert. Sie ist zuverlässiger, verbraucht jedoch etwas mehr Strom.
- **„Geringere WLAN-Bandbreite verwenden“** kann helfen, wenn das Signal schwach ist.

**Ethernet**

- **10 Mbit im Halbduplex-Modus erzwingen** ist nur bei fehlerhaften Switches oder langen Kabeln vorgesehen.

**Hostname und Zugriff**

- **Hostname**. Der Standardwert lautet `ems-esp`. Weisen Sie jedem EMS-ESP einen eigenen Namen zu, wenn Sie mehr als einen haben.
- **mDNS-Dienst aktivieren** macht EMS-ESP unter dem Namen `<hostname>.local` erreichbar.
- **CORS aktivieren** und **CORS-Ursprung**. Siehe [below](#cors-cross-origin-resource-sharing).
- **Zulässige Hostnamen** (aus 3.10.0). Die IP-Adresse, der Hostname und `<hostname>.local` funktionieren immer. Wenn Sie die WebUI unter einem anderen Namen öffnen, z. B. `ems-esp.fritz.box` oder über einen Reverse-Proxy, fügen Sie diesen Namen hier hinzu. Öffnen Sie dazu die WebUI über ihre IP-Adresse.

**IP-Adresse**

- **Feste IP-Adresse verwenden**. Wenn diese Option deaktiviert ist, weist Ihr Router die Adresse zu (DHCP).

### CORS (Cross-Origin Resource Sharing)

Sie benötigen CORS nur, wenn eine Webseite unter einer anderen Adresse die EMS-ESP-API über einen Browser aufruft, beispielsweise ein von Ihnen selbst erstelltes Dashboard. Die Home Assistant-Integration, Node-RED und Skripte benötigen dies nicht.

Setzen Sie **CORS Origin** auf die genaue Adresse dieser Seite, zum Beispiel `http://homeassistant.local:8123`. Die Verwendung von `*` funktioniert zwar, allerdings kann dann jede Website, die in einem Browser in Ihrem Netzwerk geöffnet ist, die API aufrufen. Weitere Informationen finden Sie unter [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS).

## Zugangspunkt

Der Zugangspunkt ist das EMS-ESP-eigene WLAN-Netzwerk, das für die Ersteinrichtung und als Ausweichlösung dient.

- **Zugangspunkt aktivieren**. `When network connection not found` ist die Standardeinstellung. Bei `Never` gibt es keinen Fallback; stellen Sie daher zunächst sicher, dass Ihre Netzwerkeinstellungen funktionieren.
- **SSID** und **Passwort**. Ersetzen Sie das werkseitige Passwort durch Ihr eigenes.
- **Bevorzugter Kanal**, **Max. Anzahl Clients** und **SSID ausblenden**.
- **Adressen**. Die Standardadresse lautet `192.168.4.1`.

## MQTT

**Makler**

- **Broker-Adresse** und **Port**. Der übliche Port ist 1883 bzw. 8883 für TLS.
- **Benutzername** und **Passwort** sind optional, werden jedoch empfohlen. Der Mosquitto-Broker benötigt diese Angaben standardmäßig; beachten Sie dies bitte bei der Verwendung des Home Assistant-Add-ons.
- Die **Client-ID** dient dem Broker zur Identifizierung des EMS-ESP und ist optional. Verwenden Sie für jedes EMS-ESP eine eigene Client-ID.
- **Base** ist der erste Teil jedes Themas und lautet standardmäßig `ems-esp`. Er muss eindeutig sein, wenn mehrere EMS-ESP denselben Broker verwenden.
- **Keep Alive**. Der Standardwert beträgt 60 Sekunden.
- **TLS aktivieren** verschlüsselt die Verbindung. **Überprüfen Sie den Broker anhand** eines CA-Zertifikats oder des SHA-1-Fingerabdrucks des Broker-Zertifikats, damit EMS-ESP nur eine Verbindung zu Ihrem Broker herstellt. Siehe [Securing your gateway](Securing.md#mqtt).

**Verhalten**

- **Über MQTT empfangene Befehle** (von 3.10.0) legen fest, wie eine an EMS-ESP gesendete Nachricht verarbeitet wird. Befehle, die mit dem Retain-Flag gesendet werden, werden stets ignoriert.
  - `Off, Only Read Values`.
  - `Change values and run commands` ist die Standardeinstellung und für Home Assistant ausreichend.
  - `Everything, Also System Commands` wird benötigt, wenn Sie in `system/...`-Themen veröffentlichen, wie beispielsweise `system/restart`.
- **QoS**. Quality of Service, 0, 1 oder 2. Der Standardwert 0 ist für die meisten Systeme geeignet. Der Wert 1 garantiert, dass eine Nachricht ankommt, was jedoch mit etwas mehr Netzwerkverkehr verbunden ist.
- **„Clean Session“ aktivieren**. Lassen Sie diese Option deaktiviert (Standardeinstellung), wenn Sie ein Hausautomationssystem verwenden.
- **„Always Set Retain Flag“** bewahrt alle Nachrichten auf dem Broker auf. Standardmäßig deaktiviert.
- **Befehlsausgabe in einem `response`-Topic veröffentlichen** veröffentlicht das Ergebnis von Befehlen in einem Topic namens `response`, beispielsweise solche, die über MQTT gesendet werden. Standardmäßig deaktiviert.

**Themen und Inhalte**

- **Topic/payload-Format**. `Nested in a single topic` ist die Standardeinstellung und fasst die Daten eines Geräts in einem Thema zusammen, wobei JSON-Objekte wie `dhw` in `boiler_data` und `hc1` in `thermostat_data` enthalten sind. `As Individual Topics` unterteilt diese in `boiler_data_dhw`, `thermostat_data_hc1` und so weiter. Die Analog- und Temperatursensoren verbleiben jeweils in einem Thema, werden jedoch namentlich aufgeführt.
- **Einzelwerte bei Änderung in eigenen Themen veröffentlichen**: Jeder Wert wird sofort in einem eigenen Thema veröffentlicht. Diese Funktion ist nicht verfügbar, wenn MQTT Discovery aktiviert ist.
- **An Befehlsthemen veröffentlichen (ioBroker)** veröffentlicht die Werte in denselben Themen, die auch für Befehle verwendet werden. Diese Option wird angezeigt, wenn die oben genannte Option aktiviert ist.

**Entdeckung**

- **MQTT-Erkennung aktivieren**: Damit werden die Entitäten automatisch in Home Assistant und teilweise auch in Domoticz erstellt.
- **Erkennungstyp**. Wählen Sie `Home Assistant` oder eine der beiden Optionen für Domoticz. Mit `Domoticz (latest)` können Sie Zahlen, on/off-Werte und Listen ändern. `Domoticz` ist für ältere Versionen von Domoticz vorgesehen: Dort sind die Zahlen schreibgeschützt. Siehe [Domoticz](Domoticz).
- **Präfix für die Discovery-Themen**. Der Standardwert lautet `homeassistant`.
- **Format der Entitäts-ID**. Wenn Sie diese Einstellung ändern, werden alle Entitäten in Home Assistant umbenannt.
  - `Single instance, long name (v3.4)` ist das alte Format.
  - `Single Instance, Short Name` ist die Standardeinstellung und wird empfohlen. Dabei wird der kurze Entitätsname verwendet, den Sie unter **Module > Anpassungen** einsehen können.
  - `Multiple Instances, Short Name` wird benötigt, wenn Sie mehr als eine EMS-ESP haben. Dabei wird der Basisname vor jede Entitäts-ID gesetzt, wodurch diese eindeutig werden.
- **Zahlenformat für die Eingabe** (nur Home Assistant) zeigt Zahlen als Eingabefeld oder Schieberegler an. Schieberegler werden nur für Zahlen mit einem Wertebereich unter 100 verwendet.

**Veröffentlichungsintervalle**

Wie viele Sekunden sollen zwischen den Veröffentlichungen für die einzelnen Gerätetypen liegen? Der Standardwert beträgt 10 Sekunden, für `Default` (alle Elemente ohne eigene Einstellung) und `Heartbeat` sind es 60 Sekunden. Setzen Sie den Wert auf 0, um bei jeder Änderung zu veröffentlichen.

## Anwendung

Verwenden Sie das Feld **Sucheinstellungen** oben auf der Seite, um eine Einstellung schnell zu finden.

### Allgemeines

- **Systemname** ist ein Name, den Sie für dieses EMS-ESP wählen.
- **Sprache (für Geräte-Entitäten)** legt die Sprache der Entitätsnamen in der WebUI und bei der MQTT-Erkennung fest. Die Standardeinstellung ist Englisch. Wenn Sie diese Einstellung während der Nutzung von Home Assistant ändern, müssen Sie möglicherweise die alten EMS-ESP-Einträge (**Einstellungen > Geräte & Dienste > MQTT**) entfernen und EMS-ESP neu starten.
- **Automatisch nach Firmware-Updates suchen** sucht von Zeit zu Zeit nach einer neueren Version. Standardmäßig deaktiviert. Es wird nichts installiert.
- **Temperaturwerte in Fahrenheit umrechnen**. Für unsere Freunde in den USA.

### EMS-Bus \{#ems-bus\}

- Der **EMS-Tx-Modus** legt fest, wie EMS-ESP Telegramme über den EMS-Bus sendet. Wählen Sie den Modus, der für Ihr System am besten geeignet ist, und achten Sie auf Tx-Fehler auf der Statusseite oder mit `show ems` in der Konsole. Eine Änderung wird sofort wirksam.
  - `Off` sendet überhaupt nichts.
  - `EMS` ist für EMS1.0-Systeme vorgesehen, aber auch mit den meisten anderen Busprotokollen kompatibel.
  - `EMS+` ist so konzipiert, dass es auf EMS2.0/EMS+-Systemen besser funktioniert.
  - `HT3` für Heatronics3, das vor allem von Junkers verwendet wird.
  - `Hardware` nutzt die eigene Hardware des ESP, um das Telegramm zu senden. Dies ist die schnellste und effizienteste Methode, funktioniert jedoch nur auf bestimmten Systemen.
  - `Auto` ist die Standardeinstellung. Dabei werden die empfangenen Telegramme überprüft, um zwischen `EMS`, `EMS+` und `HT3` zu wählen.
- **EMS-Bus-ID**. Das Gerät EMS-ESP gibt vor, sich auf dem Bus zu befinden. Behalten Sie die Standardeinstellung `Gateway 2 (0x49)` bei, es sei denn, Sie verwenden mehr als ein EMS-Gateway oder es kommt zu Konflikten mit einem anderen Gerät. Bis zur Version 3.8.1 lautete der Standardwert `Service Key (0x0B)`, der auch von Servicetechnikern verwendet wird. Falls Sie diesen Wert noch verwenden, ändern Sie ihn oder schalten Sie EMS-ESP vor Wartungsarbeiten aus, da die Servicetechniker sonst keine Verbindung zu Ihrer Heizungsanlage herstellen können.
- **Der schreibgeschützte Modus** blockiert alle Schreibvorgänge an Ihrer Heizungsanlage. EMS-ESP sendet weiterhin Leseanfragen, da diese zur Erkennung Ihrer Geräte erforderlich sind. Um überhaupt keine Daten zu senden, stellen Sie den Tx-Modus auf `Off` ein.
- **„EMS-Geräte vor wiederholten und häufigen Schreibvorgängen schützen“** (aus 3.10.0) ist standardmäßig aktiviert. Diese Funktion überspringt wiederholte Schreibvorgänge und gibt eine Warnung aus, wenn mehr als 10 Schreibvorgänge pro Minute auf eine Entität erfolgen. Siehe [Limit how often values are written](Securing.md#limit-how-often-values-are-written).
- **Kessel mit ausgeschalteter Zwangsheizung starten**. Siehe [Force Heating Off](Special-Functions.md#force-heating-off).
- **„Fernsteuerung bei fehlender Raumtemperatur deaktivieren“** ist eine Sicherheitsfunktion für [remote thermostats](Special-Functions.md#remote-thermostats), die von EMS-ESP simuliert wird. Sie beendet die Simulation, wenn innerhalb des **Remote-Timeouts** keine neue Raumtemperatur eintrifft. Bei 3.10.0 wird dieser Wert in Minuten und nicht in Stunden angegeben; stellen Sie ihn daher nach dem Upgrade erneut ein.
- **Dusch-Timer aktivieren** misst, wie lange das Warmwasser läuft, und übermittelt die Dauer in einer MQTT-Nachricht. **Wartezeit** gibt an, wie lange das Wasser laufen muss, bevor es als Dusche gezählt wird; standardmäßig sind dies 180 Sekunden.
- **„Duschalarm aktivieren“** warnt Sie mit kaltem Wasser, wenn das Duschen zu lange dauert. Dazu ist der Dusch-Timer erforderlich. **Auslösezeit** ist der Zeitpunkt, zu dem die Funktion startet (standardmäßig 7 Minuten), und **Dauer des Kaltwasserstrahls** gibt an, wie lange das Wasser kalt ist (standardmäßig 10 Sekunden). Der Boiler wechselt hierfür in den Testmodus, was möglicherweise nicht bei allen Boilern funktioniert – verwenden Sie die Funktion daher mit Vorsicht!

### Board

**Board-Profil**. Ein Profil legt die GPIO-Pins für ein gängiges ESP32-Board oder ein EMS-Gateway fest. Durch eine Änderung wird EMS-ESP neu gestartet. Folgende Profile stehen zur Verfügung:

| `profile name` | `based on board` | `led` | `led type` | `dallas` | `rx` | `tx` | `button` | `phy_type` | `eth_power` | `eth_phy_addr` | `eth_clock_mode` |
| -------------- | --------------------------- | ----- | ---------- | -------- | ---- | ---- | -------- | ---------- | ----------- | -------------- | ---------------------------- |
| S32 | BBQKees Gateway S32 | 2     | LED | 18 | 23   | 5    | 0 | | | | |
| E32 | BBQKees Gateway E32 | 2     | LED | 4 | 5    | 17   | 33 | LAN8720    | 16 | 1 | Eingang an GPIO0 |
| E32V2 | BBQKees Gateway E32 V2 | 2     | LED | 14 | 4    | 5    | 34 | LAN8720    | 15 | 0 | Ausgang von GPIO0 |
| E32V2_2 | BBQKees Gateway E32 V2.2    | 32    | RGB-LED    | 14 | 4    | 5    | 34 | LAN8720    | 15 | 0 | Ausgang von GPIO0 |
| S32S3 | BBQKees Gateway S3 | 2     | LED | 18 | 5    | 17   | 0 | | | | |
| MH-ET | MH-ET Live D1 Mini | 2     | LED | 18 | 23   | 5    | 0 | | | | |
| NODEMCU | NodeMCU 32S | 2     | LED | 18 | 23   | 5    | 0 | | | | |
| LOLIN | Lolin D32 | 2     | LED | 18 | 17   | 16   | 0 | | | | |
| OLIMEX | Olimex ESP32-EVB | 0     | LED | 0 | 36   | 4    | 34 | LAN8720    | -1 | 0 | Eingang an GPIO0 |
| OLIMEXPOE | Olimex ESP32-POE | 0     | LED | 0 | 36   | 4    | 34 | LAN8720    | 12 | 0 | Ausgang von GPIO17, invertiert |
| OLIMEXPOEW     | Olimex ESP32-POE-ISO WROVER | 0     | LED | 0 | 36   | 4    | 34 | LAN8720    | 12 | 0 | Ausgang von GPIO0 |
| C3MINI | Lolin C3 Mini | 7     | RGB-LED    | 1 | 4    | 5    | 9 | | | | |
| S2MINI | Lolin S2 Mini | 15    | LED | 7 | 11   | 12   | 0 | | | | |
| S3MINI | Liligo S3 | 17    | LED | 18 | 8    | 5    | 0 | | | | |

Ein `0` anstelle von `led` oder `dallas` bedeutet, dass die Platine keine solche LED hat. Die erste Version des C3 Mini verfügt über eine normale LED.

Um die Pins selbst einzustellen, aktivieren Sie unter [Advanced](#advanced) den **Entwicklermodus** und wählen Sie `Custom`. Daraufhin werden folgende Einstellungen angezeigt:

- **Rx GPIO** und **Tx GPIO**. Schließen Sie diese an die RX- und TX-Pins der EMS-Schnittstellenplatine an. Dabei können fast alle freien Pins verwendet werden.
- **GPIO-Taste**. Die Taste ist als Pull-up-Schaltung ausgelegt und hat folgende Funktion:
  - Durch einen Doppelklick werden die WLAN-Einstellungen gelöscht, sodass EMS-ESP auf seinen eigenen Zugangspunkt zurückgreift.
  - Wenn Sie die Taste 3 Sekunden lang gedrückt halten und dann loslassen, wird EMS-ESP neu gestartet.
  - Wenn Sie die Taste 9,5 Sekunden lang gedrückt halten, wird das Gerät auf die Werkseinstellungen zurückgesetzt. Die LED blinkt 5 Sekunden lang gelb, anschließend werden alle Einstellungen gelöscht und EMS-ESP startet neu.
  - Ein Neustart und das Zurücksetzen auf die Werkseinstellungen haben keine Wirkung, wenn die Option **„Werkseinstellungen deaktivieren“** aktiviert ist.
- **Temperatur-GPIO**. Der Pin für externe Temperatursensoren. Die Dallas-Chips DS1822, DS18S20, DS18B20 und DS1825 werden unterstützt, einschließlich ihrer Parasitenversionen. An eine Leitung können bis zu 20 Sensoren angeschlossen werden. Der Wert 0 deaktiviert die Funktion.
- **LED-GPIO** und **LED-Typ** (eine normale LED oder eine RGB-LED). Der Wert 0 schaltet sie aus.
- **Eth PHY Type** bezeichnet den Ethernet-Chip: `LAN8720`, `TLK110` oder `RTL8201`. Wenn Sie einen davon auswählen, können Sie außerdem dessen Stromversorgungs-Pin (-1 schaltet ihn aus), die I²C-Adresse und die Taktrate einstellen.

:::note
Auf ESP32-Entwicklungsboards gibt es oft auch Pins mit der Bezeichnung „RX“ und „TX“. Diese sind jedoch in der Regel mit dem USB-Chip verbunden und können nicht für die EMS-Schnittstellenschaltung verwendet werden.
:::

### Sensoren

- Mit **„Analoge Sensoren aktivieren“** können Sie freie GPIOs als digitale Ein- oder Ausgänge, Impulszähler, Spannungsmessung (ADC) und vieles mehr nutzen. Siehe [Analog and Temperature Sensors](Sensors).
- **1-Wire-Parasitstrom aktivieren**. Aktivieren Sie diese Option, wenn Ihre Dallas-Temperatursensoren Parasitstrom nutzen.

### Formatierungsoptionen

- **Boolean Format Web** zeigt, wie on/off-Werte in der WebUI dargestellt werden.
- **Boolesches Format API/MQTT** – so werden sie in MQTT-Nutzdaten und in der API geschrieben.
- **Enum-Format API/MQTT** gibt an, wie Werte aus einer Liste dargestellt werden: als Text (`Value`) oder als ihre Position in der Liste (`Index`). Bei `Index` zeigt Home Assistant beispielsweise `0, 1, 2` anstelle von `off, hot, cold` an.

### Dienstleistungen

- **„Telnet-Konsole aktivieren“** öffnet den [Console](Console) auf Port 23. Telnet ist nicht verschlüsselt; lassen Sie die Option daher deaktiviert, wenn Sie Telnet nicht nutzen. Bei Neuinstallationen von 3.10.0 ist diese Option standardmäßig deaktiviert. Bei bestehenden Installationen bleibt die Einstellung unverändert.
- **Modbus aktivieren** startet den Modbus-TCP-Server. Hierfür ist eine Platine mit PSRAM erforderlich; die Option ist standardmäßig deaktiviert. Siehe [Modbus Settings](Modbus-Settings).
- **Syslog aktivieren** sendet das Protokoll an einen anderen Computer:
  - **Host** ist die Adresse des Syslog-Servers.
  - **Port**. Der Standardwert ist 514, wobei UDP (nicht TCP) verwendet wird.
  - **Log-Level** ist die detaillierteste Stufe, die gesendet wird. Die Standardeinstellung ist `ERR`. `ALL` sendet sehr viele Daten, daher sollte diese Einstellung mit Bedacht verwendet werden.
  - **Mark Interval** sendet alle paar Sekunden eine `mark`-Nachricht, um zu zeigen, dass die Verbindung noch besteht. Mit dem Wert 0 wird diese Funktion deaktiviert.

  EMS-ESP verwendet das [RFC5424](https://datatracker.ietf.org/doc/html/rfc5424)-Protokoll, daher muss Ihr Server dieses Protokoll unterstützen und nicht nur RFC3164 (BSD Syslog).
- Mit **E-Mail-Benachrichtigungen aktivieren** kann EMS-ESP E-Mails versenden, beispielsweise für [Alerts](Alerts). Dazu ist eine Platine mit PSRAM erforderlich. Geben Sie die Daten Ihres E-Mail-Servers ein und überprüfen Sie diese mit **Test-E-Mail senden**.

### Fortgeschritten \{#advanced\}

- **EMS-Telegramme im Hexadezimalformat protokollieren**: Die Telegramme werden im Protokoll als reine Hexadezimalwerte geschrieben.
- **LED ausblenden** schaltet die LED aus, wenn alles ordnungsgemäß funktioniert. Sie leuchtet weiterhin beim Hochfahren oder bei einem Problem.
- **CPU-Takt herunterregeln** senkt die Prozessorgeschwindigkeit auf 160 MHz (80 MHz beim ESP32-C3). Dies spart Strom und verringert die Wärmeentwicklung, verlangsamt jedoch EMS-ESP. Ein Neustart ist erforderlich.
- Im **Entwicklermodus** können Sie ein `Custom`-Board-Profil auswählen, und Administratoren können auf der Seite „Systemprotokoll“ Konsolenbefehle ausführen.
- **„Werksrücksetzung deaktivieren“** verhindert eine Werksrücksetzung, unabhängig davon, ob diese über die Taste, die Web-Benutzeroberfläche oder einen Befehl erfolgt. Außerdem führt die Taste nun keinen Neustart von EMS-ESP mehr aus.

## NTP

- **Zeitzone**. Die Standardeinstellung lautet „Europe/Amsterdam“. Wählen Sie eine beliebige der [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)-Zeitzonen aus.
- **NTP aktivieren** ruft die Uhrzeit aus dem Internet ab. Diese Option ist standardmäßig deaktiviert. Wenn sie nicht aktiviert ist, stellen Sie die Uhr manuell über **Zeit einstellen** ein.
- **NTP-Server**. Die Standardeinstellung lautet `time.google.com`. Sie können einen lokalen Server oder einen anderen Server verwenden, beispielsweise `pool.ntp.org`.
- **Thermostat-Uhr einstellen**: Stellt Datum und Uhrzeit an Ihrem EMS-Thermostat ein, entweder in der Zeitzone von EMS-ESP oder in einer eigenen Zeitzone. Bei Neuinstallationen von 3.10.0 ist diese Funktion standardmäßig deaktiviert.

## Sicherheit

Unter **Einstellungen > Sicherheit > Benutzer** wird aufgelistet, wer die Web-Benutzeroberfläche und die Telnet-Konsole nutzen darf. Administratoren können alle Einstellungen ändern. Gäste können Werte einsehen und die Befehle ausführen, die für Gäste zulässig sind. Bei einer Neuinstallation ist nur der Benutzer `admin` vorhanden.

**Einstellungen > Sicherheit > API-Schlüssel** (aus 3.10.0) dient für Integrationen wie Prometheus, Node-RED oder Skripte, die `/api` aufrufen. Ein „Lese“-Schlüssel kann Werte auslesen, ein „Lese- und Schreib“-Schlüssel kann zudem Werte und Einstellungen ändern. Der Schlüssel wird nur einmal angezeigt, kopieren Sie ihn daher sofort. Siehe [Securing your gateway](Securing.md#passwords-and-accounts).

## Module

Unter **Einstellungen > Module** können externe Zusatzmodule aktiviert oder deaktiviert werden. Bei den meisten Installationen sind keine vorhanden.

## Download/Upload

- **System-Backup** speichert alle EMS-ESP-Einstellungen in einer Datei. Passwörter und Schlüssel werden standardmäßig aus 3.10.0 ausgeschlossen. Aktivieren Sie das Kontrollkästchen „Passwörter und Schlüssel einbeziehen“, wenn Sie auf ein neues Gerät umsteigen möchten, und bewahren Sie diese Datei sicher auf. Das Wiederherstellen einer Sicherung führt zu einem Neustart von EMS-ESP.
- **Heizungseinstellungen** (aus 3.10.0) speichert die aktuellen Einstellungen Ihres Heizkessels, Thermostats und anderer EMS-Geräte, damit Sie diese später wiederherstellen können.
- **Fehlercode-Pakete** (aus 3.10.0) enthalten Erläuterungen zu den Fehlercodes eines Herstellers. Dazu ist eine Platine mit mindestens 16 MB Flash-Speicher erforderlich.
- **Datenexport** dient zu Supportzwecken. Diese Dateien können nicht erneut hochgeladen werden.

## EMS-ESP-Firmware

Zeigt Ihre Version an und installiert Updates. Siehe [Upgrading the firmware](Upgrading).

## Entitäten anpassen \{#customizing-entities\}

Unter **Module > Anpassungen** werden alle Entitäten eines Geräts aufgelistet, auch solche ohne Wert. Eine Entität ohne Wert wird zwar von EMS-ESP unterstützt, jedoch nicht von Ihrem Heizkessel oder Thermostat, sodass sie weder auf dem Dashboard noch in Home Assistant angezeigt wird. Ab 3.10.0 können nur Administratoren Anpassungen vornehmen.

Für jede Entität haben Sie folgende Möglichkeiten:

- Als Favorit markieren
- als schreibgeschützt kennzeichnen
- es aus MQTT und der API ausschließen
- es auf der Seite „Geräte“ ausblenden
- es aus dem Speicher entfernen, wodurch Speicherplatz gespart wird, wenn man es nicht benötigt
- den Namen ändern sowie – bei Zahlen – auch den Mindest- und Höchstwert. Ab 3.10.0 weigert sich EMS-ESP, einen Wert außerhalb dieses Bereichs zu schreiben.

Sie können auch das Gerät selbst umbenennen.

## Weitere Seiten im Menü „Module“

- <span id="adding-analog-and-temperature-sensors">[Analog and Temperature Sensors](Sensors)</span>
- <span id="scheduling-actions">[Scheduler](Scheduler)</span>
- <span id="adding-custom-entities">[Custom Entities](Custom-Entities)</span>
- [Profiles](Profiles), [Alerts](Alerts) und [Spot Price](Spot-Price) (aus 3.10.0)
