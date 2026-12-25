---
id: Commands
title: Commands and API Reference
description: Complete command reference for controlling EMS-ESP via Console, MQTT, and REST API
---

# Befehle

EMS-ESP verfügt über eine Befehls-API, mit der Werte von EMS-Geräten gelesen und geschrieben sowie Befehle ausgeführt werden können.

Es gibt drei Möglichkeiten, Befehle zu senden:

- über den [**Console**](#konsole) per Telnet oder seriell
- über [**HTTP**](#http) mithilfe von RESTful-API-Aufrufen
- über [**MQTT**](#mqtt) über Themen und deren Inhalte

## Begriffsbestimmungen

:::info[Wichtige Definitionen]

- `<device>` ist die Kurzbezeichnung. Sie kann lauten:
  - ein EMS-Gerät: `boiler` `thermostat` `mixer` `solar` `heatpump` `heatsource` `ventilation` `gateway` `switch` `water` `pool` `connect` `alert` `extension`
  - `system` für EMS-ESP selbst
  - `temperaturesensor` für die Temperatursensoren in Dallas
  - `analogsensor` für [analog sensors](Sensors)
  - `custom` für [Custom Entities](Custom-Entities)
  - `scheduler`, `commands`, `profiles` und `price` für [Scheduler](Scheduler), Ihre eigenen Befehle, [Profiles](Profiles) und [Spot Price](Spot-Price)
- `<command>` ist der Name entweder von
  - ein allgemeiner Befehl oder
  - eine EMS-Geräteentität, auch als `<entity>` bezeichnet. Eine vollständige Liste finden Sie auf der Seite [Supported Devices](All-Entities)
- `<id>` ist ein optionaler Bezeichner und hat je nach Kontext unterschiedliche Bedeutungen
- `<circuit>` ist optional und dient zur Auswahl eines Kreises des Geräts: `hc1` bis `hc8` (Heizung), `dhw1` bis `dhw10` (Warmwasser), `hs1` bis `hs16` (Wärmequelle), `ahs1` (alternative Wärmequelle) oder `src1` bis `src16` (Quelle). Es steht vor der Entität, zum Beispiel `hc2/seltemp`
- `<data>` ist der zu schreibende Wert. Es handelt sich dabei entweder um einen einzelnen Wert (Ganzzahl, Gleitkommazahl, Zeichenkette oder Boolescher Wert) oder um ein JSON-Objekt mit folgenden Schlüsseln:
  - **„cmd“** ist das `<command>`. Du kannst auch **„entity“** verwenden.
  - **„value“** ist der Wert: ein Text in Anführungszeichen, eine Zahl oder ein logischer Wert. Sie können auch **„data“** verwenden.
  - **„hc“**, **„dhw“**, **„hs“**, **„ahs“** und **„src“** enthalten die Nummer des Schaltkreises, zum Beispiel `"hc":2`. Eine Nummer außerhalb dieses Bereichs wird abgelehnt. Der alte Schlüssel `"wwc"` wird ignoriert, verwenden Sie daher `"dhw"`
  - **„id“** ist das `<id>`

- Ein boolescher Wert kann in vielen Formen geschrieben werden:
  - Wahr: „TRUE“, „ja“, wahr, „true“, „on“, 1
  - Falsch: „FALSE“, „no“, false, „false“, „off“, 0
- Der API-Schlüssel dient zur Authentifizierung von HTTP-Anfragen. Erstellen Sie einen solchen Schlüssel auf der Seite `Settings->Security->API Keys` der WebUI: Ein „Lese“-Schlüssel ermöglicht das Auslesen von Werten und das Ausführen von Befehlen, die auch Gäste ausführen dürfen; ein „Lese- und Schreib“-Schlüssel ermöglicht darüber hinaus das Ändern von Werten und Einstellungen. Senden Sie ihn im HTTP-Header als `"Authorization: Bearer {API_KEY}"`. Ab 3.10.0 ist er für jeden Aufruf von `/api` erforderlich, auch für Lesevorgänge.

:::

## Konsole

- Befehle können mit dem Befehl `call` ausgeführt werden
- Sie müssen Administrator sein, um den Befehl `call` verwenden zu können. Melden Sie sich bei Telnet als Administrator an. Geben Sie auf der seriellen Konsole zunächst `su` ein. Siehe [Admin Rights](Console#admin-rights)
- Eine Liste aller verfügbaren Befehle finden Sie unter `show commands`
- Die Syntax lautet `call <device> <command> [data] [id]`
- Eine vollständige Liste der Befehle finden Sie unter `call <device> commands`

Weitere Informationen zur Verwendung der Telnet-Konsole finden Sie im Abschnitt [**Console**](Console).

## HTTP

Zu beachten:

- Die REST-API folgt dem [OpenAPI Specification](https://github.com/OAI/OpenAPI-Specification)
- Der URL-Pfad beginnt immer mit `http://<hostname>/api/`
- `<hostname>` ist entweder eine IP-Adresse oder der mDNS-Name, dessen Standardwert `ems-esp.local` ist
- Für jeden Aufruf ist ein API-Schlüssel erforderlich, der in der Web-Benutzeroberfläche unter „Sicherheit“ → „API-Schlüssel“ erstellt wird und im HTTP-Header wie `"Authorization: Bearer {API_KEY}"` angegeben werden muss. Aufrufe ohne diesen Schlüssel führen zu einem HTTP-Fehler 401. Zum Ändern von Werten oder Einstellungen ist ein Schlüssel mit „Lese- und Schreibzugriff“ erforderlich.
- Um einen Wert in einem Browser anzuzeigen, öffnen Sie dessen Adresse, zum Beispiel `http://ems-esp.local/api/boiler/curflowtemp`, und melden Sie sich mit Ihrem EMS-ESP-Benutzernamen und -Passwort an, wenn der Browser Sie dazu auffordert. Dabei werden lediglich Werte ausgelesen, auch für Administratoren. Tools, die nur einen Benutzernamen und ein Passwort unterstützen, können einen API-Schlüssel als Passwort verwenden, unabhängig vom Benutzernamen, zum Beispiel `http://user:emsesp_...@ems-esp.local/api/boiler`. Der Schlüssel behält dort seine Berechtigungen, außer im Browser, wo er nur Lesezugriff hat.
- Bei HTTP-POST-Befehlen kann ein HTTP-Body erforderlich sein. Dieser kann entweder als Klartext oder als JSON-Objekt `<data>` vorliegen; in beiden Fällen muss der Content-Type-Header auf `application/json` gesetzt sein.
- EMS-ESP selbst unterstützt nur HTTP, nicht HTTPS
- Eine vollständige Liste der Befehle finden Sie unter `http://<hostname>/api/<device>/commands`
- Die alten GET-Aufrufe im v2-Stil funktionieren weiterhin: `http://<hostname>/api?device=<device>&cmd=<cmd>&data=<value>&id=<id>`. Dies ist die einzige Möglichkeit, einen Wert per GET zu übermitteln.

In den folgenden Tabellen bedeutet **Lesen**, dass jeder API-Schlüssel funktioniert. **Lesen und Schreiben** bedeutet, dass der Schlüssel über die entsprechenden Zugriffsrechte verfügen muss.

Wenn ein Aufruf fehlschlägt, gibt der HTTP-Status Aufschluss über den Grund. In den meisten Fällen enthält die Antwort außerdem einen `message`:

| Status | Bedeutung |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| `400`  | Der Wert oder Befehl ist ungültig, beispielsweise eine Zahl außerhalb des Bereichs der Entität |
| `401`  | Es liegt kein gültiger API-Schlüssel vor, oder der Schlüssel verfügt nur über „Lesezugriff“ |
| `403`  | Der Aufruf erfolgte von einer Webseite unter einer anderen Adresse. Erlauben Sie dies in den Netzwerkeinstellungen mit [CORS](Configuring) |
| `404`  | Das Gerät oder die Entität existiert nicht oder hat noch keinen Wert |
| `429`  | Zu viele Schreibvorgänge. Siehe [Limit how often values are written](Securing#limit-how-often-values-are-written) |

Wenn Sie denselben Wert innerhalb einer Minute erneut in dieselbe Entität schreiben, überspringt EMS-ESP diesen Vorgang, sofern das Gerät diesen Wert noch enthält. Sie erhalten weiterhin den Status 200.

### Lesen und Schreiben von EMS-Geräteinformationen

Der URL-Pfad lautet `http://<hostname>/api/<device>/`

| Endpunkt | HTTP-Methode | Aktion | API-Schlüssel | Post-Inhalt |
| -------------------- | ----------- | -------------------------------------------------------------- | -------------- | --------- |
| `info` | `GET` | gibt alle Werte mit ihren vollständigen Namen aus | Lesen | |
| leer oder `values`    | `GET` | gibt alle Werte mit ihren Kurznamen aus | Lesen | |
| `commands` | `GET` | listet die verfügbaren Befehle auf | Lesen | |
| `entities` | `GET` | listet alle aktivierten Entitäten auf | Lesen | |
| `metrics` | `GET` | gibt die Werte für [Prometheus](Prometheus) aus | Lesen | |
| `<entity>` | `GET` | gibt die Details einer Entität aus | Lesen | |
| `<entity>/value`     | `GET` | gibt nur den Wert einer Entität aus | Lesen | |
| `<circuit>/<entity>` | `GET` | dasselbe gilt für eine bestimmte Schaltung, zum Beispiel `hc2/seltemp`     | Lesen | |
| `<entity>` | `POST` | ändert den Wert einer Entität | Lesen und Schreiben | `<data>`  |
| `<circuit>/<entity>` | `POST` | dasselbe gilt für eine bestimmte Schaltung | Lesen und Schreiben | `<data>`  |

Beispiele:

| URL | Beitragstext | Aktion |
| ------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `http://ems-esp.local/api/thermostat/seltemp`     | `22` | legt die gewählte Raumtemperatur des Hauptthermostats für Heizkreis 1 fest |
| `http://ems-esp.local/api/thermostat/hc2/seltemp` | `{"data":22}` | legt die gewählte Raumtemperatur des Hauptthermostats für Heizkreis 2 fest |
| `http://ems-esp.local/api/thermostat/mode` | `'auto'` | stellt den Thermostatmodus für Heizkreis 1 auf „Auto“ ein |
| `http://ems-esp.local/api/thermostat` | `{"cmd":"mode", "data":"auto"}` | stellt den Thermostatmodus für Heizkreis 1 auf „Auto“ ein |
| `http://ems-esp.local/api/thermostat` | `{"cmd":"seltemp", "data":23, "hc":3}` | stellt die ausgewählte Raumtemperatur für den Heizkreis 3 auf 23 Grad ein |
| `http://ems-esp.local/api/thermostat/hc2` | `{"cmd":"seltemp", "data":20.5}` | stellt die ausgewählte Raumtemperatur für den Heizkreis 2 auf 20,5 Grad ein |
| `http://ems-esp.local/api` | `{"device":"thermostat", "cmd":"seltemp", "data":23, "hc":3}` | legt die gewählte Raumtemperatur des Hauptthermostats für Heizkreis 3 fest |

### Abrufen und Schreiben von benutzerdefinierten Entitäten

Der URL-Pfad lautet `http://<hostname>/api/custom/`

| Endpunkt | HTTP-Methode | Aktion | API-Schlüssel | Post-Inhalt |
| -------------------- | ----------- | -------------------------------------------------------- | -------------- | --------- |
| leer oder `info` | `GET` | gibt alle benutzerdefinierten Entitäten und deren Werte aus | Lesen | |
| `commands` | `GET` | listet die verfügbaren Befehle für benutzerdefinierte Entitäten auf | Lesen | |
| `<name>` | `GET` | gibt die Details einer benutzerdefinierten Entität aus | Lesen | |
| `<name>/<attribute>` | `GET` | gibt ein Attribut einer benutzerdefinierten Entität aus | Lesen | |
| `<name>` | `POST` | ändert den Wert einer benutzerdefinierten Entität | Lesen und Schreiben | `<data>`  |

### Abrufen von Informationen zum Temperatursensor

Der URL-Pfad lautet `http://<hostname>/api/temperaturesensor/`

| Endpunkt | HTTP-Methode | Aktion | API-Schlüssel |
| -------------- | ----------- | ------------------------------------------------------ | ------- |
| leer | `GET` | gibt die Namen und Messwerte der Sensoren aus | Lesen    |
| `info` | `GET` | gibt alle Details der Sensoren aus | Lesen    |
| `<name>` | `GET` | gibt die Details eines Sensors aus | Lesen    |
| `<name>/value` | `GET` | gibt nur den Wert eines Sensors aus | Lesen    |

### Steuerung der analogen Sensoren

Der URL-Pfad lautet `http://<hostname>/api/analogsensor/`

| Endpunkt   | HTTP-Methode | Aktion | API-Schlüssel | Post-Body |
| ---------- | ----------- | ------------------------------------------------------------------------- | -------------- | ------------------------------ |
| leer | `GET` | gibt die Namen und Messwerte der Sensoren aus | Lesen | |
| `info`     | `GET` | gibt alle Details der Sensoren aus | Lesen | |
| `<name>`   | `GET` | gibt die Details eines Sensors aus | Lesen | |
| `commands` | `GET` | listet die verfügbaren Befehle auf | Lesen | |
| `setvalue` | `POST` | legt einen Zähler oder eine Ausgabe fest. Bei einem Zähler bewirkt ein vorangestelltes `+` oder `-` eine Addition oder Subtraktion | Lesen und Schreiben | `{"value":<val>, "id":<gpio>}` |
| `<name>`   | `POST` | dasselbe, unter Verwendung des Sensornamens | Lesen und Schreiben | `{"value":<val>}` |

### Befehle, Profile, Zeitplaner und Spotpreis

Der URL-Pfad lautet `http://<hostname>/api/`, gefolgt vom Endpunkt

| Endpunkt | HTTP-Methode     | Aktion | API-Schlüssel | Post-Body |
| ------------------ | --------------- | ------------------------------------------------------------------------- | -------------- | -------------------------- |
| `commands` | `GET` | gibt Ihre Befehle und deren Werte aus | Lesen und Schreiben | |
| `commands/<name>`  | `GET` oder `POST` | **führt** den Befehl aus, entweder mit dem gespeicherten Wert oder mit dem von Ihnen übermittelten Wert | Lesen und Schreiben | `<data>`, optional |
| `profiles` | `GET` | gibt Ihre Profile und deren Anzahl an Schritten aus | Lesen | |
| `profiles/info`    | `GET` | zeigt die Details Ihrer Profile an | Lesen | |
| `profiles/<name>`  | `GET` oder `POST` | **unterstützt** das Profil | Lesen und Schreiben | |
| `scheduler` | `GET` | gibt die Termine aus und zeigt an, ob sie aktiv sind | Lesen | |
| `scheduler/<name>` | `POST` | Schaltet einen Zeitplan ein oder aus | Lesen und Schreiben | `<bool>` |
| `price` | `GET` | gibt die Spotpreiswerte aus | Lesen | |

Eine „Read“-Taste kann auch einen Befehl oder ein Profil ausführen, bei dem die Option „Gäste dürfen ausführen“ aktiviert ist. Sie kann jedoch keinen eigenen Wert an einen Befehl senden.

### Systembefehle

Der URL-Pfad lautet `http://<hostname>/api/system/`

| Endpunkt | HTTP-Methode     | Aktion | API-Schlüssel | Post-Body |
| ------------------------ | --------------- | ---------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------- |
| leer, `info` oder `values` | `GET` | gibt die Systeminformationen aus | Lesen | |
| `commands` | `GET` | listet die verfügbaren Systembefehle auf | Lesen | |
| `entities` | `GET` | gibt die Details aller Systemwerte aus | Lesen | |
| `metrics` | `GET` | gibt die Systemwerte für [Prometheus](Prometheus) aus | Lesen | |
| `response` | `GET` | gibt die letzte Antwort aus, zum Beispiel an `read` | Lesen | |
| `history` | `GET` oder `POST` | gibt [Energy History](Energy-History) aus, nach Tag oder Monat | Lesen | `day` oder `month`, optional |
| `history` | `POST` | lässt einen Tag aus dem Energieverlauf aus oder fügt ihn wieder ein oder löscht den gesamten Verlauf | Lesen und Schreiben | `exclude <yyyymmdd>` oder `reset` |
| `message` | `POST` | sendet eine Nachricht an das Protokoll und an MQTT. Es kann sich auch um eine Berechnung handeln, wie im [Scheduler](Scheduler)  | Lesen | `".."` oder `{"value":"system/settings/locale"}` |
| `publish` | `GET` oder `POST` | überträgt alle Werte an MQTT, alle Werte und die Home Assistant-Konfiguration (`ha`) oder ein Gerät  | Lesen | `ha` oder `<device>`, optional |
| `watch` | `POST` | überwacht eingehende Telegramme | Lesen | `on`, `off`, `raw` oder `<type ID (hex)>` |
| `fetch` | `GET` oder `POST` | liest alle Werte erneut von den EMS-Geräten aus oder nur die eines Geräts | Lesen und Schreiben | `boiler`, `thermostat`, `solar` oder `mixer`, optional |
| `read` | `POST` | liest ein Telegramm von einem EMS-Gerät. Die IDs sind im Hexadezimalformat angegeben, der Offset und die Länge sind dezimal | Lesen und Schreiben | `<device ID> <type ID> [offset] [length]` |
| `send` | `POST` | sendet ein Telegramm an den EMS-Bus | Lesen und Schreiben | `"XX XX...XX"` |
| `txpause` | `POST` | unterbricht (`on`) oder setzt (`off`) die Übertragung an den EMS-Bus fort | Lesen und Schreiben | `<bool>` |
| `sendmail` | `POST` | versendet eine E-Mail. Was Sie weglassen, wird aus den E-Mail-Einstellungen übernommen. Nicht auf 4-MB-Platinen ohne PSRAM    | Lesen und Schreiben | `{"to":"..", "from":"..", "subject":"..", "body":".."}` |
| `led` | `POST` | lässt die LED blinken, siehe unten | Lesen und Schreiben | `[color]:[pattern]` |
| `restart` | `GET` | EMS-ESP neu starten | Lesen und Schreiben | |
| `coredump` | `GET` | löscht das [crash dump](Crashes) | Lesen und Schreiben | |
| `format` | `GET` | **Setzt EMS-ESP auf die Werkseinstellungen zurück und löscht alle Ihre Einstellungen**, ohne vorher zu fragen | Lesen und Schreiben | |
| `mqtt/enabled` | `POST` | MQTT ein- oder ausschalten | Lesen und Schreiben | `<bool>` |
| `ap/enabled` | `POST` | schaltet den Zugangspunkt ein oder aus | Lesen und Schreiben | `<bool>` |
| `ntp/enabled` | `POST` | NTP ein- oder ausschalten | Lesen und Schreiben | `<bool>` |
| `syslog/enabled` | `POST` | Syslog ein- oder ausschalten | Lesen und Schreiben | `<bool>` |
| `settings/analogenabled` | `POST` | schaltet die analogen Sensoren ein oder aus | Lesen und Schreiben | `<bool>` |
| `settings/hideled` | `POST` | Blendet die LED aus oder ein | Lesen und Schreiben | `<bool>` |
| `settings/showeralert`   | `POST` | schaltet den Duschalarm ein oder aus | Lesen und Schreiben | `<bool>` |
| `settings/showertimer`   | `POST` | schaltet den Dusch-Timer ein oder aus | Lesen und Schreiben | `<bool>` |

Für `led` lautet die Farbe `white`, `red`, `green`, `blue`, `yellow`, `orange`, `cyan` oder `pink`. Das Muster für die Anzahl der Blinksignale lautet `blink1`, `blink2` oder `blink3`, zum Beispiel `red:blink2`. Die Muster `rgb` und `cpc` haben ihre eigenen Farben, verwenden Sie sie daher ohne Angabe einer Farbe.

### Beispiele

:::tip
In diesen Beispielen lautet die URL `http://ems-esp.local/api/`, passen Sie diese jedoch an Ihren tatsächlichen Hostnamen an. Ändern Sie außerdem den API-Schlüssel wie im Abschnitt [Definitions](#begriffsbestimmungen) beschrieben in Ihren eigenen.
:::

#### ...über die Befehlszeile

```bash
# GETs need an API key too, a "Read" key is enough
% curl http://ems-esp.local/api/thermostat/seltemp -H 'Authorization: Bearer emsesp_...'

# POSTs (with -d) that change a value need a "Read and Write" key
% curl http://ems-esp.local/api/thermostat/seltemp \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer emsesp_...' \
  -d '{ "value" : 22.5 }'

# GET to restart EMS-ESP, needs a "Read and Write" key
curl http://ems-esp.local/api/system/restart -H 'Authorization: Bearer emsesp_...'

# This example will get the system info, via a GET request
curl -X GET -H "Authorization: Bearer ${emsesp_token}" ${emsesp_url}/api/system/info

# This example will read type ID 1 from device ID 8 (both in hex)
curl -X POST \
    -H "Authorization: Bearer ${emsesp_token}" \
    -H "Content-Type: application/json" \
    -d '{"data":"8 1"}' \
    ${emsesp_url}/api/system/read
```

#### … mithilfe eines Python-Skripts

```python
import requests
import json

url = "http://ems-esp.local/api/thermostat/seltemp"
token = "emsesp_..."  # a "Read and Write" API key
body = json.dumps({ "value": 22.5 })
headers = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token }

response = requests.post(url, headers=headers, data=body)

print(response.json())
```

## MQTT

MQTT verwendet dasselbe Format wie die API, allerdings mit einigen Unterschieden. Beim **Topic** wird `<hostname>` durch den in den Einstellungen definierten MQTT-Basennamen ersetzt (Standard ist `ems-esp`). Das `<device>` folgt denselben Namen, wie sie oben auf dieser Seite aufgeführt sind. Zum Beispiel `ems-esp/thermostat/<entity>` oder `ems-esp/custom/<name>`.

Die MQTT-**Nutzlast** entspricht dem oben beschriebenen und in der API verwendeten `<data>` und kann ein JSON-Objekt oder eine Zeichenkette sein.

In den MQTT-Einstellungen kann unter „Über MQTT empfangene Befehle“ Folgendes festgelegt werden: „Aus, nur Werte lesen“, „Werte ändern und Befehle ausführen“ (Standardeinstellung) oder „Alles, auch Systembefehle“. Befehle wie `system/send` oder `system/restart` erfordern die Einstellung „Alles, auch Systembefehle“. Ein Werksreset (`system/format`) und das Löschen des Absturz-Dumps (`system/coredump`) werden über MQTT niemals akzeptiert. Veröffentlichen Sie Befehle ohne das Retain-Flag; gespeicherte Befehle werden ignoriert.

Um das Ergebnis eines Befehls zu erhalten, aktivieren Sie in den MQTT-Einstellungen die Option **Befehlsausgabe an ein `response`-Topic veröffentlichen**. Diese Option ist standardmäßig deaktiviert. EMS-ESP veröffentlicht dann Werte, Antworten und Fehler an das Topic `ems-esp/response`.

Beispiele:

| Thema | Nutzdaten | Aktion |
| ------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------- |
| `ems-esp/system/send` | `XX XX...XX` | Ems-Befehl im Rohformat senden (erfordert „Alles, auch Systembefehle“) |
| `ems-esp/thermostat/seltemp`    | | ruft die Details von seltemp ab und veröffentlicht sie in `ems-esp/response`, sofern diese Option aktiviert ist   |
| `ems-esp/thermostat/seltemp`    | `23` | Die ausgewählte Solltemperatur am Hauptthermostat „hc1“ auf 23 Grad ändern |
| `ems-esp/thermostat/mode` | `auto` | stellt den Thermostatmodus für hc1 auf „Auto“ ein |
| `ems-esp/thermostat` | `{"cmd":"mode","value":"heat","hc":1}` | stellt den Thermostatmodus für hc1 auf „Heizen“ ein |
| `ems-esp/custom/myCustomEntity` | `7` | legt den Wert der benutzerdefinierten EMS-ESP-Entität namens `myCustomEntity` auf 7 fest |

### Befehle zum Veröffentlichen

EMS-ESP überwacht die Themen der von ihm gefundenen EMS-Geräte, zum Beispiel `boiler` und `thermostat`, sowie die der anderen oben aufgeführten [devices](#begriffsbestimmungen).

Befehle können über diese MQTT-Themen im folgenden Payload-Format an EMS-ESP gesendet werden:

```json
{"cmd":"<cmd>", "data":<data>, "id":<n>}
```

wobei

- `cmd` ist einer der Befehle auf dieser Seite und **_muss_** als Zeichenkette in Anführungszeichen gesetzt werden. Anstelle von `cmd` kann auch der Schlüssel `entity` verwendet werden.
- `data` (oder `value`) enthält den Wert für den Befehl und kann entweder eine Zeichenkette oder ein numerischer Wert sein.
- `id` ist eine allgemeine Nummer. Verwenden Sie für eine Schaltung stattdessen `hc`, `dhw`, `hs`, `ahs` oder `src`, zum Beispiel `"hc":2`.

Noch ein paar Beispiele:

| Thema | Nutzdaten | Aktion |
| --------------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| `ems-esp/boiler` | `{"cmd":"heatingactivated", "data":"on"}` | Heizung im Heizkessel einschalten |
| `ems-esp/boiler/heatingactivated` | `{"data":"on"}` | entspricht dem obigen Befehl |
| `ems-esp/boiler` | `{"cmd":"dhw.disinfecting", "data":"on"}` | Warmwasser-Desinfektion im Heizkessel aktivieren |

Überprüfen Sie das Systemprotokoll, um festzustellen, ob EMS-ESP den Befehl angenommen hat.

Der erste Befehl in der obigen Tabelle war gültig und wurde daher akzeptiert:\
Thema:`ems-esp/boiler` Command/payload: `{"cmd":"heatingactivated", "data":"on"}`

```
[command] Called command boiler/heatingactivated (heating activated) with value on (by mqtt)
```

Ein Befehl für etwas, das nicht existiert, wird nicht akzeptiert. EMS-ESP schreibt den Grund in das Protokoll:\
Thema:`ems-esp/boiler` Command/payload: `{"cmd":"bogus", "data":"on"}`

```
[command] Command failed: no 'bogus' in boiler
[mqtt] MQTT command failed with error no 'bogus' in boiler (Not Found)
```

:::note
Mit [MQTT Explorer](https://www.mqtt-explorer.com) lassen sich die MQTT-Befehle ganz einfach testen. Stellen Sie einfach eine Verbindung zum MQTT-Broker her und veröffentlichen Sie die Nutzdaten unter dem entsprechenden Topic.
:::

Jeder Wert hat zudem ein eigenes Thema, wie beispielsweise `ems-esp/boiler/dhw/seltemp` und `ems-esp/thermostat/hc1/daytemp`. Ohne Heizkreis nutzt `ems-esp/thermostat/daytemp` den ersten Heizkreis.

Sie können MQTT auch zum Lesen eines Telegramms verwenden. Dazu müssen in den MQTT-Einstellungen die Optionen „Alles, auch Systembefehle“ und das Thema `response` aktiviert sein. Senden Sie beispielsweise die Nutzlast `{"cmd":"send", "data":"0B 88 19 19 02"}` an `ems-esp/system`. EMS-ESP veröffentlicht daraufhin die Antwort unter dem Thema `ems-esp/response`, zum Beispiel `{"src":"08","dest":"0B","type":"19","offset":"19","data":"7D 00","value":32000}`.
