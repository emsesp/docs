---
id: Scheduler
title: Scheduler
description: Run commands on a schedule, on a change or on a condition, and call other systems over HTTP
---

# Scheduler

Verwenden Sie den Scheduler, um Befehle in bestimmten Intervallen auszuführen. Ein Zeitplan kann anstelle eines Befehls (`"target": "profile"`) auch ein [Profile](Profiles) ausführen. Hier einige Beispiele:

- Stellen Sie die Warmwassertemperatur morgens und abends auf einen höheren Wert ein.
- Führen Sie jede Woche einen regelmäßigen Systemneustart durch (auch wenn das eigentlich nicht nötig sein sollte!), indem Sie `system/restart` in das Befehlsfeld eingeben.
- Sende eine Nachricht an das Protokoll und an MQTT mithilfe des Befehls `system/message`
- Verwendung in Kombination mit einer benutzerdefinierten „ram“-Entität, um Daten über eine andere API wie `{"url":"http://server.tld/path/file", "key":"nameofkey"}` abzurufen und diese als Bedingung im Scheduler zu verwenden
- Daten über einen RESTful-HTTP-POST-Befehl an eine externe API senden, zum Beispiel `{"url":"http://192.168.0.100/cm?cmnd=power"} == {"power":"off"}`
- Dient dazu, ein Home Assistant-Skript oder einen Dienst aufzurufen, wenn eine Bedingung ausgelöst wird, z. B. `{ "url":"http://<ha ip>/api/services/script/my_script", "header":{"authorization":"Bearer <ha key>", "Content-Type":"application/json"} }`

:::warning[Verwendung von HTTPS in Scheduler-Befehlen]
HTTPS wird nur bei den ESP32- und ESP32-S3-Varianten mit PSRAM unterstützt, wenn `url` für die Kommunikation mit einem externen Endpunkt verwendet wird. In diesem Fall wird auf HTTP zurückgegriffen, was möglicherweise zu einer Fehlermeldung führt.
:::

Beim Anlegen eines Scheduler-Eintrags ist das `name` optional, es ist jedoch sinnvoll, einen Namen zu vergeben. So können Sie den Eintrag über einen Befehl (enable/disable) steuern und den Status im MQTT-Thema `scheduler_data` abrufen.

![Web](/media/screenshot/web_scheduler.png)

Der Scheduler kann auch dazu verwendet werden, Werte in regelmäßigen Abständen auf der Grundlage eines Werts einer anderen Entität oder sogar einer benutzerdefinierten Entität (Variablen) festzulegen. Um beispielsweise die Vorlauftemperatur des Heizkessels jede Minute auf der Grundlage einer vom Benutzer verwalteten Entität festzulegen, die extern gesteuert wird (z. B. in Home Assistant), würde dies wie folgt aussehen:

![Web](/media/screenshot/web_scheduler_custom.png)
![Web](/media/screenshot/web_scheduler_flowtemp.png)

## Bedingungen

Der in **Version 3.7** eingeführte Scheduler wurde erweitert und unterstützt nun bedingte Anweisungen und Formeln, die in den Feldern `Command` and/or `Value` für die Typen „Timer“, „On Change“ und „Condition“ verwendet werden können.

Bedingungen unterliegen einer strengen Syntax (siehe unten) und werden alle 10 Sekunden ausgewertet. Die Bedingung wird nur ausgeführt, wenn sich ihr Wert von „falsch“ auf „wahr“ ändert. Dies ist eine leistungsstarke neue Funktion, mit der Sie beispielsweise einen Zeitplan auf der Grundlage einer Bedingung festlegen oder einen Wert basierend auf einer Bedingung setzen können.

Beachten Sie bitte die folgenden Regeln:

- Eine Bedingung muss ein logischer Wert `0` oder `1` sein; die Bedingung ist nur für `1` gleich `true`, ein arithmetisches Ergebnis `1` wird ebenfalls als `true` interpretiert
  Der Befehl „schedule“ wird für `3 > 2, 3 - 2` ausgeführt.
  Der Befehl „schedule“ wird für `3 < 2` und `3 + 2` nicht ausgeführt.
- Leerzeichen sind nicht erforderlich, machen die Formel aber übersichtlicher
- Auf EMS-ESP-Werte wird über `<device>/<entity>` oder `<device>/<entity>/value` zugegriffen. Das `<entity>` kann zusätzliche Präfixe wie `<hc2>` enthalten.
- Bei der Auswertung von booleschen Werten und Aufzählungswerten werden die vom Benutzer festgelegten Einstellungen für das boolesche Format (`0/1`, `off/on`, `OFF/ON` oder `false/true`) und das Enum-Format (value/index) verwendet. Überprüfen Sie den richtigen Wert, bevor Sie einen Zeitplan festlegen, indem Sie die API direkt abfragen. Gehen Sie beispielsweise zu `http://ems-esp.local/api/thermostat`, um zu sehen, ob der Aufbau „mittel“ ist, und erstellen Sie dann die Regel mit `thermostat/building == medium`.
- Zeichenfolgen, die Sonderzeichen enthalten, müssen in Anführungszeichen gesetzt werden, z. B. `boiler/pumpmode == "delta-P2"`, um einen Berechnungsfehler bei „delta minus P2“ zu vermeiden.
- Alle Zeichenfolgen werden in Kleinbuchstaben umgewandelt (vor v3.7.2)
- Befehle, auf die ein Trennzeichen folgt (`/`), müssen in Klammern gesetzt werden, z. B. `(boiler/seltemp)/2`
- Der Befehl „condition“ wird nur ausgeführt, wenn sich die Bedingung von `false` zu `true` ändert. Bleibt die Bedingung wahr, wird der Befehl nicht wiederholt.
- Ein Befehlswert kann auch eine Formel sein
- zulässige Operationen:
  - Arithmetik: `+` `-` `*` `/` `%`
  - Funktionen: `round` `abs` `int` `exp` `log` `sqrt` `pow`, `hex`
  - Logik: `==` `!=` `<=` `>=` `<` `>` `&&` `||`
  - Präfix: `!` (nicht) und `-` (Negation)
  - Bedingte Operationen: `<cond1> ? <expr1> : <expr2>` Beispiele:
    - (vor v3.7.2 zulässig) `<cond> ? 5 + <expr1> : 5 + <expr2>`
    - (zulässig seit v3.7.2) `5 + (<cond> ? <expr1> : <expr2>)` und kaskadierende Bedingungen `<cond1> ? <cond2> ? <expr1> : <expr2> : <cond3> ? <expr3> : <expr4>`

Ein „On Change“-Trigger ist eine Liste von Entitäten im Format `<device>/<entity>`, zum Beispiel `boiler/outdoortemp custom/setpoint`.
Da sich Entitäten niemals gleichzeitig ändern, sind logische Operatoren wie `&&` hier nicht sinnvoll. Beachten Sie, dass die Verwendung von `system` als `<device>` nicht unterstützt wird.

![Web](/media/screenshot/web_conditions_1.png)

![Web](/media/screenshot/web_conditions_2.png)

## HTTP/HTTPS-Anfragen

Das Senden oder Abrufen von Daten über HTTP/HTTPS-Anfragen ist möglich, indem ein JSON-Objekt als Scheduler-Befehl oder -Wert gesendet wird.

Verwenden Sie die Notation `{"url":"<url>", ["header":"<header>"], ["method":"<method>"], ["key":"<key>"], ["keys":"<keys>"]}`,

`url` ist die URL des Endpunkts, von dem Daten abgerufen oder an den Daten gesendet werden sollen, im Format `http://server.tld/path/file`, und ist obligatorisch. Sowohl HTTP als auch HTTPS werden unterstützt.

`header` ist standardmäßig `{"content-type":application/json"}`, wenn der Scheduler `Value` ein JSON-Objekt ist; andernfalls wird der Wert auf `{"content-type":"text/plain"}` gesetzt. Dies kann durch einen benutzerdefinierten Header überschrieben werden oder indem ein Token wie `{"content-type":"application/json", "token":"mytoken"}` in den Header aufgenommen wird.

`method` ist standardmäßig `GET`, kann jedoch mit den Methoden `POST`, `PUT`, `DELETE` oder `PATCH` überschrieben werden. Wenn der Scheduler `Value` ein JSON-Objekt ist, wird er beim Senden der Daten automatisch auf `POST` gesetzt.

Mit `key` und `keys` lassen sich bei der Ausführung einer GET-Anfrage bestimmte JSON-Objekte aus der zurückgegebenen Nutzlast extrahieren.

### Beispiele:

### Die neuesten EMS-ESP-Versionen abrufen und in einem benutzerdefinierten Entitätsfeld speichern

Befehl: `custom/latest_version`
Wert: `{"url":"https://emsesp.org/versions.json"}`

`latest_version` ist der Name der benutzerdefinierten Entität, in der die aktuellste EMS-ESP-Version als RAM-Wert gespeichert wird.

### Den Inhalt einer benutzerdefinierten Entität an den Pushover-Benachrichtigungsdienst senden

Befehl: `{"url":"https://api.pushover.net/1/messages.json"}`
Wert: `{"user":"<user id>", "token":"<token>", "message":custom/<name>}`

Hierbei wird die [Pushover](https://pushover.net)-API verwendet, um eine Nachricht an den Pushover-Benachrichtigungsdienst zu senden.

`<name>` ist der Name der benutzerdefinierten Entität der zu sendenden Nachricht.

### Den Status eines Tasmota-Steckers auslesen (GET)

Wert: `{"url":"http://<tasmota IP>/cm?cmnd=Power", "key":"POWER"}`

### Um zu prüfen, ob ein Tasmota-Stecker ein- oder ausgeschaltet ist (GET)

Wert: `{"url":"http://<tasmota IP>/cm?cmnd=power", "key":"power"} == off`
oder `{"url":"http://<tasmota IP>/cm?cmnd=power"} == {"power":"off"}`

### Den Energiezustand eines Tasmota-Steckers festlegen (GET)

Befehl: `{"url":"http://<tasmota IP>/cm?cmnd=power%20on"}`

### Ein Shelly-Relais einschalten (GET)

Befehl: `{"url":"http://<shelly IP>/relais/0?turn=on"}`
