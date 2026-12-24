---
id: FAQ
title: Frequently Asked Questions
description: Common questions and answers about EMS-ESP including factory reset, EMS telegrams, and troubleshooting
---

# Häufig gestellte Fragen

## Wie führt man einen Werksreset des EMS-ESP durch?

Durch ein Zurücksetzen auf die Werkseinstellungen werden alle EMS-ESP-Einstellungen gelöscht. EMS-ESP wird anschließend im Access-Point-Modus neu gestartet, in dem Sie sich mit dem werkseitig voreingestellten Benutzer `admin` anmelden.

- Klicken Sie in der Web-Benutzeroberfläche als Administrator auf der Seite **Einstellungen > Version** auf **Werkseinstellungen zurücksetzen**.
- Geben Sie in der Konsole als Administrator `call system format` ein.
- Mit der GPIO-Taste (standardmäßig auf allen BBQKees-Boards aktiviert): Halten Sie die Taste etwa 10 Sekunden lang gedrückt. Die LED blinkt 5 Sekunden lang gelb, danach werden die Einstellungen gelöscht. Ab Version 3.9.x startet das Board stattdessen über die Taste neu im Modus [Recovery App](Recovery-App.md), wo Sie sich anmelden und auf **Factory Reset** klicken.

Keine dieser Methoden funktioniert, wenn die Werksrücksetzung in den EMS-ESP-Einstellungen deaktiviert ist.

## Was ist ein EMS-Telegramm?

Verfasst von MichaelDvP in [this article](https://github.com/emsesp/EMS-ESP32/discussions/1612#discussioncomment-8408868):

Den besten Überblick über bekannte Telegramme bieten [Norberts1](https://github.com/norberts1/hometop_HT3/blob/master/HT3/docu/HT_EMS_Bus_messages.pdf) und [EMS-Wiki](https://emswiki.thefischer.net/doku.php). Generell lässt sich sagen:

- Die Messwerte werden in regelmäßigen Abständen von 10 Sekunden bzw. 1 Minute übertragen.
- Einstellungen werden erst nach einer Änderung übertragen
- Wenn eine Einstellung eines Geräts über die Benutzeroberfläche des Thermostats geändert wird, erscheint die Meldung „Thermostat -w-> Gerät“ mit nur diesem Wert.
- Manche Geräte senden sich schnell ändernde Werte als Einzelwerte
- Die gemessenen Temperaturen werden normalerweise als 2 Bytes (SHORT) mit dem Faktor 0,1 angegeben (z. B. 01 23 -> 0x0123 -> dez 291 -> 29,1 °C)
- Lufttemperatureinstellungen werden oft mit dem Faktor 0,5 als Einzelbyte (INT) angegeben (z. B. 0x2D -> Dez. 45 -> 22,5 °C)
- Die Einstellungen für die Wassertemperatur sind in der Regel ein Byte (UINT) (z. B. 0x3C -> 60 °C), Differenzwerte (Hysterese in Kelvin) sind vorzeichenbehaftet (INT)
- Prozentangaben werden als Einzelbyte (UINT) angegeben (0x64 -> 100 %)
- on/off-Zustände oder -Einstellungen können aus einem einzelnen Byte bestehen, das on/off, 0xFF/0x00 oder 0x01/0x00 enthält, oder aus einem einzelnen Bit in einem Byte zusammen mit 7 weiteren Zuständen
- Zeit und Energie betragen in der Regel 3 oder 4 Byte, mit oder ohne Faktor

Bei verschiedenen brands/devices verwendet Bosch manchmal unterschiedliche Bezeichnungen für denselben Wert – vielleicht wechseln die Entwickler oder sie möchten das Reverse Engineering erschweren!

Wenn Sie eine Einstellung suchen, protokollieren Sie die Telegramme für das Gerät (alle protokollieren oder &lt;Geräte-ID&gt; beobachten) und ändern Sie die Einstellung am Thermostat auf einen anderen Wert für states/values. Suchen Sie anschließend im Protokoll nach diesen Werten. Wenn Sie nach einem Messwert suchen, protokollieren Sie das Gerät, zeigen Sie den Wert am Thermostat an und warten Sie auf Änderungen; notieren Sie sich die old/new-Werte und die Uhrzeit. Überprüfen Sie anschließend das Protokoll auf diesen Zeitstempel (oder 10 Sekunden / 1 Minute später) und den Wert in einem Telegramm. Am besten sollten Sie mehrere changes/values haben, um sicherzugehen.

## Kann EMS-ESP einen Thermostat simulieren?

Zum Teil. Wie die Leute von [OpenTherm Gateway (OTGW)](https://otgw.tclcode.com/standalone.html#intro) es treffend formuliert haben:

:::tip[Warum einen Thermostat verwenden?]

    - Die Thermostathersteller haben jahrelange Forschungsarbeit geleistet, um die Heizcharakteristika für die effizienteste und komfortabelste Art der Beheizung eines Hauses zu ermitteln.
    - Der Thermostat verfügt über eine Bedienoberfläche, mit der die Nutzer vertraut sind, sodass auch andere Haushaltsmitglieder den Sollwert weiterhin einstellen können.
    - Es bietet eine praktische Unterbringung für den Raumtemperatursensor, der erforderlich ist, sofern Sie keine Heizkurve verwenden, die ausschließlich auf der Außentemperatur basiert.

:::

Wie **MichaelDvP** betont: _„Ein Thermostat ist ein cleveres elektronisches Gerät. Man gibt die gewünschte Raumtemperatur ein, und es berechnet anhand verschiedener Parameter und Messwerte die für diese Raumtemperatur erforderliche Vorlauftemperatur und leitet diese an den Heizkessel weiter. Dies geschieht in einem Regelkreis und wird regelmäßig aktualisiert.“_

Und **mtc716** sagte: „Ein Thermostat erstellt eine Heizkurve, die ständig an die Umgebungstemperaturen angepasst wird und dazu dient, abzuschätzen, welche Wassertemperatur erforderlich ist, um die Raumtemperatur zu erhöhen. Im Internet gibt es einige gute Artikel darüber, wie man die Heizkurve richtig einstellt. Die wichtigsten Parameter, die du benötigst, sind die „Auslegungstemperatur“, also die Heizwassertemperatur bei minimaler Außentemperatur. Außerdem benötigst du die „Komforttemperatur“, wie zuvor erläutert, und den „Temperaturversatz“, der eine parallele Verschiebung der Heizkurve bewirkt.“_

Außerdem sagt **MichaelDvP**: „Wenn Sie einen softwaregesteuerten Thermostat bauen möchten, stehen Ihnen verschiedene Methoden zur Verfügung:“

- Außentemperaturgesteuert:
  Legen Sie eine Heizkurve für Ihr Gebäude fest. Dabei handelt es sich um eine lineare Interpolation zwischen einer Mindestaußentemperatur für Ihre Region (typischerweise -11 °C für Mitteleuropa) mit maximaler Vorlauftemperatur (Auslegungstemperatur ~76 °C für Heizkörper, 40 °C für Fußbodenheizungen) und dem tatsächlichen Raum-Sollwert (z. B. 21 °C) für Außentemperatur und Vorlauftemperatur. Sie können einen Offset hinzufügen.
  selflowtemp = Offset + Sollwert + (Auslegungstemperatur – Sollwert) * (Sollwert – Außentemperatur) / (Sollwert – minimale Außentemperatur)
- raumgesteuert, geschaltet:
  Die Raumtemperatur messen und den Heizkessel einschalten, wobei die Heizungsabschaltung aktiviert ist, wenn die Raumtemperatur den Sollwert überschreitet. Um häufiges Ein- und Ausschalten zu vermeiden, eine Hysterese einbauen.
- raumgesteuert, dynamisch
  Hier muss eine PID-Regelung berechnet werden. Das geht zwar etwas über den Rahmen des ems-esp-Schedulers hinaus, ist aber vielleicht möglich. Bei HA kannst du unter „Implementierung eines intelligenten Thermostats (mit SAT)“ nachlesen. Siehe [#2103](https://github.com/emsesp/EMS-ESP32/issues/2103)
- Steuerung über intelligente Thermostatventile (TRVs):
  Wenn Sie den Öffnungsgrad der Thermostatventile ablesen können, richten Sie eine einfache I-Regelung ein. Ist ein Thermostatventil vollständig geöffnet: Erhöhen Sie die Vorlauftemperatur; liegt der Öffnungsgrad des am weitesten geöffneten Thermostatventils unter 90 %: Verringern Sie die Vorlauftemperatur. Das Aufheizen ist ein langsamer Prozess, gehen Sie daher increase/decrease vorsichtig vor.

Weitere Informationen finden Sie in folgenden Diskussionen:

- [Smart control a heating system with HA?](https://github.com/emsesp/EMS-ESP32/discussions/965)
- [Thermostat emulation](https://github.com/emsesp/EMS-ESP32/issues/151)
- [Changing the boiler heating directly](tips-and-tricks#steuerung-der-heizkesselheizung)
- [Implementing a smart thermostat (using SAT)](https://github.com/emsesp/EMS-ESP32/issues/2103)

## Was sind Busprotokolle und Übertragungsmodi?

Protokoll und Timing sind zwei verschiedene Dinge; man wählt den Übertragungsmodus, der am besten funktioniert.

HT3 ist die Elektronik von Junkers, und das HT3-Protokoll entspricht dem EMS-Protokoll, lediglich im ersten Byte (Absender) ist das höchste Bit gesetzt. Jedes von uns gesendete Telegramm beginnt in einem Buderus-System mit 0B, bei Junkers hingegen mit 8B. Dies führt dazu, dass die Geräte der verschiedenen Marken nicht miteinander kompatibel sind. EMS-ESP überprüft den Bus beim Start und wählt automatisch das richtige Protokoll aus. Außerdem verwendet Junkers ein anderes Telegramm numbers/orders. Module der Marke Bosch verwenden zwar dieselben Telegrammnummern wie Buderus, adressieren jedoch wie Junkers, sodass auch hier keine Kompatibilität gegeben ist. Sie können keine Junkers- oder Buderus-Module an eine Bosch-Heizungsanlage anschließen.

Der Tx-Modus bestimmt das Sende-Timing: Die Client-Geräte senden mittels Strommodulation, der Master mittels Spannungsmodulation. Dies ermöglicht Vollduplex (Hardware-Modus), allerdings beeinflusst der Stromaufnahmewert in Abhängigkeit von der Leitungsimpedanz auch die Spannung. Beim Senden wiederholt der Master jedes vom Gerät gesendete Byte, um es an die anderen Geräte weiterzugeben. Im Tx-Modus „EMS“ warten wir auf das Master-Byte, bevor wir das nächste senden. Die älteren Junkers-Geräte scheinen eine kürzere Zeitüberschreitung zu haben, daher müssen wir mit dem nächsten Byte beginnen, bevor das Master-Echo abgeschlossen ist („HT3“). „EMS+“ ist weniger kritisch, und wir können etwas länger als ein Byte warten, damit sich die Spannung nach dem Senden stabilisieren kann.

## Mein Buderus-Heizkessel schaltet sich mit der Fehlermeldung EH258 ab oder zeigt „--“ an

Einige Buderus-Heizkessel, beispielsweise der GB072 mit einem RC310, fallen einige Tage nach dem Anschluss des EMS-ESP mit dem Fehler EH258 aus (auf dem Display wird „--“ angezeigt). Ein Neustart des Heizkessels behebt den Fehler, doch er tritt erneut auf. Dies scheint aufzutreten, wenn das EMS-ESP Daten über den EMS-Bus sendet. Siehe [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2658).

Die Lösung besteht darin, zu verhindern, dass EMS-ESP Daten sendet:

- **Aus 3.10.0:** Stellen Sie in den Anwendungseinstellungen den **Tx-Modus** auf **Aus** ein. Diese Einstellung wird gespeichert, sodass sie auch nach einem Neustart oder einem Firmware-Update beibehalten wird.
- **Bei älteren Versionen:** Rufen Sie den Befehl `system/txpause` mit `on` auf. Diese Einstellung geht beim Neustart von EMS-ESP sowie nach einem Firmware-Update verloren, sodass Sie sie jedes Mal erneut senden müssen.

Der schreibgeschützte Modus reicht nicht aus. Er verhindert lediglich Schreibvorgänge: EMS-ESP sendet weiterhin Leseanfragen, um Werte abzurufen.

Wenn „Tx“ deaktiviert ist, empfängt das EMS-ESP nur Daten. Sie sehen die Werte, die der Heizkessel und der Thermostat von sich aus senden, können jedoch keine Einstellungen über das EMS-ESP ändern, und Felder, für die eine Abfrage erforderlich ist, bleiben leer.

## Kann man mehrere Instanzen von EMS-ESP ausführen?

Ja, das geht. Beachten Sie dabei bitte die folgenden Einstellungen:

- (Einstellungen -> MQTT-Einstellungen) MQTT `Entity ID format` ist auf „Mehrere Instanzen, Kurzname“ eingestellt
- (Einstellungen -> MQTT-Einstellungen) MQTT `Client ID` muss eindeutig sein, um Konflikte im MQTT-Broker zu vermeiden
- (Einstellungen -> MQTT-Einstellungen) MQTT `Base` ist eindeutig (vergewissern Sie sich bitte). In der Regel wird hier der Hostname angegeben.
- (Einstellungen -> Netzwerkeinstellungen) `Hostname` ist eindeutig, um Netzwerkkonflikte zu vermeiden
- (Einstellungen -> Anwendungseinstellungen) `EMS BUS ID` sind unterschiedlich (nicht beide 0x0B)

## Warum haben EMS-Telegramme im `raw watch`-Modus einen um 0x100 höheren Typ als im `raw`-Modus?

Siehe [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2025)

## Sollte ich den Wert „minBurnPower“ in kalten Wintern auf 10–20 % erhöhen, damit stets eine Grundwärmeversorgung gewährleistet ist?

(Antwort von [MichaelDvP](https://github.com/MichaelDvP))

Das wird nicht funktionieren. Der Heizkessel arbeitet mit `selflowtemp` als Sollwert und regelt den Brenner so, dass die `flowtemp` gehalten wird. Wenn `flowtemp` höher ist als der bei minimaler Brennerleistung gewählte Wert, schaltet sich der Kessel ab, wartet die Mindestzeit ab, bis `flowtemp` auf `selflowtemp` gesunken ist – Hysterese – und startet dann erneut. Eine Erhöhung von `burnminpower` führt unter milden Bedingungen lediglich zu mehr on/off-Zyklen.

## Warum ist `dhwtank` auf meinem CS5800i/CS6800i schreibgeschützt?

`dhwtank` ist die Installateureinstellung „Warmwasserspeicher installiert“ (Telegramm `0xE6`, Offset 11). Manche Nutzer schalten diese Funktion während des Abtauvorgangs aus, damit die Wärmepumpe keine Wärme aus dem Warmwasserspeicher entzieht, und schalten sie anschließend wieder ein. EMS-ESP zeigt diese Einstellung an, ändert sie jedoch nicht, da Tests an einem Compress 5800i ([#3592](https://github.com/emsesp/EMS-ESP32/issues/3592)) Folgendes ergaben:

- Die Wärmepumpe speichert diese Daten in ihrem eigenen nichtflüchtigen Speicher. Sie bleiben auch nach einem vollständigen Stromausfall erhalten, und das UI800 schreibt sie beim Start nicht zurück.
- Beim erneuten Einschalten behandelt der Regler den Speicher wie einen neu installierten: Das Warmwasserprogramm wird gelöscht, die Legionellen-Einstellungen werden auf die Standardwerte zurückgesetzt und der Warmwassermodus wechselt wieder in den ECO-Modus. Die Warmwassertemperaturen bleiben erhalten.
- Diese Art von Speicher hält nur eine begrenzte Anzahl von Schreibvorgängen aus, oft zwischen 10.000 und 1.000.000. Wenn man ihn bei jedem Abtauvorgang einschaltet, können sich in einem Winter Tausende von Schreibvorgängen ansammeln.

Wenn Sie die Einstellung dennoch ändern möchten, erstellen Sie einen [Custom Entity](Configuring#hinzufügen-benutzerdefinierter-entitäten) am Heizkessel (Gerät `0x08`, Typ `0xE6`, Offset 11, `uint8`, beschreibbar), schalten Sie ihn höchstens ein paar Mal am Tag um und lassen Sie anschließend von Ihrer Automatisierung das Warmwasserprogramm, den Modus und die Legionellen-Einstellungen wiederherstellen.

:::warning
Dies ist eine Einstellung des Installateurs. Eine Änderung dieser Einstellung kann sich auf den Betrieb Ihrer Wärmepumpe auswirken; Sie nehmen diese Änderung auf eigenes Risiko vor.
:::

## So sparen Sie Energie beim ESP32-Chip

Wenn Sie Bedenken hinsichtlich des Energieverbrauchs des ESP32-Chips haben und die Wärmeabgabe reduzieren möchten, können Sie einige der folgenden Einstellungen vornehmen:

- `Underclock CPU speed` im **Abschnitt „Anwendung Settings/Hardware“**
- Wenn Sie WLAN nutzen, aktivieren Sie `WiFi Sleep Mode`, wählen Sie `use lower WiFi bandwidth` aus und senken Sie die Sendeleistung `Tx power` im **Abschnitt „Netzwerk Settings/WiFi“** auf etwa 8,5 dBm.
- Wenn Sie Ethernet verwenden, aktivieren Sie `Force 10Mbit half-duplex` im **Abschnitt „Netzwerk Settings/Ethernet“**

Beachten Sie, dass dies die Leistung des ESP32-Chips beeinträchtigt und zu Stabilitätsproblemen führen kann.

## Auf eigene Seiten verschoben \{#moved\}

{/* The firmware links to these ids, keep them */}

Diese Themen standen früher auf dieser Seite:

- <span id="upgrading-the-firmware">[Aktualisierung der Firmware](Upgrading.md)</span>
- <span id="going-back-to-an-older-version">[Zurück zu einer älteren Version](Upgrading.md#going-back-to-an-older-version)</span>
- <span id="official-and-custom-builds">[Offizielle und benutzerdefinierte Builds](Upgrading.md#official-and-custom-builds)</span>
- <span id="firmware-rollback">[Firmware-Rollback](Upgrading.md#firmware-rollback)</span>
- <span id="recovery-app">[Wiederherstellungs-App](Recovery-App.md)</span>
- <span id="what-to-do-when-ems-esp-crashes">[Was tun, wenn EMS-ESP abstürzt?](Crashes.md)</span>
