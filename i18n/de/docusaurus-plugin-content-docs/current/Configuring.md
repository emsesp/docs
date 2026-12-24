---
id: Configuring
title: Configuring EMS-ESP
description: Complete guide to configuring EMS-ESP including first-time setup, WiFi, application settings, and customization options
---

# Konfigurieren

## Ersteinrichtung

Die standardmäßige „Werkskonfiguration“ startet einen WLAN-Zugangspunkt namens `ems-esp`. Stellen Sie eine Verbindung zu diesem Zugangspunkt mit dem WPA-Passwort `ems-esp-neo` her. Wenn ein Anmeldebildschirm (Captive Portal) angezeigt wird, melden Sie sich mit dem Benutzernamen `admin` und dem Passwort `admin` an. Diese Angaben können später geändert werden. Wenn Sie über eine Ethernet-Karte verfügen, können Sie eine Verbindung direkt über deren IP-Adresse oder über `http://ems-esp` bzw. `http://ems-esp.local` herstellen.

Nun können Sie die Einstellungen weiter konfigurieren. Falls Sie noch nicht mit Ihrem WLAN-Netzwerk verbunden sind, stellen Sie zunächst über die Seite „Einstellungen -> Netzwerk“ eine Verbindung her. Sie können dies auch über die Konsole tun, wenn Sie mit einem Serial/USB-Port verbunden sind und die Befehle `set wifi ssid` und `set wifi password` verwenden.

Wenn Warnmeldungen angezeigt werden, dass keine Verbindung zum EMS-Bus hergestellt werden konnte, oder wenn Tx- oder Rx-Fehler auftreten, befolgen Sie bitte die Anleitung unter [troubleshooting](Troubleshooting).

:::note
Wenn im Protokoll „Rx incomplete telegrams“ gemeldet wird, geraten Sie nicht in Panik. Es kann vorkommen, dass einige Telegramme verloren gehen, was in der Regel auf Störsignale auf der Leitung zurückzuführen ist.
:::

Im folgenden Abschnitt werden einige der wichtigsten Einstellungen beschrieben, die über die Web-Benutzeroberfläche im Bereich „Einstellungen“ angepasst werden können. Die meisten sind selbsterklärend, daher werden hier nur die wichtigsten beschrieben.

## Anwendungseinstellungen

### Dienstleistungen

- **Telnet-Konsole aktivieren**. Diese Option ist standardmäßig aktiviert und ermöglicht es Benutzern, eine Verbindung zum ungesicherten Telnet-Server auf Port 23 herzustellen.
- **Modbus aktivieren**. Diese Option ist standardmäßig deaktiviert und ermöglicht es Benutzern, eine Verbindung zum Modbus-TCP-Server herzustellen (Standardport 502). Aufgrund von Speicherbeschränkungen ist diese Funktion nur auf Platinen mit zusätzlichem PSRAM verfügbar.
- **Syslog aktivieren**:
  - **IP** ist die IP-Adresse eines Syslog-Servers zur Erfassung von Remote-Protokollen. Lassen Sie das Feld leer, wenn Sie Syslog nicht verwenden. Hinweis: EMS-ESP verwendet das Standardprotokoll [RFC5424](https://datatracker.ietf.org/doc/html/rfc5424). Stellen Sie daher sicher, dass Ihr Syslog-Server für die Verarbeitung dieser Nachrichten konfiguriert ist und nicht beispielsweise für RFC3164 (BSD Syslog).
  - **Port**, falls eine andere Portnummer verwendet wird. Der Standardwert ist 514. Es wird UDP (nicht TCP) verwendet.
  - **Protokollstufe** legt die maximale Protokollstufe für gemeldete Meldungen fest. Die höchste Stufe ist „DEBUG“, bei der eine große Menge an Protokolldaten gesendet wird; verwenden Sie diese daher mit Bedacht.
  - **Mark Interval** sendet eine spezielle `mark`-Meldung an das SysLog. Dies ist nützlich, um Ereignisse zeitlich zu erfassen.

### Sensoren

- **Analoge Sensoren aktivieren**. Dadurch kann jeder GPIO-Pin Signale erfassen, egal ob es sich um einen digitalen I/O, einen Impulszähler oder einen ADC zur Messung von mV handelt. Es stehen außerdem noch viele weitere Optionen zur Verfügung. Beachten Sie, dass `Factor` ein Teiler ist.
- **1-Wire-Parasitstrom aktivieren**. Wählen Sie diese Option, wenn Sie (Dallas-)Temperatursensoren mit Parasitstrom verwenden.

### Formatierungsoptionen

- **Sprache**. Hiermit wird die Sprache festgelegt, die für die Namen der EMS-Geräteentitäten verwendet wird, wie sie in der WebUI unter „Geräte“ und im Dashboard angezeigt werden, sowie für die MQTT-Erkennung. Die Standardeinstellung ist Englisch. Wenn Sie Home Assistant verwenden und die Sprache wechseln, müssen Sie möglicherweise die bisherigen EMS-ESP-MQTT-Einträge (unter „Einstellungen“ -> „Geräte & Dienste“ -> „MQTT“ in HA) entfernen und EMS-ESP zur Sicherheit neu starten.
- **Dashboard zum booleschen Format**. So werden boolesche Werte in der WebUI und in den MQTT-Nutzdaten dargestellt.
- **Boolesches Format API/MQTT**. So werden boolesche Werte in den MQTT-Nutzdaten und in der JSON-Ausgabe der API dargestellt.
- **Enum-Format API/MQTT**. So werden Listenwerte in den MQTT-Nutzdaten und im API-JSON dargestellt – entweder anhand ihres Werts oder anhand ihrer Indexposition innerhalb der Liste. Bei Verwendung von Home Assistant werden die Werte jedoch nicht angezeigt, sondern für einige Entitäten Ganzzahlen, z. B. wird anstelle von `off, hot, cold` `0, 1, 2` angezeigt.
- **Temperaturwerte in Fahrenheit umrechnen**. Für unsere Freunde in den USA.
- **EMS-Telegramme im Hexadezimalformat protokollieren** schreibt die Telegramme überall im Rohformat als Hexadezimalwerte.

### Hardware-Einstellungen

- **Board-Profil**. Board-Profile sind vorkonfigurierte GPIO-Einstellungen für eine Reihe gängiger ESP32-Entwicklungsboards und EMS-Gateway-Schaltungen. Folgende Profile stehen zur Verfügung:

| `profile name` | `based on board` | `led` | `dallas` | `rx` | `tx` | `button` | `phy_type` | `eth_power` | `eth_phy_addr` | `eth_clock_mode` |
| -------------- | ---------------------- | ----- | -------- | ---- | ---- | -------- | ---------- | ----------- | -------------- | ---------------------------- |
| S32 | BBQKees Gateway S32    | 2     | 18 | 23   | 5    | 0 | | | | |
| E32 | BBQKees Gateway E32    | 2     | 4 | 5    | 17   | 33 | LAN8720    | 16 | 1 | Eingang an GPIO0 |
| E32V2 | BBQKees Gateway E32 V2 | 2     | 14 | 4    | 5    | 34 | LAN8720    | 15 | 0 | Ausgang von GPIO0 |
| S32S3 | BBQKees Gateway S3     | 2     | 18 | 5    | 17   | 0 | | | | |
| MH-ET | MH-ET Live D1 Mini     | 2     | 18 | 23   | 5    | 0 | | | | |
| NODEMCU | NodeMCU 32S | 2     | 18 | 23   | 5    | 0 | | | | |
| LOLIN | Lolin D32 | 2     | 18 | 17   | 16   | 0 | | | | |
| OLIMEX | Olimex ESP32-EVB | 0     | 0 | 36   | 4    | 34 | LAN8720    | -1 | 0 | Eingang an GPIO0 |
| OLIMEXPOE | Olimex ESP32-POE | 0     | 0 | 36   | 4    | 34 | LAN8720    | 12 | 0 | Ausgang von GPIO17, invertiert |
| C3MINI | Lolin C3 Mini | 7     | 1 | 4    | 5    | 9 | | | | |
| S2MINI | Lolin S2 Mini | 15    | 7 | 11   | 12   | 0 | | | | |
| S3MINI | Liligo S3 | 17    | 18 | 8    | 5    | 0 | | | | |

Um ein benutzerdefiniertes Board zu konfigurieren, aktivieren Sie zunächst `Developer mode`. Wenn Sie `Custom` auswählen, werden die folgenden zusätzlichen Einstellungen angezeigt, mit denen Sie die GPIOs manuell an Ihr eigenes Board anpassen können. Sie können auch jederzeit `Custom` auswählen, um die aktuellen Einstellungen des Board-Profils anzuzeigen, ohne diese zu speichern.

_Benutzerdefinierte Board-Einstellungen:_

- **Rx GPIO**. Dies ist der GPIO-Pin, dem das Rx-Signal zugewiesen ist. Standardmäßig ist dies GPIO 23, es kann jedoch fast jeder freie Pin sein. Verbinden Sie diesen GPIO-Pin mit dem RX-Anschluss auf der EMS-Schnittstellenplatine.
- **Tx GPIO**. Dies ist der GPIO-Pin, dem das Tx-Signal zugewiesen ist. Standardmäßig ist dies GPIO 5, es kann jedoch fast jeder freie Pin sein. Verbinden Sie diesen GPIO-Pin mit dem TX-Anschluss auf der EMS-Schnittstellenplatine.
- **Taste GPIO**. Dies ist der GPIO-Pin, dem die Taste zugewiesen ist. Es handelt sich um einen Pull-up-Pin. Die Taste wird für verschiedene Funktionen verwendet. Ein einfacher Klick hat keine Auswirkung. Ein Doppelklick löscht die WLAN-Einstellungen, sodass EMS-ESP auf seinen Access Point zurückfällt. Ein 3-sekündiges Gedrückthalten und anschließendes Loslassen führt zu einem Neustart von EMS-ESP. Ein 9,5-sekündiges Gedrückthalten führt zu einem Werksreset: Die LED blinkt 5 Sekunden lang gelb, dann werden alle Einstellungen gelöscht und EMS-ESP startet neu. Der Neustart und der Werksreset haben keine Wirkung, wenn der Werksreset in den Einstellungen deaktiviert ist.
- **Temperatur-GPIO**. An diesem Pin werden externe Temperatursensoren angeschlossen. Die Dallas-Chips DS1822, DS18S20, DS18B20 und DS1825 werden einschließlich ihrer Parasit-Varianten unterstützt und können zudem in einer Daisy-Chain-Konfiguration an einer einzigen Leitung mit bis zu 100 Sensoren angeschlossen werden.
- **LED GPIO**. Dies ist der Pin für die LED; standardmäßig ist die integrierte LED auf dem ESP-Entwicklungsboard ausgewählt.
- **Eth-PHY-Typ**. Dies ist der Typ des verwendeten Ethernet-Chips.

:::note
Auf ESP32-Entwicklungsboards gibt es oft auch Pins mit der Bezeichnung „RX“ und „TX“. Diese sind jedoch in der Regel mit dem USB-Chip verbunden und können nicht für die EMS-Schnittstellenschaltung verwendet werden.
:::

- **EMS-Tx-Modus**. Der Tx-Modus ist der Modus, in dem EMS-ESP Telegramme über den EMS-Bus sendet. Wählen Sie den Modus, der für Ihr System am besten geeignet ist, und achten Sie auf Tx-Fehler im Web-Dashboard und `show ems` in der Konsole. Die Änderung des Werts wird sofort wirksam.
  - `EMS` ist die Standardeinstellung für EMS1.0-Systeme, ist aber auch mit den meisten anderen Busprotokollen kompatibel.
  - `EMS+` ist so konzipiert, dass es auf EMS2.0/EMS+-Systemen besser funktioniert.
  - `HT3` für Heatronics3, das vor allem von Junkers verwendet wird.
  - `Hardware` nutzt die interne Hardware des ESP, um das Telegramm zu versenden. Telegramme werden sofort versendet. Dies ist die schnellste und effizienteste Methode, funktioniert jedoch nur auf bestimmten Systemen.
  - `Auto` überprüft die empfangenen Bus-Telegramme, um den optimalen Zeitpunkt für `EMS`, `EMS+` oder `HT3` zu ermitteln.
- **EMS-Bus-ID**. Das EMS-ESP kann mehrere Geräte simulieren. Behalten Sie die Standardeinstellung `Gateway 2 (0x49)` bei, es sei denn, Sie verwenden mehr als eine EMS-gateways/interface-Karte oder es treten Konflikte mit anderen EMS-Geräten auf. Beachten Sie unbedingt, dass der Service-Schlüssel (0x0B), der bis zur EMS-ESP-Version 3.8.1 als Standard verwendet wird, auch von zertifizierten service/maintenance-Technikern bei der Wartung Ihrer Heizungsanlagen verwendet wird und zu Konflikten führen könnte. Stellen Sie sicher, dass Sie das EMS-ESP vor jeglichen Wartungsarbeiten ausschalten oder die EMS-Bus-ID ändern, bevor die Techniker eintreffen; andernfalls können diese keine Verbindung herstellen und Ihr Heizungssystem nicht warten.
- **Schalten Sie den schreibgeschützten Modus ein**. Dadurch werden alle ausgehenden Tx-Schreibbefehle an den EMS-Bus deaktiviert, wodurch der EMS-ESP im Wesentlichen in den Abhörmodus versetzt wird. Tx wird jedoch benötigt, um EMS-Geräte zu erkennen (da dabei ein Versionsbefehl gesendet wird). Wenn Sie den EMS-ESP explizit in einen Lese-only/sniffer-Modus versetzen möchten, verwenden Sie `set tx_mode 0` über die Konsole.
- **LED ausblenden**. Schaltet die LED im normalen Betriebsmodus aus. Die LED leuchtet weiterhin beim Hochfahren oder bei Verbindungsproblemen.
- **CPU-Taktfrequenz herabsetzen**. Senkt die Taktfrequenz des ESP auf 160 MHz, wodurch Strom und Wärme eingespart werden und die Lebensdauer des Chips verlängert wird – allerdings auf Kosten der Leistung und der Reaktionszeit. Ein Neustart von EMS-ESP ist erforderlich.

### Sonderfunktionen

- Im **Entwicklermodus** werden erweiterte Funktionen in der Web-Benutzeroberfläche aktiviert, wie beispielsweise der Befehl „Read“ aus dem Systemprotokoll und die Konfiguration einer benutzerdefinierten Platine.
- **Den Heizkessel bei ausgeschalteter Zwangsheizung starten**.
- **Fernbedienung bei fehlender Raumtemperatur deaktivieren**. Dies ist eine Sicherheitsfunktion, die verhindert, dass der Heizkessel anspringt, wenn der simulierte Raumtemperatursensor fehlt oder nicht funktioniert.
- **Dusch-Timer aktivieren**. Aktivieren Sie diese Option, um die Laufzeit des Warmwassers zu messen; daraufhin wird eine MQTT-Nachricht mit der Dauer gesendet. Der Timer startet erst nach einer Mindestlaufzeit von 2 Minuten.
- **Duschwarnung aktivieren**. Diese Funktion ist noch im Versuchsstadium und funktioniert möglicherweise nicht bei allen Warmwasserbereitern. Nach 7 Minuten (einstellbar) laufendem Warmwasser wird eine Warnung ausgegeben, indem 10 Sekunden lang (ebenfalls einstellbar) kaltes Wasser abgegeben wird. Der Warmwasserbereiter wechselt für diesen Vorgang in den Testmodus – bitte mit Vorsicht verwenden!

## Netzwerkeinrichtung

Auf der Seite „Netzwerk“ können Sie EMS-ESP mit Ihrem Heimnetzwerk verbinden. Sie können zwischen WLAN und Ethernet wählen, sofern die Hardwarekarte dies unterstützt. Bitte beachten Sie, dass das WLAN 2.4GHz/WPA2 sein muss. Eine Verbindung zu einem 5-GHz-WLAN-Zugangspunkt ist nicht möglich.

### CORS (Cross-Origin Resource Sharing)

Wenn CORS aktiviert ist, werden jeder Webanfrage neue HTTP-Header hinzugefügt, damit die Web-API `fetch`- und `XMLHttpRequest`-Anfragen domänenübergreifend stellen kann. Dadurch wird die Pre-Flight-Prüfung deaktiviert, die standardmäßig der Same-Origin-Policy folgt. Weitere Informationen finden Sie unter [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS). Es gibt außerdem ein Browser-Add-on namens „CORS unblock“, das auf dieselbe Weise funktioniert.

Aktivieren Sie diese Funktion, wenn Sie in VPNs arbeiten oder wenn andere Server (wie Grafana) auf anderen Domänen laufen, die Aufrufe an die EMS-ESP-API senden.

## MQTT-Einrichtung

- **Broker-Adresse**. Verwenden Sie die IP-Adresse, nicht einen FQDN.
- **Port**. Die Standardwerte sind 1883 und 8883 für SSL.
- **TLS aktivieren** verschlüsselt die Verbindung zum Broker. **Überprüfen Sie den Broker anhand** eines CA-Zertifikats oder des SHA-1-Fingerabdrucks des Broker-Zertifikats, damit EMS-ESP nur eine Verbindung zu Ihrem Broker herstellt. Siehe [Securing your gateway](Securing.md#mqtt).
- **Basis**. Allen Betreffzeilen wird das Präfix `Base` vorangestellt, daher ist dies wichtig. Achten Sie darauf, dass dieses Präfix eindeutig ist, wenn Sie mehr als einen EMS-ESP mit demselben Broker verwenden.
- **Client-ID**. Diese wird intern verwendet, um EMS-ESP beim Broker zu identifizieren, und ist optional. Beachten Sie, dass MQTT-Themen mit dem Hostnamen (Standard: `ems-esp`) und nicht mit der Client-ID ergänzt werden. Verwenden Sie diese Option, wenn Sie mehrere Geräte haben.
- **Benutzername** und **Passwort** sind optional, werden jedoch aus Sicherheitsgründen empfohlen. Standardmäßig erfordert der Mosquitto-MQTT-Broker ein username/password; achten Sie daher darauf, wenn Sie hier das Home Assistant-Add-on verwenden.
- **„Clean Session“ aktivieren**. Erzeugt bei Aktivierung eine nicht persistente Sitzung. Die Standardeinstellung und empfohlene Einstellung ist „deaktiviert“, damit diese Option bei der Nutzung von Hausautomationssystemen deaktiviert bleibt.
- **QoS**. Quality of Service, 0, 1 oder 2. 0 ist die Standardeinstellung und eignet sich für die meisten Szenarien. Der Wert 1 garantiert, dass die Nachricht gesendet wurde, verursacht jedoch etwas mehr Netzwerkverkehr und Overhead.
- **Stellen Sie das „Retain Flag“ immer ein**. Aktivieren Sie diese Option, wenn Sie alle Nachrichten auf dem MQTT-Broker dauerhaft speichern möchten. Standardmäßig ist diese Option deaktiviert.
- **Formatierung**. Die Option `Nested` fasst alle Gerätedaten mithilfe eingebetteter JSON-Objekte wie `dhw` in `boiler_data`, `hc1` in `thermostat_data` usw. zu einem einzigen MQTT-Thema zusammen. `As individual topics` teilt diese Daten ohne Gruppierung in separate MQTT-Themen auf, sodass die MQTT-Themen zu `boiler_data` und `boiler_data_dhw`, `thermostat_data` und `thermostat_data_hc1` usw. werden. Das Gleiche gilt für die Analog- und Temperatursensoren. Die Standardeinstellung ist „verschachtelt“.
- **Befehlsausgabe in einem „response“-Thema veröffentlichen**. Dabei wird die Ausgabe eines API-Befehls in ein Thema namens `response` veröffentlicht.
- **Einzelwert-Themen bei Änderung veröffentlichen**. Diese Option veröffentlicht das Thema und die Nutzdaten für jeden Vorgang sofort und ist nur verfügbar, wenn MQTT Discovery deaktiviert ist.
- **MQTT Discovery aktivieren**: Hiermit wird die Integration über MQTT Discovery aktiviert, die von Home Assistant vollständig und von Domoticz teilweise unterstützt wird.
  - **Erkennungstyp**. Wählen Sie zwischen „Home Assistant“ und zwei Protokollen für „Domoticz“. `Domoticz (latest)` verwendet Zahlen, Schalter, Auswahlfelder und andere moderne Typen, während `Domoticz` für alles lediglich Sensoren verwendet und zudem alle Vorlagenbedingungen entfernt.
  - **Format der Entitäts-ID**: Es gibt 3 Optionen. Die erste Option `single instance, long names` verwendet das ältere `< v3.5`-Format. Die Standard- und empfohlene Einstellung für alle Neuinstallationen ist die zweite Option namens `Single instance, short name`, die den EMS-ESP-Gerätenamen verwendet, der fest vorgegeben ist und auf der Seite `Settings->Customization` eingesehen werden kann. Die letzte Option muss verwendet werden, wenn mehr als eine Version der EMS-ESP-Firmware ausgeführt wird, da sie jede Version eindeutig macht, indem allen MQTT-Themen der Basisname als Präfix vorangestellt wird.
  - **Zahlenformat für die Eingabe**: (nur HA) Wählen Sie den Modus „Auswahlfeld“ oder „Schieberegler“. Schieberegler werden nur für Zahlenwerte mit einem Bereich unter 100 verwendet.
- **Übertragungsintervalle**. Dieser Abschnitt gilt pro Gerät und legt fest, wie oft eine MQTT-Nachricht gesendet wird. Bei der Einstellung 0 sendet EMS-ESP Daten automatisch, sobald eine merkliche Änderung auftritt, was innerhalb weniger Sekunden der Fall sein kann.

## NTP-Einrichtung

- Der Standard-**NTP-Server** lautet `time.google.com`. Dieser kann auf einen lokalen NTP-Server oder einen bestimmten Server, wie beispielsweise `pool.ntp.org`, geändert werden.
- Die Standard-**Zeitzone** lautet „Europe/Amsterdam“. Diese kann auf eine beliebige der [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)-Zeitzonen geändert werden.

## Benutzer und Rollen verwalten

Auf der Seite „Benutzer“ können Sie zusätzliche Benutzer für die WebUI und die Telnet-Konsole anlegen. Bei einer Neuinstallation ist lediglich der Benutzer `admin` mit dem Passwort `admin` vorhanden. Ab 3.10.0 muss dieses werkseitig voreingestellte Passwort geändert werden, bevor die WebUI genutzt werden kann. Admin-Benutzer können Einstellungen ändern, Gastbenutzer können Werte nur anzeigen.

Integrationen wie Home Assistant, Node-RED oder Skripte, die den `/api` aufrufen, verwenden anstelle eines Benutzers einen API-Schlüssel. Erstellen Sie diesen unter **Einstellungen > Sicherheit > API-Schlüssel**: Ein „Lese“-Schlüssel kann Werte auslesen, ein „Lese- und Schreib“-Schlüssel kann zusätzlich Werte und Einstellungen ändern. Siehe [Securing your gateway](Securing#passwörter-und-konten).

![Web](/media/screenshot/web_users.png)

## Entitäten anpassen

Auf der Seite „Anpassung“ werden alle registrierten Entitäten angezeigt. Dort können Sie Befehle und Werte von der Veröffentlichung über MQTT/API ausschließen oder sie aus den WebUI-Seiten entfernen. Unter „Geräte“ und im Dashboard werden nur Entitäten mit einem Wert angezeigt, während das Modul „Anpassung“ alle Entitäten anzeigt. Wenn eine Entität keinen Wert hat, wird sie zwar von EMS-ESP unterstützt, jedoch nicht von Ihrem boiler/thermostat/etc, und wird daher nicht veröffentlicht und ist für Integrationen wie Home Assistant nicht sichtbar.

![Web](/media/screenshot/web_customizations.png)

## Profile, Benachrichtigungen und Spotpreis

Ab **3.10.0** enthält das Menü „Module“ außerdem:

- [**Profiles**](Profiles) — benannte Mehrfachschreibvorgänge (Web-UI, API, MQTT, Scheduler)
- [**Alerts**](Alerts) — Schwellenwertbenachrichtigungen (E-Mail, MQTT, Webhook; nicht das Hardware-Alarmmodul)
- [**Spot Price**](Spot-Price) — Day-Ahead-Strompreise unter Anwendung eines Profils aus bestellten Szenarien (standardmäßig deaktiviert)

## Sensoren, Scheduler und benutzerdefinierte Entitäten

Diese haben eigene Seiten:

- <span id="adding-analog-and-temperature-sensors">[Analog- und Temperatursensoren](Sensors)</span>
- <span id="scheduling-actions">[Scheduler](Scheduler)</span>
- <span id="adding-custom-entities">[Benutzerdefinierte Entitäten](Custom-Entities)</span>
