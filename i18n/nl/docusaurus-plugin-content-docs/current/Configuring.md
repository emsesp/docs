---
id: Configuring
title: Configuring EMS-ESP
description: Complete guide to configuring EMS-ESP including first-time setup, WiFi, application settings, and customization options
---

# Configureren

## Eerste installatie

De standaard 'fabrieksinstelling' start een wifi-toegangspunt met de naam `ems-esp`. Maak hier verbinding mee met het WPA-wachtwoord `ems-esp-neo`. Wanneer er een inlogscherm (captive portal) verschijnt, log dan in met de gebruikersnaam `admin` en het wachtwoord `admin`. Deze gegevens kunnen later worden gewijzigd. Als u een ethernetkaart hebt, kunt u rechtstreeks verbinding maken met het IP-adres ervan of via `http://ems-esp` of `http://ems-esp.local`.

Nu bent u klaar om de instellingen verder te configureren. Als u nog geen verbinding hebt met uw wifi-netwerk, moet u dit eerst doen via de pagina Instellingen->Netwerk. U kunt dit ook via de console doen wanneer u bent aangesloten op een Serial/USB-poort en de commando’s `set wifi ssid` en `set wifi password` gebruikt.

Als je waarschuwingen krijgt dat er geen verbinding kon worden gemaakt met de EMS-bus, of als er Tx- of Rx-fouten optreden, volg dan de handleiding [troubleshooting](Troubleshooting).

:::note
Als je in het logboek de melding 'Rx incomplete telegrams' ziet staan, raak dan niet in paniek. Sommige telegrammen kunnen verloren gaan, wat meestal wordt veroorzaakt door ruis op de lijn.
:::

In het volgende gedeelte worden enkele belangrijke instellingen beschreven die via de WebUI kunnen worden aangepast; deze zijn te vinden onder het kopje ‘Instellingen’. De meeste spreken voor zich, dus hier worden alleen de belangrijkste beschreven.

## Toepassingsinstellingen

### Diensten

- **Telnet-console inschakelen**. Deze optie is standaard ingeschakeld en stelt gebruikers in staat verbinding te maken met de onbeveiligde Telnet-server op poort 23.
- **Modbus inschakelen**. Deze functie is standaard uitgeschakeld en stelt gebruikers in staat verbinding te maken met de Modbus TCP-server (standaardpoort 502). Vanwege beperkte geheugenruimte is deze functie alleen beschikbaar op kaarten met extra PSRAM.
- **Syslog inschakelen**:
  - **IP** is het IP-adres van een syslog-server voor het vastleggen van logbestanden op afstand. Laat dit veld leeg als u geen gebruik maakt van SysLog. Let op: EMS-ESP maakt gebruik van het standaard [RFC5424](https://datatracker.ietf.org/doc/html/rfc5424)-protocol. Zorg er dus voor dat uw syslog-server is geconfigureerd om deze berichten te verwerken en niet bijvoorbeeld RFC3164 (BSD Syslog).
  - **Poort** indien je een ander poortnummer gebruikt. De standaardwaarde is 514. Er wordt gebruikgemaakt van UDP (niet van TCP).
  - **Logniveau** bepaalt het maximale logniveau voor gerapporteerde berichten. Het hoogste niveau is DEBUG; hierbij worden veel loggegevens verzonden, dus wees voorzichtig bij het gebruik ervan.
  - **Mark Interval** verstuurt een speciaal `mark`-bericht naar de SysLog. Dit is handig voor het meten van de tijd tussen gebeurtenissen.

### Sensoren

- **Analoge sensoren inschakelen**. Hiermee kan elke GPIO signalen registreren, of het nu gaat om een digitale I/O, een pulsteller of een ADC die mV meet. Er zijn ook nog veel meer opties beschikbaar. Let op: de `Factor` is een deler.
- **1-Wire-parasitaire voeding inschakelen**. Selecteer deze optie wanneer u (Dallas) temperatuursensoren met parasitaire voeding gebruikt.

### Opmaakopties

- **Taal**. Hiermee stel je de taal in die wordt gebruikt voor de namen van EMS-apparaatentiteiten, zoals weergegeven in de WebUI onder ‘Apparaten’ en op het dashboard, en ook voor MQTT-detectie. De standaardtaal is Engels. Wanneer u Home Assistant gebruikt en de taal wijzigt, moet u voor de zekerheid mogelijk de eerdere EMS-ESP MQTT-vermeldingen verwijderen (via HA’s Instellingen -> Apparaten & Diensten -> MQTT) en EMS-ESP opnieuw opstarten.
- **Dashboard voor Booleaanse formaten**. Zo worden Booleaanse waarden weergegeven in de WebUI en in MQTT-payloads.
- **Booleaanse notatie API/MQTT**. Zo worden booleaanse waarden weergegeven in de MQTT-payloads en de JSON-uitvoer van de API.
- **Enum-formaat API/MQTT**. Zo worden lijstwaarden weergegeven in de MQTT-payloads en de API-JSON: ofwel op basis van hun waarde, ofwel op basis van hun indexpositie binnen de lijst. Als je Home Assistant gebruikt, zie je voor sommige entiteiten echter geen waarden, maar gehele getallen; in plaats van bijvoorbeeld `off, hot, cold` wordt dan `0, 1, 2` weergegeven.
- **Temperatuurwaarden omrekenen naar Fahrenheit**. Voor onze Amerikaanse vrienden.
- **EMS-telegrammen in hexadecimale notatie loggen** zorgt ervoor dat de telegrammen overal in onbewerkte vorm als hexadecimale waarden worden opgeslagen.

### Hardware-instellingen

- **Boardprofiel**. Boardprofielen zijn vooraf geconfigureerde GPIO-instellingen voor een reeks veelgebruikte ESP32-ontwikkelingsboards en EMS Gateway-circuits. De volgende profielen zijn beschikbaar:

| `profile name` | `based on board` | `led` | `dallas` | `rx` | `tx` | `button` | `phy_type` | `eth_power` | `eth_phy_addr` | `eth_clock_mode` |
| -------------- | ---------------------- | ----- | -------- | ---- | ---- | -------- | ---------- | ----------- | -------------- | ---------------------------- |
| S32 | BBQKees Gateway S32    | 2     | 18 | 23   | 5    | 0 | | | | |
| E32 | BBQKees Gateway E32    | 2     | 4 | 5    | 17   | 33 | LAN8720    | 16 | 1 | ingang naar GPIO0 |
| E32V2 | BBQKees Gateway E32 V2 | 2     | 14 | 4    | 5    | 34 | LAN8720    | 15 | 0 | uitgang via GPIO0 |
| S32S3 | BBQKees Gateway S3     | 2     | 18 | 5    | 17   | 0 | | | | |
| MH-ET | MH-ET Live D1 Mini     | 2     | 18 | 23   | 5    | 0 | | | | |
| NODEMCU | NodeMCU 32S | 2     | 18 | 23   | 5    | 0 | | | | |
| LOLIN | Lolin D32 | 2     | 18 | 17   | 16   | 0 | | | | |
| OLIMEX | Olimex ESP32-EVB | 0     | 0 | 36   | 4    | 34 | LAN8720    | -1 | 0 | ingang naar GPIO0 |
| OLIMEXPOE | Olimex ESP32-POE | 0     | 0 | 36   | 4    | 34 | LAN8720    | 12 | 0 | uitgang via GPIO17, geïnverteerd |
| C3MINI | Lolin C3 Mini | 7     | 1 | 4    | 5    | 9 | | | | |
| S2MINI | Lolin S2 Mini | 15    | 7 | 11   | 12   | 0 | | | | |
| S3MINI | Liligo S3 | 17    | 18 | 8    | 5    | 0 | | | | |

Om een aangepast bord te configureren, moet je eerst `Developer mode` inschakelen. Als je `Custom` kiest, verschijnen de volgende extra instellingen waarmee je de GPIO’s handmatig kunt aanpassen aan je eigen bord. Je kunt ook op elk moment `Custom` selecteren om de huidige instellingen van het bordprofiel weer te geven, zonder deze op te slaan.

_Aangepaste instellingen voor het bord:_

- **Rx GPIO**. Dit is de GPIO-pin waaraan het Rx-signaal is toegewezen. Standaard is dit GPIO 23, maar het kan vrijwel elke vrije pin zijn. Sluit deze GPIO-pin aan op de RX-poort op de EMS-interfacekaart.
- **Tx GPIO**. Dit is de GPIO-pin waaraan het Tx-signaal is toegewezen. Standaard is dit GPIO 5, maar het kan vrijwel elke vrije pin zijn. Sluit deze GPIO-pin aan op de TX-poort op de EMS-interfacekaart.
- **Knop GPIO**. Dit is de GPIO-pin waaraan de knop is toegewezen. Het is een pull-up. De knop wordt voor verschillende functies gebruikt. Een enkele klik doet niets. Een dubbele klik wist de wifi-instellingen, waardoor EMS-ESP terugvalt op zijn eigen toegangspunt. Als je de knop 3 seconden ingedrukt houdt en vervolgens loslaat, wordt EMS-ESP opnieuw opgestart. Als je de knop 9,5 seconden ingedrukt houdt, wordt een fabrieksreset uitgevoerd: de LED knippert 5 seconden geel, waarna alle instellingen worden gewist en EMS-ESP opnieuw opstart. Opnieuw opstarten en de fabrieksreset hebben geen effect als de fabrieksreset in de instellingen is uitgeschakeld.
- **Temperatuur-GPIO**. Dit is de pin waarop eventuele externe temperatuursensoren worden aangesloten. De Dallas-chips DS1822, DS18S20, DS18B20 en DS1825 worden ondersteund, inclusief hun parasitaire varianten, en kunnen ook in serie worden geschakeld op één enkele lijn, tot maximaal 100 sensoren.
- **LED GPIO**. Dit is de pin voor de LED; standaard is dit de ingebouwde LED op het ESP-ontwikkelingsbord.
- **Eth PHY-type**. Dit is het type Ethernet-chip dat wordt gebruikt.

:::note
Op ESP32-ontwikkelingsboards zijn vaak ook pinnen te vinden met de aanduiding RX en TX. Deze zijn echter meestal aangesloten op de USB-chip en kunnen niet worden gebruikt voor het EMS-interfacecircuit.
:::

- **EMS Tx-modus**. De Tx-modus is de modus waarin EMS-ESP telegrammen via de EMS-bus verzendt. Kies de modus die het beste bij uw systeem past en let op Tx-fouten in het webdashboard en `show ems` in de console. Het wijzigen van de waarde heeft onmiddellijk effect.
  - `EMS` is de standaardinstelling voor EMS1.0-systemen, maar is ook compatibel met de meeste andere busprotocollen.
  - `EMS+` is ontworpen om beter te werken op EMS2.0/EMS+-systemen.
  - `HT3` voor Heatronics3, voornamelijk gebruikt door Junkers.
  - `Hardware` maakt gebruik van de interne hardware van de ESP om het telegram te verzenden. Telegrammen worden onmiddellijk verzonden. Dit is de snelste en meest efficiënte methode, maar werkt alleen op bepaalde systemen.
  - `Auto` controleert de ontvangen bustelegrammen om het optimale tijdstip voor `EMS`, `EMS+` of `HT3` te bepalen.
- **EMS-bus-ID**. De EMS-ESP kan meerdere apparaten simuleren. Houd de standaardinstelling `Gateway 2 (0x49)` aan, tenzij je meer dan één EMS gateways/interface-kaart gebruikt of er conflicten zijn met andere EMS-apparaten. Het is belangrijk om te weten dat de servicesleutel (0x0B), die tot en met EMS-ESP-versie 3.8.1 als standaard wordt gebruikt, ook door gecertificeerde service/maintenance-technici wordt gebruikt bij het onderhoud van uw verwarmingssystemen, wat tot conflicten kan leiden. Zorg ervoor dat u de EMS-ESP uitschakelt vóór onderhoudswerkzaamheden of wijzig de EMS-bus-ID voordat de technici arriveren; anders kunnen zij geen verbinding maken en uw verwarmingssysteem niet onderhouden.
- **Schakel de alleen-lezenmodus in**. Hierdoor worden alle uitgaande Tx-schrijfopdrachten naar de EMS-bus uitgeschakeld, waardoor de EMS-ESP in feite in de luistermodus wordt gezet. Tx is echter wel nodig om EMS-apparaten te detecteren (aangezien deze een Version-opdracht versturen). Als u de EMS-ESP expliciet in een lees-only/sniffer-modus wilt zetten, gebruikt u `set tx_mode 0` vanaf de console.
- **LED verbergen**. Schakelt de LED uit in de normale bedrijfsmodus. De LED blijft branden tijdens het opstarten of wanneer er verbindingsproblemen zijn.
- **CPU-snelheid verlagen**. Hiermee wordt de ESP ondergeklokt naar 160 MHz, wat energie en warmte bespaart en de levensduur van de chip verlengt, ten koste van de prestaties en de responstijd. EMS-ESP moet opnieuw worden opgestart.

### Speciale functies

- **De ontwikkelaarsmodus** schakelt geavanceerde functies in de WebUI in, zoals de opdracht ‘Lezen’ uit het systeemlogboek en het configureren van een aangepast bord.
- **Start de ketel met de geforceerde verwarming uitgeschakeld**.
- **Uitschakelen op afstand bij ontbrekende kamertemperatuur**. Dit is een veiligheidsfunctie die voorkomt dat de ketel start wanneer de gesimuleerde kamertemperatuursensor ontbreekt of niet werkt.
- **Douchetimer inschakelen**. Schakel deze functie in om bij te houden hoe lang het warme water stroomt; er wordt dan een MQTT-bericht verzonden met de duur. De timer start pas na minimaal 2 minuten.
- **Douchewaarschuwing inschakelen**. Deze functie is nog enigszins experimenteel en werkt mogelijk niet bij alle boilers. Na 7 minuten (instelbaar) warm water laten lopen, wordt er een waarschuwing gegeven door gedurende 10 seconden (ook instelbaar) koud water te laten lopen. De boiler schakelt hiervoor over naar de testmodus, dus wees voorzichtig bij het gebruik!

## Netwerkconfiguratie

Via de pagina ‘Netwerk’ kun je EMS-ESP verbinden met je thuisnetwerk. Je kunt kiezen tussen wifi en ethernet, mits de hardwarekaart dit ondersteunt. Let op: de wifi moet van het type 2.4GHz/WPA2 zijn. Er kan geen verbinding worden gemaakt met een 5 GHz wifi-toegangspunt.

### CORS (Cross-Origin Resource Sharing)

Wanneer CORS is ingeschakeld, worden aan elk webverzoek nieuwe HTTP-headers toegevoegd, zodat de web-API `fetch`- en `XMLHttpRequest`-verzoeken over verschillende domeinen heen kan uitvoeren. Hiermee wordt de pre-flight-controle uitgeschakeld, die standaard het same-origin-beleid volgt. Zie [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS) voor meer informatie. Er is ook een browser-add-on genaamd „CORS unblock“ die op dezelfde manier werkt.

Schakel deze functie in wanneer je via een VPN werkt of wanneer er andere servers (zoals Grafana) op andere domeinen draaien die verzoeken sturen naar de API van EMS-ESP.

## MQTT instellen

- **Adres van de broker**. Gebruik het IP-adres, niet een FQDN.
- **Poort**. De standaardwaarden zijn 1883 en 8883 voor SSL.
- **TLS inschakelen** versleutelt de verbinding met de broker. **Controleer de broker aan de hand van** een CA-certificaat of de SHA-1-vingerafdruk van het certificaat van de broker, zodat EMS-ESP alleen verbinding maakt met uw broker. Zie [Securing your gateway](Securing.md#mqtt).
- **Basis**. Alle onderwerpen worden voorafgegaan door `Base`, dus dit is belangrijk. Zorg ervoor dat dit uniek is wanneer je meer dan één EMS-ESP bij dezelfde broker gebruikt.
- **Client-ID**. Dit wordt intern gebruikt om EMS-ESP bij de broker te identificeren en is optioneel. Let op: aan MQTT-onderwerpen wordt de hostnaam (standaard `ems-esp`) toegevoegd, en niet de client-ID. Gebruik dit wanneer u meerdere apparaten hebt.
- **Gebruikersnaam** en **wachtwoord** zijn optioneel, maar worden om veiligheidsredenen aanbevolen. Standaard vereist de Mosquitto MQTT-broker een username/password, dus let hier goed op als je de Home Assistant-add-on gebruikt.
- **Schone sessie instellen**. Maakt een niet-permanente sessie aan wanneer deze optie is ingeschakeld. De standaard- en aanbevolen instelling is ‘uitgeschakeld’, zodat deze optie uitgeschakeld blijft bij het gebruik van domoticasystemen.
- **QoS**. Quality of Service, 0, 1 of 2. 0 is de standaardinstelling en geschikt voor de meeste situaties. Bij een waarde van 1 wordt gegarandeerd dat het bericht is verzonden, maar dit leidt tot iets meer netwerkverkeer en overhead.
- **Stel altijd de optie ‘Retain Flag’ in**. Schakel deze optie in als je alle berichten op de MQTT-broker wilt bewaren. Standaard is deze optie uitgeschakeld.
- **Opmaak**. De optie `Nested` groepeert alle apparaatgegevens in één enkel MQTT-onderwerp door gebruik te maken van ingebedde JSON-objecten, zoals `dhw` in `boiler_data`, `hc1` in `thermostat_data` enz. `As individual topics` splitst dit op in afzonderlijke MQTT-onderwerpen zonder ze te groeperen, zodat de MQTT-onderwerpen `boiler_data` en `boiler_data_dhw`, `thermostat_data` en `thermostat_data_hc1` enzovoort worden. Hetzelfde geldt voor de analoge en temperatuursensoren. De standaardinstelling is ‘genest’.
- **De uitvoer van een commando publiceren naar een 'response'-topic**. Hierbij wordt de uitvoer van een API-commando gebruikt en wordt het resultaat gepubliceerd in een topic met de naam `response`.
- **Onderwerpen met één waarde publiceren bij wijzigingen**. Met deze optie worden het onderwerp en de payload voor elke bewerking onmiddellijk gepubliceerd; deze optie is alleen beschikbaar wanneer MQTT Discovery is uitgeschakeld.
- **MQTT Discovery inschakelen**: hiermee wordt de integratie via MQTT Discovery ingeschakeld, die volledig wordt ondersteund door Home Assistant en gedeeltelijk door Domoticz.
  - **Type detectie**. Kies tussen "Home Assistant" en twee protocollen voor "Domoticz". `Domoticz (latest)` maakt gebruik van Numbers, Switches, Select en andere moderne typen, terwijl `Domoticz` voor alles alleen Sensors gebruikt en ook alle sjabloonvoorwaarden verwijdert.
  - **Indeling van de entiteits-ID**: Er zijn 3 opties. De eerste, `single instance, long names`, gebruikt het oudere `< v3.5`-formaat. De standaard- en aanbevolen instelling voor alle nieuwe installaties is de tweede optie, genaamd `Single instance, short name`, die de EMS-ESP-apparaatentiteitsnaam gebruikt. Deze is vast en kan worden bekeken op de `Settings->Customization`-pagina. De laatste optie moet worden gebruikt wanneer er meer dan één versie van de EMS-ESP-firmware draait, omdat deze elke versie uniek maakt door alle MQTT-onderwerpen te voorzien van een voorvoegsel met de basisnaam.
  - **Invoerformaat voor getallen**: (alleen HA) Kies tussen de keuzelijst- of schuifbalkmodus. Schuifbalken worden alleen gebruikt voor getallen met een bereik kleiner dan 100.
- **Verzendintervallen**. Dit gedeelte geldt per apparaat en bepaalt hoe vaak een MQTT-bericht wordt verzonden. Als deze waarde op 0 is ingesteld, verzendt EMS-ESP automatisch gegevens zodra er een merkbare verandering optreedt, wat al binnen enkele seconden kan gebeuren.

## NTP instellen

- De standaard **NTP-server** is `time.google.com`. Deze kan worden gewijzigd in een lokale NTP-server of een specifieke server, zoals `pool.ntp.org`.
- De standaard **tijdzone** is "Europe/Amsterdam". Deze kan worden gewijzigd in een van de [IANA Time Zone Database](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones)-tijdzones.

## Gebruikers en rollen beheren

Op de pagina ‘Gebruikers’ kunt u extra gebruikers aanmaken voor de WebUI en de Telnet-console. Bij een nieuwe installatie is alleen de gebruiker `admin` met wachtwoord `admin` aanwezig, en vanaf 3.10.0 moet dat fabriekswachtwoord worden gewijzigd voordat de WebUI kan worden gebruikt. Beheerders kunnen instellingen wijzigen, gastgebruikers kunnen alleen waarden bekijken.

Integraties zoals Home Assistant, Node-RED of scripts die de `/api` aanroepen, maken gebruik van een API-sleutel in plaats van een gebruiker. Maak er een aan in **Instellingen > Beveiliging > API-sleutels**: met een "Lezen"-sleutel kun je waarden lezen, met een "Lezen en schrijven"-sleutel kun je ook waarden en instellingen wijzigen. Zie [Securing your gateway](Securing#wachtwoorden-en-accounts).

![Web](/media/screenshot/web_users.png)

## Entiteiten aanpassen

Op de pagina ‘Aanpassing’ worden alle geregistreerde entiteiten weergegeven en kunt u opdrachten en waarden uitsluiten van publicatie via MQTT/API of ze verwijderen uit WebUI-pagina’s. De secties ‘Apparaten’ en ‘Dashboard’ tonen alleen entiteiten met een waarde, terwijl de module ‘Aanpassing’ ze allemaal weergeeft. Als een entiteit geen waarde heeft, wordt deze wel ondersteund door EMS-ESP, maar niet door uw boiler/thermostat/etc en zal deze niet worden gepubliceerd of zichtbaar zijn voor integraties zoals Home Assistant.

![Web](/media/screenshot/web_customizations.png)

## Profielen, meldingen en spotprijs

Vanaf **3.10.0** bevat het menu ‘Modules’ ook:

- [**Profiles**](Profiles) — benoemde acties voor meervoudig schrijven (webinterface, API, MQTT, planner)
- [**Alerts**](Alerts) — meldingen bij overschrijding van drempelwaarden (e-mail, MQTT, webhook; niet de hardware-alarmmodule)
- [**Spot Price**](Spot-Price) — dag-vooruit-elektriciteitsprijzen waarbij een profiel uit de opgegeven scenario’s wordt toegepast (standaard uitgeschakeld)

## Sensoren, planner en aangepaste entiteiten

Deze hebben hun eigen pagina:

- <span id="adding-analog-and-temperature-sensors">[Analoge en temperatuursensoren](Sensors)</span>
- <span id="scheduling-actions">[Planner](Scheduler)</span>
- <span id="adding-custom-entities">[Aangepaste entiteiten](Custom-Entities)</span>
