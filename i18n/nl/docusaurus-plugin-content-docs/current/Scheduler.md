---
id: Scheduler
title: Scheduler
description: Run commands on a schedule, on a change or on a condition, and call other systems over HTTP
---

# Planner

De Scheduler voert een commando of een [Profile](Profiles) voor je uit: op een ingesteld tijdstip, met een vaste frequentie, wanneer een waarde verandert of wanneer aan een voorwaarde wordt voldaan. Enkele voorbeelden:

- stel de temperatuur van het warme water ’s ochtends en ’s avonds hoger in
- stel de aanvoertemperatuur elke minuut in op basis van een andere waarde
- een bericht naar het logboek en MQTT sturen wanneer er iets gebeurt
- een waarde uit een ander systeem ophalen, of een slimme stekker of een Home Assistant-script inschakelen

Je vindt het onder **Modules > Scheduler**. Vanaf 3.10.0 kunnen alleen beheerders het openen en wijzigen.

## Een schema opstellen

Een taak bevat het commando zelf niet. Je maakt eerst een commando aan en vervolgens een taak die dit commando uitvoert.

### 1. Maak de opdracht aan

Ga naar **Modules > Commando's** en klik op **Toevoegen**.

| Kolom | Voorbeeld | Opmerkingen |
| --- | --- | --- |
| Naam | `night_mode` | Maximaal 19 letters, cijfers of `_`. Elke naam mag slechts één keer worden gebruikt |
| Commando | `thermostat/hc1/mode` | Wat moet worden uitgevoerd: `<device>/<entity>`, een [system command](Commands#systeemopdrachten) zoals `system/restart`, of een [web request](#http) |
| Waarde | `night` | De waarde die moet worden geschreven. Dit kan ook een [formula](#formules) zijn. Laat dit veld leeg als het commando geen waarde nodig heeft |
| Gasten kunnen deze opdracht uitvoeren | uit | Alleen voor handmatige uitvoering of met een "Read"-API-sleutel. Een schema heeft dit niet nodig (uit 3.10.0) |

Je kunt dezelfde opdracht in meerdere schema’s gebruiken en deze ook zelf uitvoeren via de WebUI, de console, de API of MQTT.

Om meerdere waarden tegelijk in te voeren, maak je in plaats daarvan een [Profile](Profiles) aan.

### 2. Stel het rooster op

Ga naar **Modules > Scheduler** en klik op **Toevoegen**.

| Veld | Opmerkingen |
| --- | --- |
| Type | Wanneer uitvoeren: **Schema**, **Timer**, **Bij wijziging** of **Voorwaarde**, zie [below](#types) |
| Doel | **Commando** of **Profiel** (uit 3.10.0), en vervolgens het commando dat moet worden uitgevoerd |
| Naam | Verplicht. Maximaal 19 letters, cijfers of `_`. Elke naam mag slechts één keer worden gebruikt |
| Actief | Er is geen nieuw schema beschikbaar totdat je deze optie inschakelt |

Sla je wijzigingen op de pagina op als je klaar bent.

:::note[Upgraden vanaf een versie ouder dan 3.9]
Vóór versie 3.9 maakten het commando en de waarde deel uit van de planning. Bij het upgraden maakt EMS-ESP voor elke planning een commando aan met dezelfde naam. Het type „Immediate” bestaat niet meer: gebruik de knop „Uitvoeren” op de pagina „Commando’s”.
:::

## Wanneer een schema wordt uitgevoerd \{#types\}

| Type | Aantal keren | Voorbeeld |
| --- | --- | --- |
| **Schema** | Op een tijdstip naar keuze op de door jou gekozen dagen. Vanaf 3.10.0 kun je het ook beperken tot bepaalde maanden en tot één dag per maand | Elke maandag om `06:30`, of alleen op 1 november |
| **Timer** | Steeds opnieuw, met zoveel uren en minuten ertussen | `00:10` wordt elke 10 minuten uitgevoerd |
| **Bij wijziging** | Wanneer de waarde van een entiteit verandert | `boiler/outdoortemp` |
| **Voorwaarde** | Wanneer een [condition](#voorwaarden) waar wordt | `boiler/outdoortemp < 0` |

Goed om te weten:

- Er gebeurt niets in de eerste minuut nadat EMS-ESP is gestart.
- Een **schema** vereist de juiste tijd, dus schakel NTP in. Als je dagen van de week en een dag van de maand kiest, moeten deze beide overeenkomen.
- Een **timer** begint te tellen vanaf het moment dat EMS-ESP is gestart, niet vanaf de klok. `01:00` wordt elk uur uitgevoerd, maar niet precies op het hele uur.
- Een **timer** van `00:00` wordt slechts één keer uitgevoerd, ongeveer een minuut nadat EMS-ESP is gestart. Als het commando mislukt, wordt het een paar keer opnieuw geprobeerd.
- Vanaf 3.10.0 slaat EMS-ESP een schrijfbewerking over als dezelfde waarde minder dan 55 seconden geleden naar dezelfde entiteit is verzonden. Een timer van `00:01` wordt hierdoor niet beïnvloed.

### Over verandering

Voer één entiteit in als `<device>/<entity>`, bijvoorbeeld `boiler/outdoortemp`, `thermostat/hc1/seltemp`, `temperaturesensor/<name>`, `analogsensor/<name>` of `custom/<name>`. Waarden van `system` kunnen hier niet worden gebruikt.

:::warning[Slechts één entiteit uit 3.8.3]
In oudere versies werd een lijst met entiteiten geaccepteerd. Vanaf 3.8.3 wordt een planning met een lijst nooit uitgevoerd en krijgt u hierover geen melding. Maak in plaats daarvan voor elke entiteit één planning aan. Ze kunnen allemaal hetzelfde commando uitvoeren.
:::

## Een schema in- en uitschakelen

Gebruik de schakelaar op de pagina ‘Scheduler’ of de naam ervan:

- API: stuur `on` of `off` naar `scheduler/<name>`, zie [Commands](Commands#commandos-profielen-planner-en-spotprijs)
- MQTT: publiceer `on` of `off` naar `<base>/scheduler/<name>`
- Console: `call scheduler <name> off`

De status wordt gepubliceerd in het MQTT-onderwerp `scheduler_data`. Als [Home Assistant](Home-Assistant)-detectie is ingeschakeld, fungeert elk schema tevens als een schakelaar in Home Assistant.

## Voorwaarden

Elke 10 seconden wordt een voorwaarde gecontroleerd. Het commando wordt uitgevoerd zodra het resultaat ‘waar’ wordt. Het wordt niet opnieuw uitgevoerd zolang de voorwaarde ‘waar’ blijft; dit gebeurt pas nadat deze eerst ‘onwaar’ is geweest.

- Het resultaat moet precies `1` zijn. Dus bij `3 > 2` en `3 - 2` wordt het commando uitgevoerd, maar bij `3 < 2` en `3 + 2` niet.
- Na een herstart of na het opslaan van de pagina ‘Scheduler’ wordt een voorwaarde die al waar is, opnieuw uitgevoerd.
- Als een entiteit in de voorwaarde niet bestaat, wordt het commando niet uitgevoerd.

Enkele voorbeelden:

- `boiler/outdoortemp < 0`
- `thermostat/building == medium`
- `boiler/pumpmode == "delta-P2"`
- `solar/cylbottomtemp > (temperaturesensor/boiler_backflow + 4) && boiler/outdoortemp < 10`

## Formules

Je kunt formules gebruiken in een voorwaarde en in de waarde van een commando. Dit commando stelt bijvoorbeeld de aanvoertemperatuur in op basis van de buitentemperatuur en je eigen [custom entity](Custom-Entities) `seltemp`. Voer het uit met een timer van `00:01`:

- Commando: `boiler/selflowtemp`
- Waarde: `(custom/seltemp - boiler/outdoortemp) * 2.8 + 5`

### Entiteiten en tekst

- Schrijf een entiteit als `<device>/<entity>`, met het circuit voor de entiteit indien deze er een heeft, bijvoorbeeld `thermostat/hc2/seltemp`.
- Zet een entiteit tussen haakjes als er een `/` op volgt: `(boiler/seltemp)/2`.
- Zet tekst tussen aanhalingstekens als deze spaties, cijfers of leestekens bevat: `"delta-P2"`, `"Heating is off!"`. Een enkel woord, zoals `medium`, hoeft niet tussen aanhalingstekens te staan.
- `==` en `!=` maken geen onderscheid tussen hoofdletters en kleine letters.
- On/off-waarden en -lijsten volgen de opmaak voor Booleaanse waarden en de opmaak voor opsommingen onder **Instellingen > Toepassing**. Als de opmaak `1/0` is, vergelijk dan met `1` en niet met `on`. De [API](Commands#http) geeft de exacte waarde weer.

### Bedrijfsvoering

| Soort | Bewerkingen |
| --- | --- |
| Rekenkunde | `+` `-` `*` `/` `%` (rest) `^` (macht, `2^3` is 8) |
| Vergelijken | `==` `!=` `<` `<=` `>` `>=` |
| Logica | `&&` (en) `\|\|` (of) `!` (niet) |
| Keuze | `<condition> ? <value if true> : <value if false>` |

`&&` en `||` hebben dezelfde prioriteit en worden van links naar rechts verwerkt; gebruik daarom haakjes wanneer je ze door elkaar gebruikt.

Je kunt een keuze tussen haakjes plaatsen binnen een formule, `5 + (<condition> ? <value> : <value>)`, en binnen een andere keuze.

| Functie | Resultaat | Voorbeeld |
| --- | --- | --- |
| `round` | Wordt afgerond op een geheel getal | `round(2.6)` is 3 |
| `int` | Verwijdert de decimalen | `int(2.6)` is 2 |
| `abs` | Verwijdert het minteken | `abs(-5)` is 5 |
| `sqrt` | Vierkantswortel | `sqrt(9)` is 3 |
| `pow` | Kwadraat. Gebruik `^` voor andere machten | `pow(3)` is 9 |
| `exp` | e tot de macht van het getal | `exp(0)` is 1 |
| `ln` | Natuurlijke logaritme | `ln(1)` is 0 |
| `log` | Logaritme met grondtal 10 | `log(100)` is 2 |
| `hex` | Zet hexadecimale tekst om in een getal | `hex("ff")` is 255 |
| `tohex` | Zet een getal om in hexadecimale tekst | `tohex(255)` is FF |
| `rnd` | Een willekeurig getal tussen 0 en het getal | `rnd(10)` |

## HTTP/HTTPS vraagt \{#http\}

EMS-ESP kan andere systemen aanroepen. Schrijf het verzoek in JSON-formaat:

`{"url":"<url>", "method":"<method>", "header":{<headers>}, "key":"<key>"}`

Alleen `url` is vereist.

- In het veld **Command** wordt het verzoek verzonden en wordt het antwoord genegeerd. Als het veld Command ook een waarde bevat, wordt die als de body verzonden.
- In het veld **Waarde** of in een voorwaarde wordt de vraag vervangen door het antwoord daarop.

| Legenda | Opmerkingen |
| --- | --- |
| `url` | Begint met `http://` of `https://`. Je kunt entiteiten gebruiken na de `?` |
| `method` | `GET` (standaard) of `POST`. Een verzoek met een body wordt altijd verzonden als `POST`. Andere methoden worden niet ondersteund |
| `header` | Bijvoorbeeld `{"Authorization":"Bearer <token>"}`. Voor een `POST` wordt het inhoudstype ingesteld op JSON als de body begint met `{`, en anders op platte tekst, tenzij je het hier instelt |
| `key` | Haalt één waarde uit een JSON-antwoord, bijvoorbeeld `"key":"POWER"`. Er wordt onderscheid gemaakt tussen hoofdletters en kleine letters |
| `keys` | Hetzelfde geldt voor een waarde die dieper in het antwoord staat, bijvoorbeeld `"keys":["stable","version"]`. Gebruik een getal voor een positie in een lijst, beginnend bij 0 |

:::warning[Voordat u webverzoeken gaat gebruiken]

- Alleen het antwoord 200 wordt als succes beschouwd. Bij elk ander antwoord, dus ook bij 201 of 204, verschijnt er een waarschuwing in het logboek.
- HTTPS-certificaten worden niet gecontroleerd, dus de verbinding is weliswaar versleuteld, maar EMS-ESP kan niet vaststellen of het met de juiste server communiceert. HTTPS vereist bovendien meer vrij geheugen, wat een probleem kan zijn op kaarten zonder PSRAM.
- Er wordt elke 10 seconden een verzoek in een voorwaarde verzonden, en EMS-ESP wacht op het antwoord. Gebruik dit alleen met een snelle server in je eigen netwerk. Anders kun je de waarde met een timer in een aangepaste entiteit ophalen en die entiteit in de voorwaarde gebruiken.

:::

### Voorbeelden

#### Sla de nieuwste versie van EMS-ESP op in een aangepaste entiteit

- Commando: `custom/latest_version`
- Waarde: `{"url":"https://emsesp.org/versions.json", "keys":["stable","version"]}`

`latest_version` is de naam van een [custom entity](Custom-Entities) die in het RAM-geheugen is opgeslagen.

#### Een melding versturen met Pushover

- Commando: `{"url":"https://api.pushover.net/1/messages.json"}`
- Waarde: `{"user":"<user id>", "token":"<token>", "message":custom/<name>}`

`<name>` is de aangepaste entiteit die het bericht bevat. Zie [Pushover](https://pushover.net) voor de gebruikers-ID en het token.

#### Een Home Assistant-script uitvoeren

- Commando: `{"url":"http://<HA IP>:8123/api/services/script/my_script", "method":"POST", "header":{"Authorization":"Bearer <HA token>", "Content-Type":"application/json"}}`

#### Controleer of een Tasmota-stekker is losgekoppeld

- Status: `{"url":"http://<Tasmota IP>/cm?cmnd=Power", "key":"POWER"} == off`

#### Een Tasmota-stekker insteken

- Commando: `{"url":"http://<Tasmota IP>/cm?cmnd=power%20on"}`

#### Een Shelly-relais inschakelen

- Commando: `{"url":"http://<Shelly IP>/relay/0?turn=on"}`
