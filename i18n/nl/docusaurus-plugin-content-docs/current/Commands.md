---
id: Commands
title: Commands and API Reference
description: Complete command reference for controlling EMS-ESP via Console, MQTT, and REST API
---

# Commando's

EMS-ESP beschikt over een commando-API waarmee de waarden van EMS-apparaten kunnen worden gelezen en geschreven en waarmee commando's kunnen worden uitgevoerd.

Je kunt op drie manieren opdrachten versturen:

- via de [**Console**](#console) via Telnet of een seriële verbinding
- via [**HTTP**](#http) met behulp van RESTful API-aanroepen
- via [**MQTT**](#mqtt) via onderwerpen en hun inhoud

## Definities

:::info[Belangrijke definities]

- `<device>` is de korte naam. Dit kan zijn:
  - een EMS-apparaat: `boiler` `thermostat` `mixer` `solar` `heatpump` `heatsource` `ventilation` `gateway` `switch` `water` `pool` `connect` `alert` `extension`
  - `system` voor EMS-ESP zelf
  - `temperaturesensor` voor de temperatuursensoren in Dallas
  - `analogsensor` voor de [analog sensors](Sensors)
  - `custom` voor de [Custom Entities](Custom-Entities)
  - `scheduler`, `commands`, `profiles` en `price` voor de [Scheduler](Scheduler), je eigen commando's, [Profiles](Profiles) en de [Spot Price](Spot-Price)
- `<command>` is de naam van ofwel
  - een algemeen commando, of
  - een EMS-apparaatentiteit, ook wel aangeduid als een `<entity>`. Zie de [Supported Devices](All-Entities)-pagina voor de volledige lijst
- `<id>` is een optionele identificatie en heeft verschillende betekenissen, afhankelijk van de context
- `<circuit>` is optioneel en selecteert een circuit van het apparaat: `hc1` tot `hc8` (verwarming), `dhw1` tot `dhw10` (warm water), `hs1` tot `hs16` (warmtebron), `ahs1` (alternatieve warmtebron) of `src1` tot `src16` (bron). Het wordt vóór de entiteit geplaatst, bijvoorbeeld `hc2/seltemp`
- `<data>` is de waarde die moet worden geschreven. Dit is ofwel een enkele waarde (geheel getal, drijvende-kommagetal, tekenreeks of booleaanse waarde), ofwel een JSON-object met de volgende sleutels:
  - **"cmd"** is de `<command>`. Je kunt ook **"entity"** gebruiken
  - **"value"** is de waarde: tekst tussen aanhalingstekens, een getal of een booleaanse waarde. Je kunt ook **"data"** gebruiken
  - **"hc"**, **"dhw"**, **"hs"**, **"ahs"** en **"src"** bevatten het nummer van het circuit, bijvoorbeeld `"hc":2`. Een nummer buiten dit bereik wordt geweigerd. De oude sleutel `"wwc"` wordt genegeerd, dus gebruik `"dhw"`
  - **"id"** is de `<id>`

- Een booleaanse waarde kan op verschillende manieren worden geschreven:
  - Waar: "TRUE", "ja", waar, "waar", "aan", 1
  - Onwaar: "FALSE", "nee", false, "false", "uit", 0
- De API-sleutel dient ter authenticatie van HTTP-verzoeken. Maak er een aan op de `Settings->Security->API Keys`-pagina van de WebUI: met een "Read"-sleutel kun je waarden lezen en commando’s uitvoeren die ook gasten mogen uitvoeren; met een "Read and Write"-sleutel kun je bovendien waarden en instellingen wijzigen. Verzend deze in de HTTP-header als `"Authorization: Bearer {API_KEY}"`. Vanaf 3.10.0 is deze vereist bij elke aanroep naar `/api`, inclusief leesverzoeken.

:::

## Console

- Commando's kunnen worden uitgevoerd met behulp van het `call`-commando
- Je moet beheerder zijn om het `call`-commando te kunnen gebruiken. Meld je via Telnet aan als beheerder. Voer op de seriële console eerst `su` in. Zie [Admin Rights](Console#admin-rights)
- Gebruik `show commands` voor een overzicht van alle beschikbare opdrachten
- De syntaxis is `call <device> <command> [data] [id]`
- Gebruik `call <device> commands` voor een volledige lijst met opdrachten

Raadpleeg het gedeelte [**Console**](Console) voor meer informatie over het gebruik van de Telnet-console.

## HTTP

Belangrijke punten:

- De REST-API volgt de [OpenAPI Specification](https://github.com/OAI/OpenAPI-Specification)
- Het URL-pad begint altijd met `http://<hostname>/api/`
- `<hostname>` is ofwel een IP-adres ofwel de mDNS-naam, waarvan de standaardwaarde `ems-esp.local` is
- Voor elke aanroep is een API-sleutel vereist, die je kunt aanmaken in de WebUI onder Beveiliging -> API-sleutels, en die in de HTTP-header moet worden opgenomen, bijvoorbeeld als `"Authorization: Bearer {API_KEY}"`. Aanroepen zonder deze sleutel krijgen een HTTP 401-foutmelding. Voor het wijzigen van waarden of instellingen is een sleutel met „lees- en schrijfrechten” nodig.
- Om een waarde in een browser te bekijken, open je het adres ervan, bijvoorbeeld `http://ems-esp.local/api/boiler/curflowtemp`, en log je in met je EMS-ESP-gebruikersnaam en wachtwoord wanneer de browser daarom vraagt. Hiermee kun je alleen waarden lezen, ook voor beheerders. Tools die alleen een gebruikersnaam en wachtwoord ondersteunen, kunnen een API-sleutel als wachtwoord gebruiken, in combinatie met een willekeurige gebruikersnaam, bijvoorbeeld `http://user:emsesp_...@ems-esp.local/api/boiler`. De sleutel behoudt daar zijn rechten, behalve in een browser, waar deze alleen leest
- Bij HTTP POST-commando's kan een HTTP-body vereist zijn. Deze kan de vorm aannemen van platte tekst of een JSON-object `<data>`; in beide gevallen moet de Content-Type-header worden ingesteld op `application/json`.
- EMS-ESP ondersteunt op zichzelf alleen HTTP, geen HTTPS
- Gebruik `http://<hostname>/api/<device>/commands` voor een volledige lijst met opdrachten
- De oude GET-aanroepen in v2-stijl werken nog steeds: `http://<hostname>/api?device=<device>&cmd=<cmd>&data=<value>&id=<id>`. Dit is de enige manier om een waarde via GET te verzenden

In de onderstaande tabellen betekent **Lezen** dat elke API-sleutel werkt. **Lezen en schrijven** betekent dat de sleutel die toegangsrechten moet hebben.

Als een verzoek mislukt, geeft de HTTP-status aan waarom. In de meeste gevallen bevat het antwoord ook een `message`:

| status | betekenis |
| ------ | --------------------------------------------------------------------------------------------------------------------------- |
| `400`  | de waarde of het commando is ongeldig, bijvoorbeeld een getal dat buiten het bereik van de entiteit valt |
| `401`  | er is geen geldige API-sleutel, of de sleutel heeft alleen "lees"-toegang |
| `403`  | De aanroep is gedaan vanaf een webpagina op een ander adres. Sta dit toe met [CORS](Configuring) in de netwerkinstellingen |
| `404`  | het apparaat of de entiteit bestaat niet, of heeft nog geen waarde |
| `429`  | te veel schrijfbewerkingen. Zie [Limit how often values are written](Securing#limit-how-often-values-are-written) |

Als je binnen een minuut opnieuw dezelfde waarde naar dezelfde entiteit schrijft, slaat EMS-ESP dit over als het apparaat die waarde nog steeds heeft. Je krijgt dan nog steeds status 200.

### Informatie over EMS-apparaten lezen en schrijven

Het URL-pad is `http://<hostname>/api/<device>/`

| eindpunt | HTTP-methode | actie | API-sleutel | post-body |
| -------------------- | ----------- | -------------------------------------------------------------- | -------------- | --------- |
| `info` | `GET` | geeft alle waarden weer met hun volledige naam | Lezen | |
| leeg of `values`    | `GET` | geeft alle waarden weer met hun korte namen | Lezen | |
| `commands` | `GET` | geeft een overzicht van de beschikbare opdrachten | Lezen | |
| `entities` | `GET` | geeft een overzicht van alle ingeschakelde entiteiten | Lezen | |
| `metrics` | `GET` | geeft de waarden voor [Prometheus](Prometheus) weer | Lezen | |
| `<entity>` | `GET` | geeft de details van een entiteit weer | Lezen | |
| `<entity>/value`     | `GET` | geeft alleen de waarde van een entiteit weer | Lezen | |
| `<circuit>/<entity>` | `GET` | hetzelfde geldt voor een specifiek circuit, bijvoorbeeld `hc2/seltemp`     | Lezen | |
| `<entity>` | `POST` | wijzigt de waarde van een entiteit | Lezen en schrijven | `<data>`  |
| `<circuit>/<entity>` | `POST` | hetzelfde geldt voor een specifiek circuit | Lezen en schrijven | `<data>`  |

Voorbeelden:

| URL | berichttekst | actie |
| ------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `http://ems-esp.local/api/thermostat/seltemp`     | `22` | stelt de geselecteerde kamertemperatuur van de hoofdthermostaat op verwarmingscircuit 1 in |
| `http://ems-esp.local/api/thermostat/hc2/seltemp` | `{"data":22}` | stelt de geselecteerde kamertemperatuur van de hoofdthermostaat op verwarmingscircuit 2 in |
| `http://ems-esp.local/api/thermostat/mode` | `'auto'` | stelt de thermostaatmodus voor verwarmingscircuit 1 in op 'auto' |
| `http://ems-esp.local/api/thermostat` | `{"cmd":"mode", "data":"auto"}` | stelt de thermostaatmodus voor verwarmingscircuit 1 in op 'auto' |
| `http://ems-esp.local/api/thermostat` | `{"cmd":"seltemp", "data":23, "hc":3}` | stelt de geselecteerde kamertemperatuur in op 23 graden voor verwarmingscircuit 3 |
| `http://ems-esp.local/api/thermostat/hc2` | `{"cmd":"seltemp", "data":20.5}` | stelt de geselecteerde kamertemperatuur in op 20,5 graden voor verwarmingscircuit 2 |
| `http://ems-esp.local/api` | `{"device":"thermostat", "cmd":"seltemp", "data":23, "hc":3}` | stelt de geselecteerde kamertemperatuur van de hoofdthermostaat op verwarmingscircuit 3 in |

### Gegevens ophalen uit en opslaan in aangepaste entiteiten

Het URL-pad is `http://<hostname>/api/custom/`

| eindpunt | HTTP-methode | actie | API-sleutel | post-body |
| -------------------- | ----------- | -------------------------------------------------------- | -------------- | --------- |
| leeg of `info` | `GET` | geeft alle aangepaste entiteiten en hun waarden weer | Lezen | |
| `commands` | `GET` | geeft een overzicht van de beschikbare commando’s voor aangepaste entiteiten | Lezen | |
| `<name>` | `GET` | geeft de details van een aangepaste entiteit weer | Lezen | |
| `<name>/<attribute>` | `GET` | geeft een attribuut van een aangepaste entiteit weer | Lezen | |
| `<name>` | `POST` | wijzigt de waarde van een aangepaste entiteit | Lezen en schrijven | `<data>`  |

### Informatie over de temperatuursensor ophalen

Het URL-pad is `http://<hostname>/api/temperaturesensor/`

| eindpunt | HTTP-methode | actie | API-sleutel |
| -------------- | ----------- | ------------------------------------------------------ | ------- |
| leeg | `GET` | geeft de namen en meetwaarden van de sensoren weer | Lezen    |
| `info` | `GET` | geeft alle gegevens van de sensoren weer | Lezen    |
| `<name>` | `GET` | geeft de gegevens van een sensor weer | Lezen    |
| `<name>/value` | `GET` | geeft alleen de waarde van een sensor weer | Lezen    |

### De analoge sensoren aansturen

Het URL-pad is `http://<hostname>/api/analogsensor/`

| eindpunt   | HTTP-methode | actie | API-sleutel | post-body |
| ---------- | ----------- | ------------------------------------------------------------------------- | -------------- | ------------------------------ |
| leeg | `GET` | geeft de namen en meetwaarden van de sensoren weer | Lezen | |
| `info`     | `GET` | geeft alle gegevens van de sensoren weer | Lezen | |
| `<name>`   | `GET` | geeft de gegevens van een sensor weer | Lezen | |
| `commands` | `GET` | geeft een overzicht van de beschikbare opdrachten | Lezen | |
| `setvalue` | `POST` | stelt een teller of uitvoer in. Bij een teller zorgt het voorvoegsel `+` of `-` ervoor dat er wordt opgeteld of afgetrokken | Lezen en schrijven | `{"value":<val>, "id":<gpio>}` |
| `<name>`   | `POST` | hetzelfde, met de naam van de sensor | Lezen en schrijven | `{"value":<val>}` |

### Commando's, profielen, planner en spotprijs

Het URL-pad bestaat uit `http://<hostname>/api/`, gevolgd door het eindpunt

| eindpunt | HTTP-methode     | actie | API-sleutel | post-body |
| ------------------ | --------------- | ------------------------------------------------------------------------- | -------------- | -------------------------- |
| `commands` | `GET` | geeft je commando’s en hun waarden weer | Lezen en schrijven | |
| `commands/<name>`  | `GET` of `POST` | **voert** het commando uit, met de opgeslagen waarde of de waarde die je doorgeeft | Lezen en schrijven | `<data>`, optioneel |
| `profiles` | `GET` | geeft je profielen en het aantal stappen weer | Lezen | |
| `profiles/info`    | `GET` | geeft de details van je profielen weer | Lezen | |
| `profiles/<name>`  | `GET` of `POST` | **ondersteunt** het profiel | Lezen en schrijven | |
| `scheduler` | `GET` | geeft de dienstregelingen weer en vermeldt of ze actief zijn | Lezen | |
| `scheduler/<name>` | `POST` | een schema in- of uitschakelen | Lezen en schrijven | `<bool>` |
| `price` | `GET` | geeft de spotprijswaarden weer | Lezen | |

Een „Read“-toets kan ook een commando of profiel uitvoeren waarbij de optie „Gasten mogen uitvoeren“ is ingeschakeld. De toets kan geen eigen waarde naar een commando verzenden.

### Systeemopdrachten

Het URL-pad is `http://<hostname>/api/system/`

| eindpunt | HTTP-methode     | actie | API-sleutel | post-body |
| ------------------------ | --------------- | ---------------------------------------------------------------------------------------------------- | -------------- | -------------------------------------------------------------- |
| leeg, `info` of `values` | `GET` | geeft de systeeminformatie weer | Lezen | |
| `commands` | `GET` | geeft een overzicht van de beschikbare systeemopdrachten | Lezen | |
| `entities` | `GET` | geeft de details van alle systeemwaarden weer | Lezen | |
| `metrics` | `GET` | geeft de systeemwaarden voor [Prometheus](Prometheus) weer | Lezen | |
| `response` | `GET` | geeft het laatste antwoord weer, bijvoorbeeld naar `read` | Lezen | |
| `history` | `GET` of `POST` | genereert de [Energy History](Energy-History), per dag of per maand | Lezen | `day` of `month`, optioneel |
| `history` | `POST` | laat een dag uit de energiegeschiedenis weg of voegt deze weer toe, of verwijdert de hele geschiedenis | Lezen en schrijven | `exclude <yyyymmdd>` of `reset` |
| `message` | `POST` | stuurt een bericht naar het logboek en MQTT. Het kan ook een berekening zijn, zoals in de [Scheduler](Scheduler)  | Lezen | `".."` of `{"value":"system/settings/locale"}` |
| `publish` | `GET` of `POST` | publiceert alle waarden naar MQTT, alle waarden en de Home Assistant-configuratie (`ha`), of één apparaat  | Lezen | `ha` of `<device>`, optioneel |
| `watch` | `POST` | controleert binnenkomende telegrammen | Lezen | `on`, `off`, `raw` of `<type ID (hex)>` |
| `fetch` | `GET` of `POST` | leest alle waarden van de EMS-apparaten opnieuw in, of alleen die van één apparaat | Lezen en schrijven | `boiler`, `thermostat`, `solar` of `mixer`, optioneel |
| `read` | `POST` | leest een telegram van een EMS-apparaat. De ID’s zijn in hexadecimale notatie, de offset en lengte zijn in decimale notatie | Lezen en schrijven | `<device ID> <type ID> [offset] [length]` |
| `send` | `POST` | stuurt een telegram naar de EMS-bus | Lezen en schrijven | `"XX XX...XX"` |
| `txpause` | `POST` | onderbreekt (`on`) of hervat (`off`) het verzenden naar de EMS-bus | Lezen en schrijven | `<bool>` |
| `sendmail` | `POST` | verstuurt een e-mail. Wat je weglaat, wordt bepaald door de e-mailinstellingen. Niet op 4 MB-kaarten zonder PSRAM    | Lezen en schrijven | `{"to":"..", "from":"..", "subject":"..", "body":".."}` |
| `led` | `POST` | laat de LED knipperen, zie hieronder | Lezen en schrijven | `[color]:[pattern]` |
| `restart` | `GET` | EMS-ESP opnieuw opstarten | Lezen en schrijven | |
| `coredump` | `GET` | verwijdert de [crash dump](Crashes) | Lezen en schrijven | |
| `format` | `GET` | **zet EMS-ESP terug naar de fabrieksinstellingen en wist al je instellingen**, zonder eerst om toestemming te vragen | Lezen en schrijven | |
| `mqtt/enabled` | `POST` | schakelt MQTT in of uit | Lezen en schrijven | `<bool>` |
| `ap/enabled` | `POST` | schakelt het toegangspunt in of uit | Lezen en schrijven | `<bool>` |
| `ntp/enabled` | `POST` | schakelt NTP in of uit | Lezen en schrijven | `<bool>` |
| `syslog/enabled` | `POST` | schakelt Syslog in of uit | Lezen en schrijven | `<bool>` |
| `settings/analogenabled` | `POST` | schakelt de analoge sensoren in of uit | Lezen en schrijven | `<bool>` |
| `settings/hideled` | `POST` | verbergt of toont de LED | Lezen en schrijven | `<bool>` |
| `settings/showeralert`   | `POST` | schakelt de douchewaarschuwing in of uit | Lezen en schrijven | `<bool>` |
| `settings/showertimer`   | `POST` | zet de douchetimer aan of uit | Lezen en schrijven | `<bool>` |

Voor `led` is de kleur `white`, `red`, `green`, `blue`, `yellow`, `orange`, `cyan` of `pink`. Het patroon is `blink1`, `blink2` of `blink3` voor het aantal flitsen, bijvoorbeeld `red:blink2`. De patronen `rgb` en `cpc` hebben hun eigen kleuren, dus gebruik ze zonder kleur.

### Voorbeelden

:::tip
In deze voorbeelden is de URL `http://ems-esp.local/api/`, maar pas deze aan aan je eigen hostnaam. Wijzig ook de API-sleutel in je eigen sleutel, zoals beschreven in de paragraaf [Definitions](#definities).
:::

#### ...via de opdrachtregel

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

#### ...met behulp van een Python-script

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

MQTT gebruikt hetzelfde formaat als de API, maar met enkele verschillen. Voor het **topic** wordt de `<hostname>` vervangen door de MQTT-basenaam zoals gedefinieerd in de instellingen (standaard is `ems-esp`). De `<device>` volgt dezelfde namen als vermeld bovenaan deze pagina. Bijvoorbeeld `ems-esp/thermostat/<entity>` of `ems-esp/custom/<name>`.

De MQTT **payload** is dezelfde als de hierboven beschreven `<data>` die in de API wordt gebruikt, en kan een JSON-object of een tekenreeks zijn.

Wat MQTT kan doen, wordt ingesteld in de MQTT-instellingen bij „Commando’s ontvangen via MQTT“: „Uit, alleen waarden lezen“, „Waarden wijzigen en commando’s uitvoeren“ (de standaardinstelling) of „Alles, ook systeemcommando’s“. `system/...`-commando's, zoals `system/send` of `system/restart`, vereisen "Alles, ook systeemcommando's". Een fabrieksreset (`system/format`) en het wissen van de crashdump (`system/coredump`) worden nooit via MQTT geaccepteerd. Publiceer commando's zonder de retain-vlag; bewaarde commando's worden genegeerd.

Om de uitvoer van een commando te ontvangen, schakel je de optie **Commando-uitvoer publiceren naar een `response`-topic** in de MQTT-instellingen in. Deze optie is standaard uitgeschakeld. EMS-ESP publiceert vervolgens waarden, antwoorden en foutmeldingen naar het topic `ems-esp/response`.

Voorbeelden:

| onderwerp | inhoud | actie |
| ------------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------- |
| `ems-esp/system/send` | `XX XX...XX` | een onbewerkt ems-commando verzenden (hiervoor is "Alles, inclusief systeemcommando's" vereist) |
| `ems-esp/thermostat/seltemp`    | | haalt de gegevens van seltemp op en publiceert deze in `ems-esp/response`, indien ingeschakeld   |
| `ems-esp/thermostat/seltemp`    | `23` | stel de geselecteerde insteltemperatuur op de hoofdthermostaat op hc1 in op 23 graden |
| `ems-esp/thermostat/mode` | `auto` | stelt de thermostaatmodus voor hc1 in op 'auto' |
| `ems-esp/thermostat` | `{"cmd":"mode","value":"heat","hc":1}` | stelt de thermostaatmodus voor hc1 in op verwarmen |
| `ems-esp/custom/myCustomEntity` | `7` | stelt de waarde van de EMS-ESP-aangepaste entiteit met de naam `myCustomEntity` in op 7 |

### Commando's voor publiceren

EMS-ESP houdt rekening met de onderwerpen van de EMS-apparaten die het heeft gevonden, bijvoorbeeld `boiler` en `thermostat`, en met die van de andere hierboven genoemde [devices](#definities).

Commando's kunnen via deze MQTT-onderwerpen naar EMS-ESP worden verzonden met behulp van het volgende payload-formaat:

```json
{"cmd":"<cmd>", "data":<data>, "id":<n>}
```

waarbij

- `cmd` is een van de commando’s op deze pagina en **_moet_** als tekenreeks tussen aanhalingstekens worden geplaatst. In plaats van `cmd` kan ook de sleutel `entity` worden gebruikt.
- `data` (of `value`) bevat de waarde van het commando en kan zowel een tekenreeks als een numerieke waarde zijn.
- `id` is een algemeen getal. Gebruik voor een circuit in plaats daarvan `hc`, `dhw`, `hs`, `ahs` of `src`, bijvoorbeeld `"hc":2`.

Nog enkele voorbeelden:

| onderwerp | inhoud | actie |
| --------------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| `ems-esp/boiler` | `{"cmd":"heatingactivated", "data":"on"}` | verwarming in de ketel inschakelen |
| `ems-esp/boiler/heatingactivated` | `{"data":"on"}` | hetzelfde als het bovenstaande commando |
| `ems-esp/boiler` | `{"cmd":"dhw.disinfecting", "data":"on"}` | de desinfectie van warm water in de ketel inschakelen |

Controleer het systeemlogboek om te zien of EMS-ESP de opdracht heeft geaccepteerd.

Het eerste commando in de bovenstaande tabel was geldig en werd daarom geaccepteerd:\
Onderwerp:`ems-esp/boiler` Command/payload: `{"cmd":"heatingactivated", "data":"on"}`

```
[command] Called command boiler/heatingactivated (heating activated) with value on (by mqtt)
```

Een opdracht voor iets dat niet bestaat, wordt niet geaccepteerd. EMS-ESP noteert de reden in het logboek:\
Onderwerp:`ems-esp/boiler` Command/payload: `{"cmd":"bogus", "data":"on"}`

```
[command] Command failed: no 'bogus' in boiler
[mqtt] MQTT command failed with error no 'bogus' in boiler (Not Found)
```

:::note
Je kunt de MQTT-commando's eenvoudig testen met [MQTT Explorer](https://www.mqtt-explorer.com). Maak gewoon verbinding met de MQTT-broker en publiceer de payload naar het topic.
:::

Elke waarde heeft ook een eigen onderwerp, zoals `ems-esp/boiler/dhw/seltemp` en `ems-esp/thermostat/hc1/daytemp`. Zonder circuit maakt `ems-esp/thermostat/daytemp` gebruik van het eerste verwarmingscircuit.

Je kunt MQTT ook gebruiken om een telegram te lezen. Hiervoor moeten in de MQTT-instellingen de opties „Alles, inclusief systeemopdrachten“ en het onderwerp `response` zijn ingeschakeld. Stuur bijvoorbeeld de payload `{"cmd":"send", "data":"0B 88 19 19 02"}` naar `ems-esp/system`. EMS-ESP publiceert vervolgens het antwoord op het topic `ems-esp/response`, bijvoorbeeld `{"src":"08","dest":"0B","type":"19","offset":"19","data":"7D 00","value":32000}`.
