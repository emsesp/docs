---
id: Scheduler
title: Planner
description: Run commands on a schedule, on a change or on a condition, and call other systems over HTTP
---

# Planner

Gebruik de planner om op gezette tijden opdrachten uit te voeren. Een planning kan ook een [Profile](Profiles) uitvoeren in plaats van een opdracht (`"target": "profile"`). Enkele voorbeelden:

- stel de temperatuur van het warme water ’s ochtends en ’s avonds hoger in
- voer elke week een periodieke herstart van het systeem uit (hoewel dat eigenlijk niet nodig zou moeten zijn!) door `system/restart` in het veld ‘Command’ in te voeren
- stuur een bericht naar het logboek en MQTT met behulp van het commando `system/message`
- gebruik in combinatie met een aangepaste 'ram'-entiteit om gegevens op te halen via een andere API, zoals `{"url":"http://server.tld/path/file", "key":"nameofkey"}`, en gebruik dit als voorwaarde in de planner
- gegevens verzenden naar een externe API via een RESTful HTTP POST-commando, bijvoorbeeld `{"url":"http://192.168.0.100/cm?cmnd=power"} == {"power":"off"}`
- gebruik dit om een Home Assistant-script of -service aan te roepen wanneer aan een voorwaarde wordt voldaan, bijvoorbeeld `{ "url":"http://<ha ip>/api/services/script/my_script", "header":{"authorization":"Bearer <ha key>", "Content-Type":"application/json"} }`

:::warning[HTTPS gebruiken in scheduler-opdrachten]
HTTPS wordt alleen ondersteund op de ESP32- en ESP32-S3-varianten met PSRAM bij gebruik van `url` naar een extern eindpunt. In dat geval wordt er teruggeschakeld naar http en kan er een foutmelding worden weergegeven.
:::

Bij het aanmaken van een planneritem is de `name` optioneel, maar het is handig om er een naam aan toe te wijzen. Zo kun je het vervolgens via een commando (enable/disable) aansturen en de status bekijken in het MQTT-onderwerp `scheduler_data`.

![Web](/media/screenshot/web_scheduler.png)

De planner kan ook worden gebruikt om periodiek waarden in te stellen op basis van de waarde van een andere entiteit, of zelfs een door de gebruiker gedefinieerde aangepaste entiteit (variabele). Om bijvoorbeeld de aanvoertemperatuur van de ketel elke minuut in te stellen op basis van een door de gebruiker beheerde entiteit die extern wordt aangestuurd (bijvoorbeeld in Home Assistant), zou dat er als volgt uitzien:

![Web](/media/screenshot/web_scheduler_custom.png)
![Web](/media/screenshot/web_scheduler_flowtemp.png)

## Voorwaarden

De Scheduler, die in **versie 3.7** is geïntroduceerd, is uitgebreid met ondersteuning voor voorwaardelijke instructies en formules die kunnen worden gebruikt in de velden `Command` and/or `Value` voor de typen Timer, On Change en Condition.

Voorwaarden hebben een strikte syntaxis (zie hieronder) en worden elke 10 seconden geëvalueerd. De voorwaarde wordt alleen uitgevoerd wanneer de waarde ervan verandert van ‘false’ naar ‘true’. Dit is een krachtige nieuwe functie waarmee je bijvoorbeeld een schema kunt instellen op basis van een voorwaarde of een waarde kunt instellen op basis van een voorwaarde.

Houd rekening met de volgende regels:

- een voorwaarde moet een logische waarde `0` of `1` zijn; de voorwaarde is alleen `true` voor `1`; een rekenresultaat `1` wordt ook geïnterpreteerd als `true`
  schema-opdracht uitgevoerd voor `3 > 2, 3 - 2`
  schema-opdracht niet uitgevoerd voor `3 < 2`, `3 + 2`
- spaties zijn niet nodig, maar maken de formule wel overzichtelijker
- De EMS-ESP-waarden worden opgevraagd via `<device>/<entity>` of `<device>/<entity>/value`. De `<entity>` kan aanvullende voorvoegsels bevatten, zoals `<hc2>`.
- De instellingen van de gebruiker voor het Booleaanse formaat (`0/1`, `off/on`, `OFF/ON` of `false/true`) en het Enum-formaat (value/index) worden gebruikt bij het evalueren van booleaanse waarden en enums. Controleer de juiste waarde voordat u een schema instelt door rechtstreeks een verzoek aan de API te sturen. Ga bijvoorbeeld naar `http://ems-esp.local/api/thermostat` om te zien of het gebouw „medium“ is, en maak vervolgens de regel aan met `thermostat/building == medium`.
- Teksten die speciale tekens bevatten, moeten tussen aanhalingstekens worden geplaatst. Bijvoorbeeld `boiler/pumpmode == "delta-P2"`, om een rekenfout bij delta minus P2 te voorkomen.
- alle tekenreeksen worden omgezet naar kleine letters (vóór v3.7.2)
- commando's die worden gevolgd door een scheidingsteken (`/`) moeten tussen haakjes worden geplaatst, bijvoorbeeld `(boiler/seltemp)/2`
- Het `condition`-commando wordt alleen uitgevoerd wanneer de voorwaarde verandert van `false` naar `true`. Als de voorwaarde waar blijft, wordt het commando niet herhaald
- De waarde van een commando kan ook een formule zijn
- toegestane bewerkingen:
  - rekenkunde: `+` `-` `*` `/` `%`
  - functies: `round` `abs` `int` `exp` `log` `sqrt` `pow`, `hex`
  - logica: `==` `!=` `<=` `>=` `<` `>` `&&` `||`
  - voorvoegsel: `!` (niet) en `-` (ontkenning)
  - voorwaardelijke bewerkingen: `<cond1> ? <expr1> : <expr2>` Voorbeelden:
    - (toegestaan vóór v3.7.2) `<cond> ? 5 + <expr1> : 5 + <expr2>`
    - (toegestaan sinds v3.7.2) `5 + (<cond> ? <expr1> : <expr2>)` en trapsgewijze voorwaarden `<cond1> ? <cond2> ? <expr1> : <expr2> : <cond3> ? <expr3> : <expr4>`

Een ‘On Change’-trigger is een lijst met entiteiten in de indeling `<device>/<entity>`, bijvoorbeeld `boiler/outdoortemp custom/setpoint`.
Aangezien entiteiten nooit tegelijkertijd veranderen, hebben logische bewerkingen zoals `&&` hier geen zin. Let op: het gebruik van `system` in plaats van `<device>` wordt niet ondersteund.

![Web](/media/screenshot/web_conditions_1.png)

![Web](/media/screenshot/web_conditions_2.png)

## HTTP/HTTPS-verzoeken

Het verzenden of ophalen van gegevens via HTTP/HTTPS-verzoeken is mogelijk door een JSON-object als Scheduler-commando of -waarde te verzenden.

Gebruik de notatie `{"url":"<url>", ["header":"<header>"], ["method":"<method>"], ["key":"<key>"], ["keys":"<keys>"]}`,

`url` is de URL van het eindpunt waarnaar gegevens moeten worden opgehaald of verzonden in de vorm `http://server.tld/path/file` en is verplicht. Zowel HTTP als HTTPS worden ondersteund.

`header` is standaard ingesteld op `{"content-type":application/json"}` wanneer de Scheduler `Value` een JSON-object is; anders wordt deze ingesteld op `{"content-type":"text/plain"}`. Dit kan worden overschreven met een aangepaste header of door een token zoals `{"content-type":"application/json", "token":"mytoken"}` in de header op te nemen.

`method` is standaard ingesteld op `GET`, maar kan worden overschreven met de methode `POST`, `PUT`, `DELETE` of `PATCH`. Als de Scheduler `Value` een JSON-object is, wordt deze automatisch ingesteld op `POST` bij het verzenden van de gegevens.

`key` en `keys` kunnen worden gebruikt om bij het uitvoeren van een GET-verzoek specifieke JSON-objecten uit de geretourneerde payload te extraheren.

### Voorbeelden:

### De nieuwste EMS-ESP-versies ophalen en deze opslaan in een veld van een aangepaste entiteit

Opdracht: `custom/latest_version`
Waarde: `{"url":"https://emsesp.org/versions.json"}`

`latest_version` is de naam van de aangepaste entiteit waarin de nieuwste versie van EMS-ESP als RAM-waarde wordt opgeslagen.

### De inhoud van een aangepaste entiteit naar de Pushover-meldingsdienst verzenden

Opdracht: `{"url":"https://api.pushover.net/1/messages.json"}`
Waarde: `{"user":"<user id>", "token":"<token>", "message":custom/<name>}`

Hierbij wordt de [Pushover](https://pushover.net)-API gebruikt om een bericht naar de Pushover-meldingsdienst te verzenden.

`<name>` is de naam van de aangepaste entiteit van het te verzenden bericht.

### De status van een Tasmota-stekker uitlezen (GET)

Waarde: `{"url":"http://<tasmota IP>/cm?cmnd=Power", "key":"POWER"}`

### Om te controleren of een Tasmota-stekker aan of uit staat (GET)

Waarde: `{"url":"http://<tasmota IP>/cm?cmnd=power", "key":"power"} == off`
of `{"url":"http://<tasmota IP>/cm?cmnd=power"} == {"power":"off"}`

### De stroomstatus van een Tasmota-stekker instellen (GET)

Opdracht: `{"url":"http://<tasmota IP>/cm?cmnd=power%20on"}`

### Een Shelly-relais inschakelen (GET)

Opdracht: `{"url":"http://<shelly IP>/relais/0?turn=on"}`
