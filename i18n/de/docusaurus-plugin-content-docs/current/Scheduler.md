---
id: Scheduler
title: Scheduler
description: Run commands on a schedule, on a change or on a condition, and call other systems over HTTP
---

# Terminplaner

Der Scheduler führt einen Befehl oder ein [Profile](Profiles) für Sie aus: zu einem festgelegten Zeitpunkt, in regelmäßigen Abständen, wenn sich ein Wert ändert oder wenn eine Bedingung erfüllt ist. Hier einige Beispiele:

- Stellen Sie die Warmwassertemperatur morgens und abends höher ein.
- die Vorlauftemperatur jede Minute auf der Grundlage eines anderen Werts einstellen
- eine Meldung an das Protokoll und an MQTT senden, wenn etwas passiert
- einen Wert aus einem anderen System abrufen oder einen Smart Plug oder ein Home-Assistant-Skript steuern

Sie finden es unter **Module > Scheduler**. Ab 3.10.0 können nur Administratoren es öffnen und ändern.

## Einen Zeitplan erstellen

Ein Zeitplan enthält den Befehl selbst nicht. Zunächst erstellen Sie einen Befehl und anschließend einen Zeitplan, der diesen ausführt.

### 1. Den Befehl erstellen

Gehen Sie zu **Module > Befehle** und klicken Sie auf **Hinzufügen**.

| Feld | Beispiel | Anmerkungen |
| --- | --- | --- |
| Name | `night_mode` | Bis zu 19 Buchstaben, Ziffern oder `_`. Jeder Name darf nur einmal verwendet werden |
| Befehl | `thermostat/hc1/mode` | Was ausgeführt werden soll: `<device>/<entity>`, ein [system command](Commands#systembefehle) wie beispielsweise `system/restart` oder ein [web request](#httphttps-fordert-http-an) |
| Wert | `night` | Der zu schreibende Wert. Es kann sich auch um ein [formula](#formeln) handeln. Lassen Sie das Feld leer, wenn der Befehl keinen Wert benötigt |
| Gäste können diesen Befehl ausführen | aus | Nur zur manuellen Ausführung oder mit einem „Read“-API-Schlüssel. Ein Zeitplan benötigt ihn nicht (aus 3.10.0) |

Sie können denselben Befehl in mehreren Zeitplänen verwenden und ihn auch selbst über die WebUI, die Konsole, die API oder MQTT ausführen.

Um mehrere Werte gleichzeitig zu schreiben, erstellen Sie stattdessen ein [Profile](Profiles).

### 2. Erstellen Sie den Zeitplan

Gehen Sie zu **Module > Terminplaner** und klicken Sie auf **Hinzufügen**.

| Feld | Anmerkungen |
| --- | --- |
| Typ | Ausführungszeitpunkt: **Zeitplan**, **Timer**, **Bei Änderung** oder **Bedingung**, siehe [below](#types) |
| Ziel | **Befehl** oder **Profil** (aus 3.10.0) und anschließend das auszuführende Element |
| Name | Erforderlich. Maximal 19 Buchstaben, Ziffern oder `_`. Jeder Name darf nur einmal verwendet werden |
| Aktiv | Ein neuer Zeitplan ist deaktiviert, bis Sie diese Option aktivieren |

Speichern Sie Ihre Änderungen auf der Seite, wenn Sie fertig sind.

:::note[Upgrade von Versionen vor 3.9]
Vor Version 3.9 waren der Befehl und der Wert Teil des Zeitplans. Beim Upgrade erstellt EMS-ESP für jeden Zeitplan einen Befehl mit demselben Namen. Der Typ „Sofort“ existiert nicht mehr: Verwenden Sie stattdessen die Schaltfläche „Ausführen“ auf der Seite „Befehle“.
:::

## Wenn ein Zeitplan ausgeführt wird \{#types\}

| Typ | Läufe | Beispiel |
| --- | --- | --- |
| **Zeitplan** | Zu einer beliebigen Uhrzeit an den von Ihnen gewählten Tagen. Ab 3.10.0 können Sie dies auch auf bestimmte Monate und auf einen bestimmten Tag im Monat beschränken | Jeden Montag um `06:30` oder nur am 1. November |
| **Timer** | Immer wieder, mit diesem Abstand in Stunden und Minuten | `00:10` läuft alle 10 Minuten |
| **Bei Änderung** | Wenn sich der Wert einer Entität ändert | `boiler/outdoortemp` |
| **Bedingung** | Wenn ein [condition](#bedingungen) wahr wird | `boiler/outdoortemp < 0` |

Gut zu wissen:

- In der ersten Minute nach dem Start von EMS-ESP läuft nichts.
- Ein **Zeitplan** benötigt die korrekte Uhrzeit, aktivieren Sie daher NTP. Wenn Sie Wochentage und einen Tag des Monats auswählen, müssen beide übereinstimmen.
- Ein **Timer** zählt ab dem Start von EMS-ESP, nicht ab der Uhrzeit. `01:00` wird stündlich ausgeführt, jedoch nicht zur vollen Stunde.
- Ein **Timer** von `00:00` wird nur einmal ausgeführt, etwa eine Minute nach dem Start von EMS-ESP. Wenn der Befehl fehlschlägt, wird er einige Male erneut versucht.
- Ab 3.10.0 überspringt EMS-ESP einen Schreibvorgang, wenn derselbe Wert vor weniger als 55 Sekunden an dieselbe Entität gesendet wurde. Ein Timer von `00:01` ist davon nicht betroffen.

### Über Veränderungen

Geben Sie eine Entität als `<device>/<entity>` ein, zum Beispiel `boiler/outdoortemp`, `thermostat/hc1/seltemp`, `temperaturesensor/<name>`, `analogsensor/<name>` oder `custom/<name>`. Werte von `system` können hier nicht verwendet werden.

:::warning[Nur eine Entität aus 3.8.3]
Ältere Versionen akzeptierten eine Liste von Entitäten. Ab 3.8.3 wird ein Zeitplan mit einer solchen Liste niemals ausgeführt, und Sie erhalten keine entsprechende Meldung. Erstellen Sie stattdessen für jede Entität einen eigenen Zeitplan. Sie können alle denselben Befehl ausführen.
:::

## Einen Zeitplan aktivieren und deaktivieren

Verwenden Sie den Schalter auf der Seite „Scheduler“ oder dessen Namen:

- API: `on` oder `off` an `scheduler/<name>` senden, siehe [Commands](Commands#befehle-profile-zeitplaner-und-spotpreis)
- MQTT: `on` oder `off` an `<base>/scheduler/<name>` senden
- Konsole: `call scheduler <name> off`

Der Status wird im MQTT-Thema `scheduler_data` veröffentlicht. Wenn die [Home Assistant](Home-Assistant)-Erkennung aktiviert ist, fungiert jeder Zeitplan zudem als Schalter in Home Assistant.

## Bedingungen

Alle 10 Sekunden wird eine Bedingung überprüft. Der Befehl wird ausgeführt, sobald das Ergebnis auf „wahr“ wechselt. Solange die Bedingung wahr bleibt, wird der Befehl nicht erneut ausgeführt, sondern erst, nachdem sie zuvor einmal falsch war.

- Das Ergebnis muss genau `1` lauten. Das heißt, bei `3 > 2` und `3 - 2` wird der Befehl ausgeführt, bei `3 < 2` und `3 + 2` hingegen nicht.
- Nach einem Neustart oder nach dem Speichern der Seite „Scheduler“ wird eine Bedingung, die bereits erfüllt ist, erneut ausgeführt.
- Wenn ein Element in der Bedingung nicht vorhanden ist, wird der Befehl nicht ausgeführt.

Einige Beispiele:

- `boiler/outdoortemp < 0`
- `thermostat/building == medium`
- `boiler/pumpmode == "delta-P2"`
- `solar/cylbottomtemp > (temperaturesensor/boiler_backflow + 4) && boiler/outdoortemp < 10`

## Formeln

Sie können Formeln in einer Bedingung und im Wert eines Befehls verwenden. Dieser Befehl legt beispielsweise die Vorlauftemperatur anhand der Außentemperatur und Ihrer eigenen [custom entity](Custom-Entities) `seltemp` fest. Führen Sie ihn mit einem Timer von `00:01` aus:

- Befehl: `boiler/selflowtemp`
- Wert: `(custom/seltemp - boiler/outdoortemp) * 2.8 + 5`

### Entitäten und Text

- Schreibe eine Entität als `<device>/<entity>`, wobei der Schaltkreis, falls vorhanden, vor der Entität steht, zum Beispiel `thermostat/hc2/seltemp`.
- Setze ein Element in Klammern, wenn ein `/` darauf folgt: `(boiler/seltemp)/2`.
- Setze Text in Anführungszeichen, wenn er Leerzeichen, Ziffern oder Satzzeichen enthält: `"delta-P2"`, `"Heating is off!"`. Ein einzelnes Wort wie `medium` benötigt keine Anführungszeichen.
- Bei `==` und `!=` wird die Groß- und Kleinschreibung nicht berücksichtigt.
- On/off-Werte und -Listen entsprechen dem booleschen Format und dem Enum-Format unter **Einstellungen > Anwendung**. Wenn das Format `1/0` lautet, vergleichen Sie es mit `1` und nicht mit `on`. Der [API](Commands#http) zeigt Ihnen den genauen Wert an.

### Betrieb

| Art | Vorgänge |
| --- | --- |
| Arithmetik | `+` `-` `*` `/` `%` (Rest) `^` (Potenz, `2^3` ist 8) |
| Vergleichen | `==` `!=` `<` `<=` `>` `>=` |
| Logik | `&&` (und) `\|\|` (oder) `!` (nicht) |
| Auswahl | `<condition> ? <value if true> : <value if false>` |

`&&` und `||` haben dieselbe Priorität und werden von links nach rechts ausgewertet; verwenden Sie daher Klammern, wenn Sie sie miteinander kombinieren.

Sie können eine Auswahl in Klammern innerhalb einer Formel, `5 + (<condition> ? <value> : <value>)`, und innerhalb einer anderen Auswahl einfügen.

| Funktion | Ergebnis | Beispiel |
| --- | --- | --- |
| `round` | Wird auf eine ganze Zahl gerundet | `round(2.6)` ist 3 |
| `int` | Entfernt die Dezimalstellen | `int(2.6)` ist 2 |
| `abs` | Entfernt das Minuszeichen | `abs(-5)` ist 5 |
| `sqrt` | Quadratwurzel | `sqrt(9)` ist 3 |
| `pow` | Quadrat. Verwende `^` für andere Potenzen | `pow(3)` ist 9 |
| `exp` | e hoch die Zahl | `exp(0)` ist 1 |
| `ln` | Natürlicher Logarithmus | `ln(1)` ist 0 |
| `log` | Logarithmus zur Basis 10 | `log(100)` ist 2 |
| `hex` | Wandelt einen Hexadezimaltext in eine Zahl um | `hex("ff")` ist 255 |
| `tohex` | Wandelt eine Zahl in einen Hexadezimaltext um | `tohex(255)` ist FF |
| `rnd` | Zufallszahl zwischen 0 und der Zahl | `rnd(10)` |

## HTTP/HTTPS fordert \{#http\} an

EMS-ESP kann andere Systeme aufrufen. Formulieren Sie die Anfrage als JSON:

`{"url":"<url>", "method":"<method>", "header":{<headers>}, "key":"<key>"}`

Es ist lediglich `url` erforderlich.

- Im Feld **Befehl** wird die Anfrage gesendet und die Antwort ignoriert. Wenn der Befehl auch einen Wert enthält, wird dieser als Hauptteil gesendet.
- Im Feld **Wert** oder in einer Bedingung wird die Anfrage durch die Antwort ersetzt.

| Legende | Anmerkungen |
| --- | --- |
| `url` | Beginnt mit `http://` oder `https://`. Nach dem `?` können Entitäten verwendet werden |
| `method` | `GET` (Standard) oder `POST`. Eine Anfrage mit einem Body wird immer als `POST` gesendet. Andere Methoden werden nicht unterstützt |
| `header` | Zum Beispiel `{"Authorization":"Bearer <token>"}`. Bei einem `POST` wird der Inhaltstyp auf JSON gesetzt, wenn der Body mit `{` beginnt, andernfalls auf Klartext, sofern Sie ihn hier nicht anders festlegen |
| `key` | Übernimmt einen Wert aus einer JSON-Antwort, zum Beispiel `"key":"POWER"`. Bei der Groß- und Kleinschreibung wird unterschieden |
| `keys` | Das Gleiche gilt für einen Wert, der tiefer in der Antwort steht, zum Beispiel `"keys":["stable","version"]`. Verwenden Sie für eine Position in einer Liste eine Zahl, beginnend bei 0 |

:::warning[Bevor Sie Webanfragen verwenden]

- Nur die Antwort 200 gilt als Erfolg. Bei allen anderen Ergebnissen, also auch bei 201 oder 204, wird im Protokoll eine Warnung ausgegeben.
- HTTPS-Zertifikate werden nicht überprüft, sodass die Verbindung zwar verschlüsselt ist, EMS-ESP jedoch nicht feststellen kann, ob es mit dem richtigen Server kommuniziert. HTTPS benötigt zudem mehr freien Speicher, was auf Boards ohne PSRAM ein Problem darstellen kann.
- Eine Anfrage in einer Bedingung wird alle 10 Sekunden gesendet, und EMS-ESP wartet auf die Antwort. Verwenden Sie diese Funktion nur mit einem schnellen Server in Ihrem eigenen Netzwerk. Andernfalls rufen Sie den Wert mithilfe eines Timers in eine benutzerdefinierte Entität ab und verwenden Sie diese Entität in der Bedingung.

:::

### Beispiele

#### Speichern Sie die neueste EMS-ESP-Version in einer benutzerdefinierten Entität

- Befehl: `custom/latest_version`
- Wert: `{"url":"https://emsesp.org/versions.json", "keys":["stable","version"]}`

`latest_version` ist der Name eines [custom entity](Custom-Entities), der im Arbeitsspeicher gespeichert ist.

#### Eine Benachrichtigung mit Pushover senden

- Befehl: `{"url":"https://api.pushover.net/1/messages.json"}`
- Wert: `{"user":"<user id>", "token":"<token>", "message":custom/<name>}`

`<name>` ist die benutzerdefinierte Entität, die die Nachricht enthält. Die Benutzer-ID und das Token finden Sie unter [Pushover](https://pushover.net).

#### Ein Home Assistant-Skript ausführen

- Befehl: `{"url":"http://<HA IP>:8123/api/services/script/my_script", "method":"POST", "header":{"Authorization":"Bearer <HA token>", "Content-Type":"application/json"}}`

#### Prüfen, ob ein Tasmota-Stecker ausgeschaltet ist

- Bedingung: `{"url":"http://<Tasmota IP>/cm?cmnd=Power", "key":"POWER"} == off`

#### Einen Tasmota-Stecker einschalten

- Befehl: `{"url":"http://<Tasmota IP>/cm?cmnd=power%20on"}`

#### Ein Shelly-Relais einschalten

- Befehl: `{"url":"http://<Shelly IP>/relay/0?turn=on"}`
