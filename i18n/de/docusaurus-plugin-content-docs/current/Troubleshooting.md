---
id: Troubleshooting
title: Troubleshooting Guide
description: Solutions to common EMS-ESP problems including installation, connection, and configuration issues
---

# Fehlerbehebung

Im Folgenden finden Sie Lösungen für einige häufig auftretende Probleme.

## Probleme bei der Firmware-Installation

### Upload über die Weboberfläche nicht möglich

Wenn die Meldung „Upload fehlgeschlagen: falscher Dateityp oder Firmware für ein anderes Board“ angezeigt wird, überprüfen Sie, ob die Firmware-Datei zu Ihrem Board und dem ESP32-Chip passt. Siehe [how the firmware files are named](Installing#wie-die-firmware-binärdateien-benannt-werden).

Wenn die Datei korrekt ist, ist die Firmware möglicherweise zu groß für die Partition, beispielsweise bei einem Upgrade von 3.6.5 auf 3.7.0. In diesem Fall [flash it over USB](Installing#manuelles-flashen-der-firmware).

Bei 3.10.0 fragt die Firmware, die kein offizieller EMS-ESP-Build ist, vor der Installation nach. Siehe [Official and custom builds](Upgrading#official-and-custom-builds).

### Nach einem Update ist die alte Firmware wieder da

Laut 3.10.0 kann EMS-ESP auf die vorherige Version zurückgreifen, falls die neue Firmware innerhalb der ersten zwei Minuten abstürzt oder die Stromversorgung unterbrochen wird. Dies funktioniert nur, wenn der Bootloader 3.10.0 installiert ist. Siehe [Firmware rollback](Upgrading#firmware-rollback).

### Das Webinterface zeigt nach einem Update veraltete Daten oder Fehler im Browser an

Dies liegt daran, dass der Browser die alten Dateien zwischenspeichert. Um das Problem zu beheben, leeren Sie den Browser-Cache und laden Sie die Seite neu. In den meisten Browsern geht das mit STRG-R, CMD-R oder F5.

### EMS-ESP kann keine Verbindung zu einem versteckten WLAN-Netzwerk herstellen

Bei einigen WLAN-Routern (z. B. Unifi) tritt ein bekanntes Problem mit versteckten Netzwerken und dem ESP32 auf. Geben Sie unter **Einstellungen > Netzwerk** den Namen des Netzwerks als SSID und die MAC-Adresse des Zugangspunkts als BSSID ein.

## Stabilität

### EMS-ESP kann keine Verbindung zum WLAN herstellen

EMS-ESP stellt nur eine Verbindung zu 2,4-GHz-WLAN-Netzwerken her. Wenn keine Verbindung hergestellt werden kann, richtet es einen eigenen Zugangspunkt ein, sofern Sie diese Funktion nicht deaktiviert haben:

1. Stellen Sie eine Verbindung zum WLAN-Netzwerk `ems-esp` her und öffnen Sie `http://192.168.4.1` in einem Browser.
2. Überprüfen Sie die WLAN-Einstellungen unter **Einstellungen > Netzwerk**.
3. Sobald EMS-ESP verbunden ist, öffnen Sie `http://ems-esp` oder `http://ems-esp.local` oder suchen Sie die IP-Adresse in Ihrem Router.

Wenn Sie den Zugangspunkt nicht erreichen können, doppelklicken Sie auf die Schaltfläche am Gateway. Dadurch wird der WLAN-Name gelöscht, sodass EMS-ESP den Zugangspunkt startet.

Bei Boards mit Ethernet versucht EMS-ESP zunächst, eine Ethernet-Verbindung herzustellen, und greift auf WLAN zurück, wenn keine Ethernet-Verbindung besteht.

### Die LED blinkt ständig

Die LED blinkt kurz hintereinander, wenn nichts angeschlossen ist. Eine einfache LED blinkt ebenso oft, jedoch ohne Farbwechsel.

| Blinkt | Bedeutung | Was zu tun ist |
| --- | --- | --- |
| Ein blaues Licht | Keine Verbindung zum EMS-Bus | Überprüfen Sie das Kabel, den EMS-Tx-Modus und das Board-Profil. Siehe [EMS Bus is not connecting](#der-ems-bus-stellt-keine-verbindung-her) |
| Zwei rote | Keine Netzwerkverbindung | Siehe [EMS-ESP can not connect to the WiFi](#ems-esp-kann-keine-verbindung-zum-wlan-herstellen) |
| Zwei rote, eine blaue | Kein EMS-Bus und kein Netzwerk | Das ist in den ersten Sekunden nach einem Neustart normal. Sollte der Zustand anhalten, überprüfen Sie das Board-Profil |
| Schnellgelb | Die Taste wurde lange genug gedrückt, um das Gerät auf die Werkseinstellungen zurückzusetzen | Alle Einstellungen werden nach 5 Sekunden gelöscht |

Weitere Informationen finden Sie unter [the status LED](Getting-Started#die-status-led).

### EMS-ESP startet häufig neu

Ein einwandfreies gateway/interface-Board, auf dem EMS-ESP läuft, sollte über lange Zeiträume hinweg problemlos und ohne spontane Neustarts funktionieren. Wenn sich Ihr Board also in unregelmäßigen Abständen von selbst neu startet, stimmt etwas nicht.

Notieren Sie, wie oft es zu Abstürzen kommt und ob ein Zusammenhang mit Aktivitäten im Netzwerk besteht (z. B. beim Wiederherstellen der WLAN- oder MQTT-Verbindung) oder mit incoming/outgoing in Bezug auf eines der EMS-Geräte. Eine gute Möglichkeit, dies festzustellen, ist die Verwendung von Home Assistant oder dem einfachen MQTT Explorer, um die Betriebszeit des Systems zu überwachen.

Auf der Seite **Status** wird der Grund für den letzten Neustart angezeigt, beispielsweise ein Absturz, ein Watchdog-Ereignis oder ein Spannungsabfall. Ein Spannungsabfall deutet auf ein Stromversorgungsproblem hin. Nach einem Absturz siehe [What to do when EMS-ESP crashes](Crashes).

Aus 3.10.0 geht hervor, dass sich EMS-ESP selbst neu startet, wenn es etwa 2 Minuten lang hängen geblieben ist. Im Systemprotokoll wird dann `Restarted because the main loop was stuck` angezeigt.

Zu überprüfende Punkte:

#### Das könnte mit der Stromversorgung zusammenhängen

- Schalten Sie das Gateway aus und überprüfen Sie, ob alle Kabelverbindungen fest sitzen. Vergewissern Sie sich, dass der ESP32, der DC-DC-Wandler und alle Jumper am Gateway fest in ihren Anschlüssen sitzen.
- Versuchen Sie, das Gateway über den USB-Anschluss des ESP32 mit Strom zu versorgen (Informationen dazu, wie dies bei Ihrem jeweiligen Gateway-Modell funktioniert, finden Sie unter [wiki](https://bbqkees-electronics.nl/wiki/)). Wenn die Neustarts dann aufhören, liegt ein Problem mit der externen Stromquelle (BUS oder Servicebuchse) oder dem DC-DC-Wandler im Gateway vor.
- Wenn Sie über WLAN verbunden sind, versuchen Sie, unter **Einstellungen > Netzwerk** eine niedrigere **Sendeleistung** einzustellen, zum Beispiel etwa 10 dBm, und prüfen Sie, ob das Abhilfe schafft.

#### Das könnte mit dem Arbeitsspeicher zusammenhängen

Der ESP32 verfügt über sehr begrenzten Arbeitsspeicher (RAM), der zwischen dem Laufzeits-Stack und dem Heap aufgeteilt ist. Der Heap kann schnell fragmentiert werden, was die maximale Größe eines Puffers verringert, und wir verwenden SEHR VIELE Puffer, um all diese schönen JSON-Dateien für den Versand an MQTT und die Darstellung auf den Webseiten vorzubereiten. Wenn dem ESP32 der verfügbare Speicher ausgeht, startet er einfach neu. Zu überprüfende Punkte:

- Gehen Sie zu **Status > Hardware** und überprüfen Sie den Heap. Wenn nur wenig freier Speicher verfügbar ist, deaktivieren Sie nacheinander Dienste, die Sie nicht nutzen, wie z. B. mDNS und SysLog, und prüfen Sie, ob dies Abhilfe schafft. Bei weniger als 60 KB freiem Speicher (einschließlich PSRAM) stellt EMS-ESP die Veröffentlichung an MQTT ein und protokolliert `Publish failed: low memory`.
- Bei Platinen mit PSRAM stellen Sie die **Max. Puffergröße** unter **Status > Systemprotokoll** auf den niedrigsten Wert (25) ein. Platinen ohne PSRAM passen diesen Wert selbst an.
- Jedes Netzwerkprotokoll (Ethernet, WLAN, Access Point) beansprucht Speicherplatz. Wenn Sie ausschließlich Ethernet nutzen, lassen Sie das Feld für die WLAN-SSID leer.
- Wenn Sie über viele EMS-Entitäten verfügen, nutzen Sie die Seite „Anpassungen“ und legen Sie alle nicht verwendeten Entitäten (erkennbar an einem leeren Wert) auf „Aus dem Speicher entfernen“ fest.

#### Es könnte am Code liegen

- Gehen Sie zu **Status > Systemprotokoll** und stellen Sie die **Protokollstufe** auf `INFO` ein, was der Standardwert ist. Nach einem Neustart lautet eine der ersten Meldungen `Last system reset reason`.
- Falls keine der oben genannten Maßnahmen hilft, versuchen Sie, den Protokollauszug unmittelbar vor dem Absturz zu erfassen (SysLog eignet sich hierfür gut), und melden Sie ihn wie unter [Reporting a crash](Crashes#reporting-a-crash) beschrieben.

### EMS-ESP reagiert nicht mehr

Sollte das EMS-ESP nicht mehr reagieren und Sie keinen Zugriff auf die WebUI haben, gehen Sie wie folgt vor:

- Überprüfen Sie Ihren Netzwerkrouter, um festzustellen, ob ems-esp noch aktiv ist. Wenn Sie ein Mesh-Netzwerk aus WLAN-Zugangspunkten betreiben, wurde das Gerät möglicherweise an einen neuen Standort verschoben oder hat den WLAN-Kanal gewechselt. Als Abhilfe können Sie in EMS-ESP eine BSSID festlegen (nur WLAN).
- Schauen Sie auf die LED am Gerät, sofern Sie diese nicht deaktiviert haben. Wenn die LED blinkt oder dauerhaft leuchtet, bedeutet dies, dass EMS-ESP noch läuft.
- Überprüfen Sie als Nächstes die EMS-ESP-Dienste. Können Sie per Telnet auf Port 23 auf [Console](Console) zugreifen, falls Sie diesen aktiviert haben? Werden MQTT-Nachrichten weiterhin gesendet, sofern diese Funktion aktiviert ist?
- Wenn Sie den Ethernet-Anschluss nutzen, blinkt die LED am Anschluss, um den ein- und ausgehenden Datenverkehr anzuzeigen?
- Falls sich EMS-ESP selbst neu gestartet hat, überprüfen Sie den Grund für den letzten Neustart. Siehe [above](#ems-esp-startet-häufig-neu).
- Schließen Sie das Board über USB an einen Computer an, ohne EMS-ESP nach dem Herunterfahren neu zu starten, und rufen Sie die serielle Konsole auf, um zu prüfen, ob Fehler vorliegen.
- Erstellen Sie abschließend ein GitHub-Issue mit dem [Support Information](Support) und den Details zu Ihrer Konfiguration.

### Du hast das Administrator-Passwort vergessen

Falls es einen weiteren Administrator-Benutzer gibt, melden Sie sich als dieser Benutzer bei der WebUI an und ändern Sie das Passwort unter **Einstellungen > Sicherheit > Benutzer**.

Falls dies nicht der Fall ist, müssen Sie unter 3.10.0 alle Einstellungen löschen und EMS-ESP erneut einrichten:

- Führen Sie einen [factory reset](FAQ#wie-führt-man-einen-werksreset-des-ems-esp-durch) über die Taste am Gateway durch.
- Falls keine Schaltfläche vorhanden ist oder die Werksrücksetzung deaktiviert ist, löschen Sie den Flash-Speicher über USB mit `esptool erase-flash` und anschließend mit [flash the firmware again](Installing#manuelles-flashen-der-firmware).

Die Konsole kann hier nicht helfen, da `su` außerdem das Passwort eines Administrators benötigt.

Vor 3.10.0 können Sie im [Console](Console) noch ein neues Passwort festlegen, sofern Sie das `su`-Passwort kennen (`ems-esp-neo`, sofern Sie es nicht geändert haben):

```sh
ems-esp:$ su
ems-esp:# set admin password
```

## EMS-Daten und Konnektivität

### Nicht alle EMS-Geräte werden erkannt

Probieren Sie unter **Einstellungen > Anwendung** einen anderen **EMS-Sendemodus** aus. Die Standardeinstellung ist `Auto`, wobei zwischen `EMS`, `EMS+` und `HT3` gewählt werden kann. Sie können auch selbst einen Modus auswählen: `EMS` für ältere EMS1.0-Systeme, `EMS+` für EMS2- und EMS+-Systeme und `HT3` für Junkers/Worcester mit dem Heatronics-Protokoll. `Hardware` funktioniert nur auf einigen Systemen. Siehe [EMS Bus](Configuring#ems-bus).

Falls Sie EMS-Geräte besitzen, die möglicherweise noch nicht von EMS-ESP unterstützt werden, verwenden Sie `scan` aus dem [Console](Console), um deren Details zu ermitteln, und reichen Sie anschließend einen Verbesserungsvorschlag auf GitHub ein. Dazu benötigen Sie [admin rights](Console#admin-rights). Beispiel:

```sh
ems-esp:# scan
000+00:01:41.034 N 1: [emsesp] Unrecognized EMS device (deviceID 0x08, productID 123). Please report on GitHub.
ems-esp:#
```

Wenn Sie die eingehenden EMS-Daten anzeigen möchten, verwenden Sie den Befehl `watch`. Siehe [Console](Console#überwachung-des-ems-datenverkehrs).

### Mir fehlen bestimmte Daten von einem EMS-Gerät

Sollten Daten fehlen, benötigen wir an dieser Stelle Ihre Hilfe, um unsere Datenbank zu erweitern. Versuchen Sie herauszufinden, welches Telegramm die Daten enthalten könnte, indem Sie die Änderung am Gerät (z. B. Heizkessel oder Thermostat) vornehmen, während EMS-ESP läuft, und im Trace-Modus das Systemprotokoll überprüfen, um festzustellen, welche Befehle gesendet werden und welche neuen Werte in den eingehenden Telegrammen enthalten sind.

Wenn Sie das Telegramm gefunden haben, ermitteln Sie den Offset und erstellen Sie mithilfe der `Custom Entities`-Seite in der WebUI eine neue Entität, die Sie anschließend testen können. Achte dabei auf die Maßeinheit. Mach anschließend einen Screenshot dieses Bildschirms und füge ihn in einem neuen GitHub-Issue ein, zusammen mit einem passenden „langen“ Namen und einem „kurzen“ Namen auf Englisch und in deiner Muttersprache, damit wir die Entität schnell in den Code implementieren können.

Beachten Sie, dass nicht alle EMS-Geräte die Veröffentlichung ihrer Daten über den EMS-Bus zulassen, beispielsweise intelligente Thermostate wie das Nefit Easy und das Buderus Easy Control CT200, die lediglich die aktuellen Raum- und Solltemperaturen als schreibgeschützte Attribute übertragen.

Weitere Informationen finden Sie in diesem Artikel unter [Decoding EMS Telegrams](FAQ#was-ist-ein-ems-telegramm).

### Viele Rx-Fehler

Ein paar unvollständige Telegramme sind normal und harmlos, da EMS-ESP auf die nächste Übertragung wartet oder das Telegramm erneut abruft. Ab 3.10.0 werden sie im Protokoll nur noch auf der Trace-Ebene angezeigt. Sind mehr als 5 % unvollständig, zeigt das Protokoll die Warnung `Poor EMS bus Rx quality` an. Dies kann auf Störungen auf der Leitung, unzureichende Stromversorgung oder einen falschen Sendemodus zurückzuführen sein. Versuchen Sie Folgendes:

- einen anderen Sendemodus, zum Beispiel zum Umschalten zwischen EMS+ und EMS.
- Stromversorgung des EMS-ESP über USB oder die Service-Buchse. Es gibt Fälle, in denen eine störanfällige oder fehlerhafte Gleichstromversorgung zu „RX Fail“-Fehlern oder unvollständigen Telegrammen führen kann. Der Versuch, die Stromversorgung über USB umzustellen (siehe Anleitung zur Umstellung auf USB-Stromversorgung im [BBQKees wiki](https://bbqkees-electronics.nl/wiki/)), kann dabei helfen, die Ursache zu ermitteln.
- Beseitigung von Störungen auf der Busleitung durch EMC, Reflexionen und andere Geräte. Schließen Sie das EMS-ESP an ein anderes Gerät am Bus an. Im Allgemeinen ist ein bisher nicht belegter Bus-Ausgang an einem Gerät wie dem MM100 besser geeignet als eine geteilte Verbindung an einem bereits belegten Anschluss.

### Der EMS-Bus stellt keine Verbindung her

Wenn Sie die EMS-Kabel verwenden, ist bei manchen Systemen die Reihenfolge entscheidend. Versuchen Sie doch einmal, sie zu vertauschen!

Ein BBQKees-Gateway ist ein DCE, und die ESP32 sind DTE. Daher müssen Sie TX(esp) mit TX(Gateway) und RX mit RX verbinden. Der TX-Anschluss am ESP32 dient zum Senden von Daten, der TX-Anschluss am Gateway ist der Eingang für die Übertragung von Daten an den EMS-Bus. Beachten Sie, dass eine gekreuzte (Nullmodem-)Verbindung nur für DTE-DTE-Verbindungen verwendet wird.

Der häufigste Fehler bei der Verkabelung besteht jedoch darin, dass beim Anschließen der Schnittstellenplatine an ein ESP32-Modul die Pins verwendet werden, die auf dem ESP32-Modul mit „TX“ und „RX“ gekennzeichnet sind. Wenn Sie sich nicht sicher sind, welche Pins Sie verwenden sollen, gehen Sie zu **Einstellungen > Anwendung**, wählen Sie das Board-Profil für Ihr Board aus und wählen Sie dann `Custom`, um die Standard-GPIOs anzuzeigen. `Custom` wird nur angezeigt, wenn der **Entwicklermodus** aktiviert ist.

### Das Ändern eines Werts an einem EMS-Gerät funktioniert nicht

Wenn Sie feststellen, dass setting/writing ein Wert eines EMS-Geräts keine Wirkung zeigt, stellen Sie in der WebUI die Systemprotokollstufe auf „DEBUG“ ein und wiederholen Sie den Vorgang. Achten Sie dabei auf etwaige Fehler oder Warnungen im Systemprotokoll. Für eine gründlichere Analyse verwenden Sie [Console](Console) zusammen mit [admin rights](Console#admin-rights), geben Sie `log debug` ein und wiederholen Sie anschließend den Vorgang mit dem Befehl `call`. Veröffentlichen Sie die Ausgabe in einem neuen GitHub-Issue, wie in [Support Section](Support) beschrieben.

Hinweis: Bei einigen Systemen, an die beispielsweise ein Gateway oder ein Controller angeschlossen ist, werden alle Änderungen zurückgesetzt oder überschrieben. Dies ist lediglich das Verhalten der anderen Master-Controller, und wir können daran leider nicht viel ändern.

### Das Ändern eines Werts funktioniert zunächst, doch anschließend wird der Wert wieder auf seinen ursprünglichen Wert zurückgesetzt.

In bestimmten Situationen kann es vorkommen, dass EMS-Änderungen von einem anderen angeschlossenen EMS-Gerät überschrieben oder ignoriert werden. Dies ist beispielsweise der Fall, wenn `heatingactivated` zum Ausschalten der Heizung verwendet wird. Eine Lösung hierfür besteht darin, `boiler/heatingoff` zu aktivieren. EMS-ESP sendet dann jede Minute den Wert 0 als Vorlauftemperatur. Siehe [Force Heating Off](Special-Functions#force-heating-off).

Bestimmte Heizkessel mit manueller Temperatureinstellung knobs/dials setzen alle EMS-ESP-Einstellungen außer Kraft. Um einen Temperaturwert über EMS-ESP zu ändern, stellen Sie sicher, dass der von Ihnen gesendete Wert niedriger ist als der Wert, auf den der Heizkessel über den Drehregler physisch eingestellt ist. Der Heizkessel stellt sich alle 2 Minuten auf den eingestellten Wert zurück. Verwenden Sie daher den Scheduler von EMS-ESP, um den Temperaturwert automatisch jede Minute zurückzusetzen.

### Von einem bestimmten Gerät werden falsche Werte angezeigt

Sollten Sie feststellen, dass bestimmte Werte entweder in der WebUI, der Konsole oder über MQTT falsch angezeigt werden, helfen Sie uns bitte, diesen Fehler zu beheben, indem Sie ein GitHub-Issue erstellen und dabei den erwarteten Wert angeben. Wenn Sie aufgefordert werden, Debug-Informationen bereitzustellen, gehen Sie zu [Console](Console), stellen Sie sicher, dass Sie [admin rights](Console#admin-rights) haben, und geben Sie Folgendes ein:

```sh
ems-esp:# log trace
```

und anschließend entweder ein `read` oder `watch`, z. B. `read 21 2D8`, um alle Daten von HC2 auf einem Mixing MM100 anzuzeigen.

## Temperatursensoren \{#temperature-sensors\}

### Ungewöhnliche Sensorwerte

Sollten Sie ungewöhnliche Messwerte des Dallas-Sensors feststellen (extrem niedrige Temperaturen, plötzliche Messwertsprünge usw.), überprüfen Sie bitte Folgendes:

- Verkabelung zum JST-Stecker am Gateway.
- Dass Sie den für Ihre Anwendung geeigneten Stromversorgungsmodus gewählt haben: parasitär oder nicht-parasitär
- Ob eine Stromversorgung über USB das Problem behebt (unter [wiki](https://bbqkees-electronics.nl/wiki/) wird erklärt, wie Sie die USB-Stromversorgung für Ihr Gateway-Modell to/from umschalten können). Sollte dies der Fall sein, könnte dies auf ein Problem mit der Stromversorgung des Gateways über die BUS- oder Service-Anschlüsse hindeuten.

## MQTT

### Nachrichten werden nicht immer über MQTT empfangen

Wenn Sie feststellen, dass MQTT-Nachrichten nicht beim MQTT-Server broker/server ankommen, versuchen Sie Folgendes:

- Überprüfen Sie die EMS-ESP-Protokolle auf Fehler. Wenn „Low Memory“-Fehler angezeigt werden, lesen Sie [It may be memory related](#das-könnte-mit-dem-arbeitsspeicher-zusammenhängen), um zu erfahren, wie Sie den Speicherverbrauch reduzieren können.
- Überprüfen Sie den MQTT-Broker auf Fehler. Möglicherweise haben Sie falsche Anmeldedaten oder doppelte Client-IDs, was zu einem Verbindungskonflikt führt.
- Stellen Sie die Protokollierungsstufe des EMS-ESP-Systems auf „ALL“ ein (über das Web oder die Konsole) und überwachen Sie den Datenverkehr
- Verwenden Sie [Console](Console) zusammen mit [admin rights](Console#admin-rights), um eine Veröffentlichung zu erzwingen, und beobachten Sie, was passiert: `log debug`, dann `call system publish`
- Erhöhen Sie die **Veröffentlichungsintervalle** unter **Einstellungen > MQTT**. Möglicherweise gibt es zu viele Nachrichten und die Warteschlange ist überlastet.
- Sollte es dennoch nicht funktionieren, starten Sie eine lokale Instanz des MQTT-Brokers „mosquitto“ und überwachen Sie die Ausgabe etwa wie folgt:
  - Laden Sie die neueste Version von Mosquitto von `https://mosquitto.org/download/` herunter
  - Erstellen Sie eine neue `mosquitto.conf`-Datei oder aktualisieren Sie eine bestehende mit folgendem Befehl:

  ```yaml
  listener 1883
  allow_anonymous true
  ```

  - Führen Sie das Programm mit dem Schalter -v aus, damit alle ausführlichen Meldungen angezeigt werden, z. B. unter Windows:

  ```txt
  "C:\Program Files\mosquitto\mosquitto.exe" -v -c "C:\Program Files\mosquitto\mosquitto.conf"
  ```

  Bitte beachten Sie, dass die Verwendung von „allow_anonymous“ mit dem Wert „true“ in Produktionsumgebungen nicht empfohlen wird.

### Über MQTT gesendete Befehle funktionieren nicht

Von 3.10.0:

- Befehle, die mit dem Flag „retain“ veröffentlicht wurden, werden ignoriert. Im Protokoll wird `Ignoring retained command` angezeigt. Veröffentlichen Sie sie ohne das Flag „retain“.
- Systembefehle, wie z. B. ein Neustart, sind standardmäßig deaktiviert. Passen Sie die Einstellung **Über MQTT empfangene Befehle** unter **Einstellungen > MQTT** an, falls Sie diese benötigen. Siehe [Securing](Securing).

Verwenden Sie [Console](Console) zusammen mit [admin rights](Console#admin-rights), um die Befehle manuell zu testen, wobei die Protokollierung aktiviert ist. Wenn beispielsweise die Änderung der Thermostattemperatur nicht funktioniert, versuchen Sie Folgendes:

```sh
ems-esp:# log debug
ems-esp:# call thermostat seltemp 15
```

Die Konsole zeigt dann an, welche Telegramme gesendet werden, sowie eventuelle Fehler. Wenn Fehler auftreten, erstellen Sie bitte ein GitHub-Issue (siehe [Support](Support)).

### Die Integration mit Home Assistant funktioniert nicht mehr, wenn der MQTT-Broker neu gestartet wird

Die Integration mit Home Assistant nutzt MQTT Discovery, bei dem es sich um „beibehaltene“ Themen im MQTT-Broker handelt. Wenn der MQTT-Dienst beendet und neu gestartet wird und der MQTT-Server die Themen nicht in einer Datenbank speichert, gehen diese Nachrichten natürlich verloren und die Integration mit Home Assistant wird aufgehoben. Um dies zu beheben, sollten Sie Ihren MQTT-Dienst mit einer Persistenzfunktion ausstatten. Bei Verwendung von Mosquitto würde eine `.conf`-Datei beispielsweise wie folgt aussehen:

```
listener 1883
allow_anonymous false
persistence true
persistence_location /mosquitto/data/
log_dest file /mosquitto/log/mosquitto.log
```

Weitere Informationen hierzu finden Sie unter [this article](https://pagefault.blog/2020/02/05/how-to-set-up-persistent-storage-for-mosquitto-mqtt-broker).

Eine Alternative ohne Persistenz auf dem MQTT-Server besteht darin, EMS-ESP die Home-Assistant-Themen erneut veröffentlichen zu lassen. Dies geschieht jedes Mal, wenn eine Verbindung zum Broker hergestellt wird. Um dies selbst zu tun, geben Sie `call system publish ha` in den [Console](Console) ein.

## API

### Anrufe an /api werden abgelehnt

Ab 3.10.0 ist für jeden Aufruf von `/api` ein API-Schlüssel erforderlich, auch zum Auslesen von Werten. Erstellen Sie einen solchen unter **Einstellungen > Sicherheit > API-Schlüssel** und übermitteln Sie ihn im `Authorization`-Header. Siehe [Commands](Commands#http) und [Upgrading](Upgrading#home-assistant) für Home Assistant.

Eine Webseite unter einer anderen Adresse, wie beispielsweise Ihr eigenes Dashboard, benötigt ebenfalls [CORS](Configuring#dienstleistungen).

## Home Assistant

### HA zeigt Fehler wie _„Nachricht zu einem ungültigen Discovery-Thema empfangen“_ oder _„Warnung bezüglich einer Vorlagenvariablen: ‚dict-Objekt‘ hat kein Attribut...“_ an.

Dies kann passieren, wenn Sie ein Upgrade von einer früheren EMS-ESP-Version durchführen und sich möglicherweise einige der Namen der Geräteentitäten geändert haben. Verwenden Sie ein Tool wie MQTTExplorer, um alle `homeassistant/*/ems-esp/*`-Themen aus Ihrem MQTT-Broker zu entfernen, und starten Sie EMS-ESP neu.

### HA enthält doppelte Entitäten, denen das Präfix \_2 vorangestellt ist

Siehe die Lösung von swa72 [here](https://github.com/swa72/home-assistant/blob/main/README-mqtt.md).

### HA hat die Namen meiner Entitäten durcheinandergebracht

Das passiert, wenn HA Änderungen an MQTT Discovery vornimmt. Es gibt ein praktisches Tool namens [homeassistant-entity-renamer](https://github.com/saladpanda/homeassistant-entity-renamer), das Ihnen dabei helfen kann, das Problem zu beheben.

## Spezifische EMS-Einstellungen

### Thermostat Date/Time

EMS-ESP kann die Uhrzeit des Thermostats korrekt halten. Aktivieren Sie NTP und **stellen Sie die Uhr des Thermostats ein** unter **Einstellungen > NTP**. Ab 3.10.0 ist diese Funktion bei Neuinstallationen standardmäßig deaktiviert. EMS-ESP korrigiert dann die Uhrzeit, wenn die Abweichung mehr als 15 Sekunden beträgt.

Um die Uhr selbst einzustellen, schreiben Sie einen Wert in `thermostat/datetime`:

```
NTP
dd.mm.yyyy-hh:mm
dd.mm.yyyy-hh:mm:ss
dd.mm.yyyy-hh:mm:ss-day(0-6)-dst(0/1)
```

- `NTP` verwendet die Zeitangabe von EMS-ESP.
- Wenn Sie den Wochentag und die Sommerzeit weglassen, berechnet EMS-ESP diese automatisch. Wenn Sie den Wochentag eingeben, entspricht Montag der Zahl 0 und Sonntag der Zahl 6.
- Die Sommerzeit sollte mit der Einstellung an Ihrem Thermostat übereinstimmen.
