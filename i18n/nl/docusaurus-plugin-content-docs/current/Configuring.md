---
id: Configuring
title: Configuring EMS-ESP
description: Complete guide to configuring EMS-ESP including first-time setup, WiFi, application settings, and customization options
---

# Configureren

Deze pagina volgt de instellingenpagina’s in de WebUI van boven naar beneden. De meeste instellingen spreken voor zich, dus worden alleen de belangrijke beschreven. Items gemarkeerd met „van 3.10.0” komen niet voor in versie 3.9.x.

![Settings. Connectivity, system and maintenance.](/media/screenshot/web_settings.png)

## Eerste installatie

1. **Verbinding maken.** Een nieuwe EMS-ESP start zijn eigen wifi-toegangspunt met de naam `ems-esp`. Maak hier verbinding mee met het wachtwoord `ems-esp-neo`, waarna een inlogscherm verschijnt. Met een ethernetkaart kun je ook het IP-adres ervan openen: `http://ems-esp` of `http://ems-esp.local`.
2. **Log in** met de gebruikersnaam `admin` en het wachtwoord `admin`.
3. **Stel je eigen wachtwoorden in.** Vanaf 3.10.0 moet je het standaard beheerderswachtwoord wijzigen voordat je verder kunt gaan. Als er nog geen wifi-netwerk is ingesteld, kies je ook een nieuw wachtwoord voor het toegangspunt. Je kunt hier ook een gastgebruiker toevoegen die alleen leesrechten heeft.
4. **Maak verbinding met je netwerk** via **Instellingen > Netwerk**. Je kunt dit ook doen via de console via Serial/USB, met `set wifi ssid` en `set wifi password`.
5. **Schakel NTP in** via **Instellingen > NTP**, zodat EMS-ESP de tijd weet. Deze functie staat standaard uitgeschakeld, maar is nodig voor functies zoals [Energy History](Energy-History).

Als u waarschuwingen ziet dat EMS-ESP geen verbinding kan maken met de EMS-bus, of als er Tx- of Rx-fouten optreden, volg dan de handleiding [troubleshooting](Troubleshooting).

:::note
Als je in het logboek de melding 'Rx incomplete telegrams' ziet staan, raak dan niet in paniek. Sommige telegrammen kunnen verloren gaan, wat meestal wordt veroorzaakt door ruis op de lijn.
:::

Bij sommige wijzigingen in 3.10.0 wordt opnieuw om uw wachtwoord gevraagd, bijvoorbeeld bij het inschakelen van Telnet of CORS, of bij het wijzigen van gebruikers. Zie [why](Upgrading.md#why-am-i-asked-for-my-password-again).

## Netwerk

EMS-ESP maakt verbinding via wifi, of via ethernet als je moederbord daarover beschikt. De wifi moet op 2,4 GHz werken; het apparaat kan geen verbinding maken met een 5 GHz-netwerk. Als er een ethernetkabel is aangesloten, wordt wifi niet gebruikt.

**Wifi**

- **SSID** en **wachtwoord** van je netwerk. Gebruik **Scannen** om er een te kiezen.
- **BSSID** koppelt EMS-ESP aan één toegangspunt. Laat dit veld leeg als u alleen de SSID wilt gebruiken.
- **Tx Power**. Zet dit op `Auto`, tenzij je verbindingsproblemen hebt.
- **De Wi-Fi-slaapstand uitschakelen** is standaard ingeschakeld. Dit is betrouwbaarder, maar verbruikt iets meer stroom.
- **Een lagere wifi-bandbreedte gebruiken** kan helpen als het signaal zwak is.

**Ethernet**

- **Force 10 Mbit half-duplex** is alleen bedoeld voor defecte switches of lange kabels.

**Hostnaam en toegang**

- **Hostnaam**. De standaardinstelling is `ems-esp`. Geef elke EMS-ESP een eigen naam als je er meer dan één hebt.
- **mDNS-service inschakelen** zorgt ervoor dat EMS-ESP bereikbaar is als `<hostname>.local`.
- **Schakel CORS** en **CORS-bron** in. Zie [below](#cors-cross-origin-resource-sharing).
- **Toegestane hostnamen** (uit 3.10.0). Het IP-adres, de hostnaam en `<hostname>.local` werken altijd. Als u de WebUI onder een andere naam opent, zoals `ems-esp.fritz.box` of via een reverse proxy, voeg die naam dan hier toe. Open de WebUI via het IP-adres om dit te doen.

**IP-adres**

- **Vast IP-adres gebruiken**. Als deze optie is uitgeschakeld, wijst je router het adres toe (DHCP).

### CORS (Cross-Origin Resource Sharing)

Je hebt CORS alleen nodig wanneer een webpagina op een ander adres de EMS-ESP API vanuit een browser aanroept, bijvoorbeeld een dashboard dat je zelf hebt gemaakt. De Home Assistant-integratie, Node-RED en scripts hebben dit niet nodig.

Stel **CORS Origin** in op het exacte adres van die pagina, bijvoorbeeld `http://homeassistant.local:8123`. Het gebruik van `*` werkt ook, maar dan kan elke website die in een browser op je netwerk is geopend de API aanroepen. Zie [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS) voor meer informatie.

## Toegangspunt

Het toegangspunt is het eigen wifi-netwerk van EMS-ESP, dat wordt gebruikt voor de eerste installatie en als reserve.

- **Access Point inschakelen**. `When network connection not found` is de standaardinstelling. Bij `Never` is er geen fallback, dus controleer eerst of je netwerkinstellingen goed werken.
- **SSID** en **wachtwoord**. Vervang het standaardwachtwoord door je eigen wachtwoord.
- **Voorkeurskanaal**, **Max. aantal clients** en **SSID verbergen**.
- **Adressen**. Het standaardadres is `192.168.4.1`.

## MQTT

**Makelaar**

- **Adres van de broker** en **poort**. De standaardpoort is 1883, of 8883 voor TLS.
- **Gebruikersnaam** en **wachtwoord** zijn optioneel, maar worden aanbevolen. De Mosquitto-broker heeft deze gegevens standaard nodig, dus houd hier rekening mee wanneer je de Home Assistant-add-on gebruikt.
- **Client-ID** identificeert de EMS-ESP bij de broker en is optioneel. Gebruik voor elke EMS-ESP een ander Client-ID.
- **Base** is het eerste deel van elk onderwerp; standaard is dit `ems-esp`. Dit moet uniek zijn wanneer meerdere EMS-ESP’s dezelfde broker gebruiken.
- **Keep Alive**. De standaardinstelling is 60 seconden.
- **TLS inschakelen** zorgt ervoor dat de verbinding wordt versleuteld. **Controleer de broker aan de hand van** een CA-certificaat of de SHA-1-vingerafdruk van het certificaat van de broker, zodat EMS-ESP alleen verbinding maakt met uw broker. Zie [Securing your gateway](Securing.md#mqtt).

**Gedrag**

- **Via MQTT ontvangen commando's** (van 3.10.0) bepaalt wat er gebeurt met een bericht dat naar EMS-ESP wordt verzonden. Commando's die met de retain-vlag worden verzonden, worden altijd genegeerd.
  - `Off, Only Read Values`.
  - `Change values and run commands` is de standaardinstelling en volstaat voor Home Assistant.
  - `Everything, Also System Commands` is nodig als je naar `system/...`-onderwerpen publiceert, zoals `system/restart`.
- **QoS**. Quality of Service, 0, 1 of 2. De standaardwaarde 0 is geschikt voor de meeste systemen. Bij 1 wordt gegarandeerd dat een bericht aankomt, maar dit gaat gepaard met iets meer netwerkverkeer.
- **Set Clean Session**. Laat deze optie uitgeschakeld (standaardinstelling) wanneer u een domoticasysteem gebruikt.
- **Altijd ‘Retain Flag’ instellen** zorgt ervoor dat alle berichten op de broker worden bewaard. Standaard uitgeschakeld.
- **De uitvoer van commando's publiceren naar een `response`-topic** publiceert de resultaten van commando's naar een topic met de naam `response`, zoals commando's die via MQTT worden verzonden. Standaard uitgeschakeld.

**Onderwerpen en inhoud**

- **Topic/payload-indeling**. `Nested in a single topic` is de standaardinstelling en groepeert de gegevens van een apparaat in één onderwerp, met JSON-objecten zoals `dhw` in `boiler_data` en `hc1` in `thermostat_data`. `As Individual Topics` splitst deze op in `boiler_data_dhw`, `thermostat_data_hc1` enzovoort. De analoge en temperatuursensoren blijven elk in één topic, maar worden op naam weergegeven.
- **Onderwerpen met één waarde publiceren bij wijziging**: elke waarde wordt direct in een eigen onderwerp gepubliceerd. Niet beschikbaar wanneer MQTT Discovery is ingeschakeld.
- **Publiceren naar commando-topics (ioBroker)** publiceert de waarden naar dezelfde topics die voor commando’s worden gebruikt. Deze optie verschijnt wanneer de bovenstaande optie is ingeschakeld.

**Ontdekking**

- **MQTT Discovery inschakelen** zorgt ervoor dat de entiteiten automatisch in Home Assistant worden aangemaakt, en gedeeltelijk ook in Domoticz.
- **Type detectie**. Kies `Home Assistant` of een van de twee opties voor Domoticz. Met `Domoticz (latest)` kun je getallen, waarden van on/off en lijsten wijzigen. `Domoticz` is bedoeld voor oudere versies van Domoticz: daar zijn getallen alleen-lezen. Zie [Domoticz](Domoticz).
- **Voorvoegsel voor de discovery-onderwerpen**. De standaardinstelling is `homeassistant`.
- **Formaat van entiteits-ID's**. Als je dit wijzigt, worden alle entiteiten in Home Assistant hernoemd.
  - `Single instance, long name (v3.4)` is de oude indeling.
  - `Single Instance, Short Name` is de standaardinstelling en wordt aanbevolen. Hierbij wordt de korte entiteitsnaam gebruikt, die je kunt vinden onder **Modules > Aanpassingen**.
  - `Multiple Instances, Short Name` is nodig wanneer je meer dan één EMS-ESP hebt. Het plaatst de basisnaam voor elke entiteits-ID, waardoor deze uniek worden.
- **Invoerformaat voor getallen** (alleen Home Assistant) geeft getallen weer in de vorm van een invoerveld of een schuifbalk. Schuifbalken worden alleen gebruikt voor getallen met een bereik kleiner dan 100.

**Publicatiefrequenties**

Hoeveel seconden er tussen publicaties moeten zitten, per type apparaat. De standaardinstelling is 10 seconden, en 60 voor `Default` (alles zonder eigen instelling) en `Heartbeat`. Stel deze waarde in op 0 om bij elke wijziging te publiceren.

## Toepassing

Gebruik het vak **Zoek instellingen** bovenaan om snel een instelling te vinden.

### Algemeen

- **Systeemnaam** is een naam die je voor deze EMS-ESP kiest.
- **Taal (voor apparaatentiteiten)** bepaalt de taal van de entiteitsnamen in de WebUI en in MQTT Discovery. De standaardtaal is Engels. Als je dit wijzigt terwijl je Home Assistant gebruikt, moet je mogelijk de oude EMS-ESP-vermeldingen verwijderen (**Instellingen > Apparaten & Diensten > MQTT**) en EMS-ESP opnieuw opstarten.
- **Automatisch controleren op firmware-updates** zoekt af en toe naar een nieuwere versie. Standaard uitgeschakeld. Er wordt niets geïnstalleerd.
- **Temperatuurwaarden omrekenen naar Fahrenheit**. Voor onze Amerikaanse vrienden.

### EMS-bus \{#ems-bus\}

- **EMS Tx-modus** geeft aan hoe EMS-ESP telegrammen via de EMS-bus verzendt. Kies de modus die het beste bij uw systeem past en let op Tx-fouten op de statuspagina of via `show ems` in de console. Een wijziging wordt onmiddellijk doorgevoerd.
  - `Off` verstuurt helemaal niets.
  - `EMS` is bedoeld voor EMS1.0-systemen, maar is ook compatibel met de meeste andere busprotocollen.
  - `EMS+` is ontworpen om beter te werken op EMS2.0/EMS+-systemen.
  - `HT3` voor Heatronics3, voornamelijk gebruikt door Junkers.
  - `Hardware` maakt gebruik van de eigen hardware van de ESP om het telegram te verzenden. Dit is de snelste en meest efficiënte methode, maar werkt alleen op bepaalde systemen.
  - `Auto` is de standaardinstelling. Het systeem controleert de ontvangen telegrammen om te kiezen tussen `EMS`, `EMS+` en `HT3`.
- **EMS-bus-ID**. Het EMS-ESP-apparaat doet zich voor als een apparaat op de bus. Behoud de standaardinstelling `Gateway 2 (0x49)`, tenzij u meer dan één EMS-gateway gebruikt of er een conflict ontstaat met een ander apparaat. Tot versie 3.8.1 was de standaardinstelling `Service Key (0x0B)`, die ook door onderhoudstechnici wordt gebruikt. Als u deze instelling nog steeds gebruikt, wijzig deze dan of schakel EMS-ESP uit vóór onderhoudswerkzaamheden, anders kunnen zij geen verbinding maken met uw verwarmingssysteem.
- **De alleen-lezenmodus inschakelen** blokkeert alle schrijfbewerkingen naar je verwarmingssysteem. EMS-ESP verstuurt nog steeds leesverzoeken, omdat het die nodig heeft om je apparaten te detecteren. Als je helemaal niets wilt versturen, stel je de Tx-modus in op `Off`.
- **De EMS-apparaten beschermen tegen herhaalde en frequente schrijfbewerkingen** (uit 3.10.0) is standaard ingeschakeld. Deze functie slaat herhaalde schrijfbewerkingen over en geeft een waarschuwing wanneer er meer dan 10 schrijfbewerkingen per minuut naar één entiteit plaatsvinden. Zie [Limit how often values are written](Securing.md#limit-how-often-values-are-written).
- **Start de ketel met de geforceerde verwarming uitgeschakeld**. Zie [Force Heating Off](Special-Functions.md#force-heating-off).
- **‘Remote uitschakelen bij ontbrekende kamertemperatuur’** is een veiligheidsfunctie voor [remote thermostats](Special-Functions.md#remote-thermostats) die door EMS-ESP wordt gesimuleerd. De simulatie wordt gestopt wanneer er binnen de **Remote Timeout** geen nieuwe kamertemperatuur binnenkomt. Bij 3.10.0 wordt dit in minuten aangegeven, niet in uren, dus stel deze waarde na de upgrade opnieuw in.
- **Douchetimer inschakelen** meet hoe lang het warme water stroomt en verstuurt de duur via een MQTT-bericht. **Wachttijd** geeft aan hoe lang het water moet stromen voordat het als een douchebeurt wordt geteld; standaard is dit 180 seconden.
- **Douchewaarschuwing inschakelen** waarschuwt je met koud water wanneer je te lang onder de douche staat. Hiervoor is de douchetimer nodig. **Trigger Time** is het moment waarop de functie start (standaard 7 minuten) en **Cold Shot Duration** is hoe lang het water koud blijft (standaard 10 seconden). De boiler gaat hiervoor in de testmodus, wat mogelijk niet bij alle boilers werkt, dus wees voorzichtig!

### Board

**Bordprofiel**. Een profiel stelt de GPIO-pinnen in voor een gangbaar ESP32-bord of een EMS-gateway. Als je dit wijzigt, wordt EMS-ESP opnieuw opgestart. De volgende profielen zijn beschikbaar:

| `profile name` | `based on board` | `led` | `led type` | `dallas` | `rx` | `tx` | `button` | `phy_type` | `eth_power` | `eth_phy_addr` | `eth_clock_mode` |
| -------------- | --------------------------- | ----- | ---------- | -------- | ---- | ---- | -------- | ---------- | ----------- | -------------- | ---------------------------- |
| S32 | BBQKees Gateway S32 | 2     | LED | 18 | 23   | 5    | 0 | | | | |
| E32 | BBQKees Gateway E32 | 2     | LED | 4 | 5    | 17   | 33 | LAN8720    | 16 | 1 | ingang naar GPIO0 |
| E32V2 | BBQKees Gateway E32 V2 | 2     | LED | 14 | 4    | 5    | 34 | LAN8720    | 15 | 0 | uitgang via GPIO0 |
| E32V2_2 | BBQKees Gateway E32 V2.2    | 32    | RGB-LED    | 14 | 4    | 5    | 34 | LAN8720    | 15 | 0 | uitgang via GPIO0 |
| S32S3 | BBQKees Gateway S3 | 2     | LED | 18 | 5    | 17   | 0 | | | | |
| MH-ET | MH-ET Live D1 Mini | 2     | LED | 18 | 23   | 5    | 0 | | | | |
| NODEMCU | NodeMCU 32S | 2     | LED | 18 | 23   | 5    | 0 | | | | |
| LOLIN | Lolin D32 | 2     | LED | 18 | 17   | 16   | 0 | | | | |
| OLIMEX | Olimex ESP32-EVB | 0     | LED | 0 | 36   | 4    | 34 | LAN8720    | -1 | 0 | ingang naar GPIO0 |
| OLIMEXPOE | Olimex ESP32-POE | 0     | LED | 0 | 36   | 4    | 34 | LAN8720    | 12 | 0 | uitgang via GPIO17, geïnverteerd |
| OLIMEXPOEW     | Olimex ESP32-POE-ISO WROVER | 0     | LED | 0 | 36   | 4    | 34 | LAN8720    | 12 | 0 | uitgang via GPIO0 |
| C3MINI | Lolin C3 Mini | 7     | RGB-LED    | 1 | 4    | 5    | 9 | | | | |
| S2MINI | Lolin S2 Mini | 15    | LED | 7 | 11   | 12   | 0 | | | | |
| S3MINI | Liligo S3 | 17    | LED | 18 | 8    | 5    | 0 | | | | |

Een `0` in plaats van `led` of `dallas` betekent dat het bord er geen heeft. De eerste versie van de C3 Mini heeft een gewone LED.

Om de pinnen zelf in te stellen, schakel je **Developer Mode** in onder [Advanced](#advanced) en kies je `Custom`. Vervolgens verschijnen de volgende instellingen:

- **Rx GPIO** en **Tx GPIO**. Sluit deze aan op de RX- en TX-pinnen van de EMS-interfacekaart. Dit kunnen vrijwel alle vrije pinnen zijn.
- **GPIO-knop**. De knop is een pull-up en heeft de volgende functie:
  - Door te dubbelklikken worden de wifi-instellingen gewist, waardoor EMS-ESP terugvalt op zijn eigen toegangspunt.
  - Als je de knop 3 seconden ingedrukt houdt en vervolgens loslaat, wordt EMS-ESP opnieuw opgestart.
  - Als je de knop 9,5 seconden ingedrukt houdt, wordt het apparaat teruggezet naar de fabrieksinstellingen. Het LED-lampje knippert 5 seconden geel, waarna alle instellingen worden gewist en EMS-ESP opnieuw opstart.
  - Opnieuw opstarten en het terugzetten naar de fabrieksinstellingen hebben geen effect wanneer **Fabrieksinstellingen uitschakelen** is ingeschakeld.
- **Temperatuur GPIO**. De pin voor externe temperatuursensoren. De Dallas-chips DS1822, DS18S20, DS18B20 en DS1825 worden ondersteund, inclusief hun ‘parasite’-versies. Je kunt maximaal 20 sensoren op één lijn aansluiten. Met 0 wordt deze functie uitgeschakeld.
- **LED GPIO** en **LED-type** (een gewone LED of een RGB-LED). 0 schakelt de LED uit.
- **Eth PHY-type** is de Ethernet-chip: `LAN8720`, `TLK110` of `RTL8201`. Wanneer je er een kiest, kun je ook de voedingspin instellen (-1 schakelt deze uit), evenals het I²C-adres en de klok.

:::note
Op ESP32-ontwikkelingsboards zijn vaak ook pinnen te vinden met de aanduiding RX en TX. Deze zijn echter meestal aangesloten op de USB-chip en kunnen niet worden gebruikt voor het EMS-interfacecircuit.
:::

### Sensoren

- Met **Analoge sensoren inschakelen** kun je vrije GPIO’s gebruiken als digitale ingang of uitgang, pulsteller, spanningsmeter (ADC) en meer. Zie [Analog and Temperature Sensors](Sensors).
- **1-Wire-parasitaire voeding inschakelen**. Schakel deze optie in als je Dallas-temperatuursensoren gebruikmaken van parasitaire voeding.

### Opmaakopties

- **Boolean Format Web** geeft weer hoe on/off-waarden er in de WebUI uitzien.
- **Booleaanse notatie API/MQTT** is de manier waarop ze in MQTT-payloads en de API worden weergegeven.
- **Enum-formaat API/MQTT** geeft aan hoe waarden uit een lijst worden weergegeven: als tekst (`Value`) of als hun positie in de lijst (`Index`). Met `Index` toont Home Assistant `0, 1, 2` in plaats van bijvoorbeeld `off, hot, cold`.

### Diensten

- **Telnet-console inschakelen** opent de [Console](Console) op poort 23. Telnet is niet versleuteld, dus laat deze optie uitgeschakeld als u er geen gebruik van maakt. Bij nieuwe installaties vanuit 3.10.0 is deze optie standaard uitgeschakeld. Bij bestaande installaties blijft de instelling ongewijzigd.
- **Modbus inschakelen** start de Modbus TCP-server. Hiervoor is een kaart met PSRAM nodig en deze optie is standaard uitgeschakeld. Zie [Modbus Settings](Modbus-Settings).
- **Syslog inschakelen** stuurt het logbestand naar een andere computer:
  - **Host** is het adres van de syslog-server.
  - **Poort**. De standaardwaarde is 514, waarbij gebruik wordt gemaakt van UDP (niet TCP).
  - **Logniveau** is het meest gedetailleerde niveau dat wordt verzonden. De standaardinstelling is `ERR`. `ALL` verzendt veel gegevens, dus gebruik dit met de nodige voorzichtigheid.
  - **Mark Interval** verstuurt om de zoveel seconden een `mark`-bericht, waarmee wordt aangetoond dat de verbinding nog steeds werkt. Met 0 wordt deze functie uitgeschakeld.

  EMS-ESP maakt gebruik van het [RFC5424](https://datatracker.ietf.org/doc/html/rfc5424)-protocol, dus je server moet dat protocol ondersteunen en niet alleen RFC3164 (BSD Syslog).
- Met **E-mailmeldingen inschakelen** kan EMS-ESP e-mails versturen, bijvoorbeeld voor [Alerts](Alerts). Hiervoor is een printplaat met PSRAM nodig. Vul de gegevens van je e-mailserver in en gebruik **Test-e-mail verzenden** om deze te controleren.

### Geavanceerd \{#advanced\}

- **EMS-telegrammen in hexadecimale notatie vastleggen**: hiermee worden de telegrammen in het logboek als onbewerkte hexadecimale waarden vastgelegd.
- **LED verbergen** schakelt de LED uit wanneer alles naar behoren werkt. De LED blijft branden tijdens het opstarten of wanneer er een probleem is.
- **CPU-snelheid verlagen** verlaagt de processorsnelheid naar 160 MHz (80 MHz op de ESP32-C3). Dit bespaart stroom en vermindert de warmteontwikkeling, maar maakt de EMS-ESP trager. Hiervoor is een herstart nodig.
- Met de **ontwikkelaarsmodus** kun je een `Custom`-bordprofiel kiezen en kunnen beheerders consolecommando's uitvoeren op de pagina Systeemlogboek.
- **Fabrieksinstellingen resetten uitschakelen** voorkomt dat de fabrieksinstellingen worden hersteld, of dit nu via de knop, de WebUI of een commando gebeurt. De knop zorgt er ook niet langer voor dat EMS-ESP opnieuw wordt opgestart.

## NTP

- **Tijdzone**. De standaardinstelling is "Europe/Amsterdam". Kies een van de [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)-tijdzones.
- **NTP inschakelen** haalt de tijd op via internet. Deze functie is standaard uitgeschakeld. Als deze functie niet is ingeschakeld, gebruik dan **Tijd instellen** om de klok handmatig in te stellen.
- **NTP-server**. De standaardinstelling is `time.google.com`. Je kunt een lokale server gebruiken of een andere, zoals `pool.ntp.org`.
- **De klok van de thermostaat instellen**: hiermee stelt u de datum en tijd in op uw EMS-thermostaat, in de tijdzone van EMS-ESP of in een eigen tijdzone. Bij nieuwe installaties van 3.10.0 is deze functie standaard uitgeschakeld.

## Beveiliging

Onder **Instellingen > Beveiliging > Gebruikers** wordt weergegeven wie de WebUI en de Telnet-console mag gebruiken. Beheerders kunnen alles wijzigen. Gasten kunnen waarden bekijken en de opdrachten uitvoeren die voor gasten zijn toegestaan. Bij een nieuwe installatie is alleen de gebruiker `admin` aanwezig.

**Instellingen > Beveiliging > API-sleutels** (van 3.10.0) is bedoeld voor integraties zoals Prometheus, Node-RED of scripts die de `/api` aanroepen. Met een "Lezen"-sleutel kun je waarden lezen, met een "Lezen en schrijven"-sleutel kun je ook waarden en instellingen wijzigen. De sleutel wordt slechts één keer weergegeven, dus kopieer deze meteen. Zie [Securing your gateway](Securing.md#passwords-and-accounts).

## Modules

Via **Instellingen > Modules** kunt u externe uitbreidingsmodules in- of uitschakelen. Bij de meeste installaties zijn er geen.

## Download/Upload

- **Systeemback-up** slaat alle EMS-ESP-instellingen op in een bestand. Wachtwoorden en sleutels worden standaard niet opgenomen in 3.10.0. Vink "Wachtwoorden en sleutels opnemen" aan als u naar een nieuw apparaat wilt overstappen, en bewaar dat bestand op een veilige plek. Bij het terugzetten van een back-up wordt EMS-ESP opnieuw opgestart.
- **Verwarmingsinstellingen** (van 3.10.0) slaat de huidige instellingen van uw ketel, thermostaat en andere EMS-apparaten op, zodat u deze later weer kunt herstellen.
- **Foutcodepakketten** (van 3.10.0) voegen uitleg toe bij de foutcodes van een fabrikant. Hiervoor is een printplaat nodig met minimaal 16 MB flashgeheugen.
- **Gegevens exporteren** is bedoeld voor ondersteuning. Je kunt deze bestanden niet opnieuw uploaden.

## EMS-ESP-firmware

Geeft je versie weer en installeert updates. Zie [Upgrading the firmware](Upgrading).

## Entiteiten aanpassen \{#customizing-entities\}

**Modules > Aanpassingen** geeft een overzicht van alle entiteiten van een apparaat, inclusief die zonder waarde. Een entiteit zonder waarde wordt wel ondersteund door EMS-ESP, maar niet door uw ketel of thermostaat, en wordt daarom niet weergegeven op het dashboard of in Home Assistant. Vanaf 3.10.0 kunnen alleen beheerders aanpassingen wijzigen.

Voor elke entiteit kun je:

- als favoriet markeren
- het op alleen-lezen zetten
- het uitsluiten van MQTT en de API
- het verbergen op de pagina ‘Apparaten’
- het uit het geheugen verwijderen, waardoor je geheugen bespaart wanneer je het niet nodig hebt
- de naam wijzigen, en voor getallen ook de minimum- en maximumwaarde. Vanaf 3.10.0 weigert EMS-ESP een waarde buiten dit bereik in te voeren.

Je kunt ook het apparaat zelf een andere naam geven.

## Andere pagina's in het menu ‘Modules’

- <span id="adding-analog-and-temperature-sensors">[Analog and Temperature Sensors](Sensors)</span>
- <span id="scheduling-actions">[Scheduler](Scheduler)</span>
- <span id="adding-custom-entities">[Custom Entities](Custom-Entities)</span>
- [Profiles](Profiles), [Alerts](Alerts) en [Spot Price](Spot-Price) (uit 3.10.0)
