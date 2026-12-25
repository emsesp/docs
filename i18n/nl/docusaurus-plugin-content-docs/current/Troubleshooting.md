---
id: Troubleshooting
title: Troubleshooting Guide
description: Solutions to common EMS-ESP problems including installation, connection, and configuration issues
---

# Problemen oplossen

Hieronder vindt u oplossingen voor een aantal veelvoorkomende problemen.

## Problemen bij het installeren van firmware

### Kan niet uploaden via de webinterface

Als je de melding "Uploaden mislukt: verkeerd bestandstype of firmware voor een ander bord" ziet, controleer dan of het firmwarebestand overeenkomt met je bord en de ESP32-chip. Zie [how the firmware files are named](Installing#hoe-de-binaire-firmwarebestanden-worden-benoemd).

Als het bestand in orde is, kan het zijn dat de firmware te groot is voor de partitie, bijvoorbeeld wanneer je een upgrade uitvoert van 3.6.5 naar 3.7.0. In dat geval [flash it over USB](Installing#de-firmware-handmatig-flashen).

Vanaf 3.10.0 vraagt firmware die geen officiële EMS-ESP-build is om bevestiging voordat deze wordt geïnstalleerd. Zie [Official and custom builds](Upgrading#official-and-custom-builds).

### De oude firmware is na een update weer terug

Vanaf 3.10.0 kan EMS-ESP terugkeren naar de vorige versie als de nieuwe firmware binnen de eerste 2 minuten crasht of de stroom uitvalt. Dit werkt alleen als de 3.10.0-bootloader is geïnstalleerd. Zie [Firmware rollback](Upgrading#firmware-rollback).

### De webinterface toont na een update verouderde gegevens of er treden fouten op in de browser

Dit komt doordat de browser de oude bestanden in de cache opslaat. Om dit te verhelpen, moet je de cache van de browser leegmaken en de pagina opnieuw laden. In de meeste browsers doe je dit met CTRL-R, CMD-R of F5.

### EMS-ESP kan geen verbinding maken met een verborgen wifi-netwerk

Sommige wifi-routers (bijvoorbeeld Unifi) hebben een bekend probleem met verborgen netwerken en de ESP32. Voer de naam van het netwerk in als SSID en het MAC-adres van het toegangspunt als BSSID in onder **Instellingen > Netwerk**.

## Stabiliteit

### EMS-ESP kan geen verbinding maken met het wifi-netwerk

EMS-ESP maakt alleen verbinding met 2,4 GHz wifi-netwerken. Als het geen verbinding kan maken, start het zijn eigen toegangspunt, tenzij je dat hebt uitgeschakeld:

1. Maak verbinding met het wifi-netwerk `ems-esp` en open `http://192.168.4.1` in een browser.
2. Controleer de wifi-instellingen onder **Instellingen > Netwerk**.
3. Zodra EMS-ESP is aangesloten, open je `http://ems-esp` of `http://ems-esp.local`, of zoek je het IP-adres ervan op in je router.

Als je geen verbinding kunt maken met het toegangspunt, dubbelklik dan op de knop op de gateway. Hierdoor wordt de wifi-naam gewist, zodat EMS-ESP het toegangspunt start.

Op kaarten met Ethernet probeert EMS-ESP eerst verbinding te maken via Ethernet en schakelt het over op wifi als er geen Ethernet-verbinding is.

### Het LED-lampje knippert continu

De LED knippert een korte reeks keer wanneer er niets is aangesloten. Een gewone LED knippert even vaak, maar dan zonder de kleuren.

| Signalen | Betekenis | Wat te doen |
| --- | --- | --- |
| Eén blauw | Geen verbinding met de EMS-bus | Controleer de kabel, de EMS Tx-modus en het bordprofiel. Zie [EMS Bus is not connecting](#de-ems-bus-maakt-geen-verbinding) |
| Twee rode | Geen netwerkverbinding | Zie [EMS-ESP can not connect to the WiFi](#ems-esp-kan-geen-verbinding-maken-met-het-wifi-netwerk) |
| Twee rode, één blauwe | Geen EMS-bus en geen netwerk | Dit is normaal gedurende de eerste paar seconden na een herstart. Als dit blijft aanhouden, controleer dan het bordprofiel |
| Snel geel | De knop is lang genoeg ingedrukt gehouden voor een fabrieksreset | Alle instellingen worden na 5 seconden gewist |

Zie [the status LED](Getting-Started#de-status-led) voor meer informatie.

### EMS-ESP start vaak opnieuw op

Een goed functionerend gateway/interface-bord waarop EMS-ESP draait, zou lange tijd probleemloos moeten werken zonder spontaan opnieuw op te starten. Als jouw bord dus met willekeurige tussenpozen vanzelf opnieuw opstart, is er iets niet in orde.

Noteer hoe vaak het systeem crasht en of er een verband bestaat met activiteit op het netwerk (bijvoorbeeld het opnieuw verbinden via wifi of MQTT) of iets incoming/outgoing met een van de EMS-apparaten. Een goede manier om dit op te merken is door Home Assistant of de eenvoudige MQTT Explorer te gebruiken om de uptime van het systeem in de gaten te houden.

Op de **Status**-pagina wordt de reden voor de laatste herstart weergegeven, bijvoorbeeld een crash, een watchdog of een brownout. Een brownout duidt op een stroomprobleem. Zie [What to do when EMS-ESP crashes](Crashes) na een crash.

Vanaf 3.10.0 start EMS-ESP zichzelf opnieuw op als het ongeveer 2 minuten vastgelopen is. In het systeemlogboek verschijnt dan `Restarted because the main loop was stuck`.

Te controleren punten:

#### Het kan te maken hebben met de stroomvoorziening

- Schakel de gateway uit en controleer of alle kabels goed zijn aangesloten. Controleer of de ESP32, de DC-DC-omvormer en eventuele jumpers op de gateway goed in hun aansluitingen zitten.
- Probeer de gateway via de USB-aansluiting van de ESP32 van stroom te voorzien (raadpleeg de [wiki](https://bbqkees-electronics.nl/wiki/) voor instructies over hoe je dit bij jouw specifieke gateway-model moet doen). Als de herstarts dan ophouden, is er een probleem met de externe stroombron (BUS of serviceaansluiting) of met de DC-DC-omvormer in de gateway.
- Als je via wifi verbonden bent, probeer dan een lager **Tx-vermogen** in te stellen onder **Instellingen > Netwerk**, bijvoorbeeld ongeveer 10 dBm, en kijk of dat helpt.

#### Het kan te maken hebben met het geheugen

De ESP32 heeft zeer beperkt RAM-geheugen, dat verdeeld is over de runtime-stack en de heap. De heap kan snel gefragmenteerd raken, waardoor de maximale grootte van een buffer afneemt, en we gebruiken HEEL VEEL buffers om al die mooie JSON-bestanden voor te bereiden voor verzending naar MQTT en het vullen van de webpagina's. Wanneer de ESP32 geen beschikbare geheugenruimte meer heeft, zal hij zichzelf gewoon opnieuw opstarten. Te controleren zaken:

- Ga naar **Status > Hardware** en bekijk de Heap. Als er weinig vrij geheugen is, schakel dan de diensten die je niet gebruikt, zoals mDNS en SysLog, één voor één uit en kijk of dat helpt. Bij minder dan 60 KB vrij geheugen (inclusief PSRAM) stopt EMS-ESP met publiceren naar MQTT en registreert het `Publish failed: low memory`.
- Bij kaarten met PSRAM moet je de **Max. buffergrootte** in **Status > Systeemlogboek** instellen op de laagste waarde (25). Kaarten zonder PSRAM passen deze waarde zelf aan.
- Elk netwerkprotocol (Ethernet, wifi, toegangspunt) neemt geheugen in beslag. Als je alleen Ethernet gebruikt, laat het wifi-SSID-veld dan leeg.
- Als u veel EMS-entiteiten hebt, ga dan naar de pagina ‘Aanpassingen’ en stel ongebruikte entiteiten (herkenbaar aan een lege waarde) in op ‘uit het geheugen verwijderen’.

#### Het zou aan de code kunnen liggen

- Ga naar **Status > Systeemlogboek** en stel het **logboekniveau** in op `INFO`, de standaardinstelling. Na het opnieuw opstarten is een van de eerste berichten `Last system reset reason`.
- Als geen van de bovenstaande oplossingen werkt, probeer dan het logbestand vast te leggen vlak voordat het programma crasht (SysLog is hiervoor geschikt) en meld dit zoals beschreven in [Reporting a crash](Crashes#reporting-a-crash).

### EMS-ESP reageert niet meer

Als de EMS-ESP niet meer reageert en u geen toegang hebt tot de WebUI, volgt u deze stappen:

- Controleer je netwerkrouter om te zien of ems-esp nog actief is. Als je een mesh-netwerk van wifi-toegangspunten gebruikt, is het mogelijk dat het naar een nieuwe locatie is verplaatst of van wifi-kanaal is gewisseld. Je kunt dit oplossen door een BSSID in te stellen in EMS-ESP (alleen wifi).
- Kijk naar het LED-lampje op het bord, als je dit niet hebt uitgeschakeld. Als het LED-lampje knippert of continu brandt, betekent dit dat EMS-ESP nog steeds actief is.
- Controleer vervolgens de EMS-ESP-diensten. Heb je via telnet op poort 23 toegang tot [Console](Console), als je die hebt ingeschakeld? Worden er nog steeds MQTT-berichten verzonden, als deze functie is ingeschakeld?
- Als je de ethernetpoort gebruikt, zie je dan dat het lampje op de poort knippert om aan te geven dat er gegevens in en uit gaan?
- Als EMS-ESP zichzelf opnieuw heeft opgestart, controleer dan de reden voor de laatste herstart. Zie [above](#ems-esp-start-vaak-opnieuw-op).
- Sluit het bord via USB aan op een computer, zonder de EMS-ESP opnieuw op te starten na het uitschakelen, en open de seriële console om te controleren of er fouten zijn.
- Maak ten slotte een GitHub-issue aan met de [Support Information](Support) en de details van je configuratie.

### Je bent het beheerderswachtwoord vergeten

Als er nog een beheerdersgebruiker is, log dan in op de WebUI als die gebruiker en wijzig het wachtwoord onder **Instellingen > Beveiliging > Gebruikers**.

Als dat niet het geval is, moet je vanuit 3.10.0 alle instellingen wissen en EMS-ESP opnieuw instellen:

- Voer een [factory reset](FAQ#hoe-zet-je-de-ems-esp-terug-naar-de-fabrieksinstellingen) uit met de knop op de gateway.
- Als er geen knop is of als het terugzetten naar de fabrieksinstellingen is uitgeschakeld, wis dan de flash via USB met `esptool erase-flash` en vervolgens met [flash the firmware again](Installing#de-firmware-handmatig-flashen).

De console kan hier niets aan doen, omdat `su` ook het wachtwoord van een beheerdersgebruiker nodig heeft.

Vóór 3.10.0 kun je nog steeds een nieuw wachtwoord instellen in de [Console](Console), als je het `su`-wachtwoord kent (`ems-esp-neo`, tenzij je het hebt gewijzigd):

```sh
ems-esp:$ su
ems-esp:# set admin password
```

## EMS-gegevens en connectiviteit

### Niet alle EMS-apparaten worden herkend

Probeer een andere **EMS Tx-modus** in **Instellingen > Toepassing**. De standaardinstelling is `Auto`, waarmee je kunt kiezen tussen `EMS`, `EMS+` en `HT3`. Je kunt er ook zelf een kiezen: `EMS` voor oudere EMS1.0-systemen, `EMS+` voor EMS2- en EMS+-systemen, en `HT3` voor Junkers/Worcester met het Heatronics-protocol. `Hardware` werkt alleen op sommige systemen. Zie [EMS Bus](Configuring#ems-bus).

Als je EMS-apparaten hebt die mogelijk nog niet door EMS-ESP worden ondersteund, gebruik dan `scan` uit de [Console](Console) om de details ervan te achterhalen en dien vervolgens een verzoek tot verbetering in op GitHub. Hiervoor heb je [admin rights](Console#admin-rights) nodig. Bijvoorbeeld:

```sh
ems-esp:# scan
000+00:01:41.034 N 1: [emsesp] Unrecognized EMS device (deviceID 0x08, productID 123). Please report on GitHub.
ems-esp:#
```

Als je de binnenkomende EMS-gegevens wilt bekijken, gebruik dan het `watch`-commando. Zie [Console](Console#het-ems-verkeer-monitoren).

### Er ontbreken bepaalde gegevens van een EMS-apparaat

Als er gegevens ontbreken, hebben we hier uw hulp nodig om onze database uit te breiden. Probeer te achterhalen welk telegram de gegevens zou kunnen bevatten door de wijziging door te voeren op het apparaat (bijv. de ketel of thermostaat) waarop EMS-ESP draait, en kijk in de systeemlogboek in de Trace-modus om te zien welke commando's worden verzonden en wat de nieuwe waarden zijn in de binnenkomende telegrammen.

Zodra je het telegram hebt gevonden, zoek je de offset op en gebruik je de `Custom Entities`-pagina in de WebUI om een nieuwe entiteit aan te maken die je vervolgens kunt testen. Let goed op de maateenheid. Maak vervolgens een screenshot van dit scherm en plaats dit in een nieuwe GitHub-issue, samen met een geschikte ‘lange’ naam en een ‘korte’ naam in het Engels en je moedertaal, zodat we dit snel in de code kunnen implementeren.

Houd er rekening mee dat niet alle EMS-apparaten toestaan dat hun gegevens op de EMS-bus worden gepubliceerd. Dit geldt bijvoorbeeld voor slimme thermostaten zoals de Nefit Easy en de Buderus Easy Control CT200, die alleen de huidige kamer- en insteltemperatuur als alleen-lezen-attributen doorgeven.

Zie dit artikel op [Decoding EMS Telegrams](FAQ#wat-is-een-ems-telegram) voor meer informatie.

### Veel Rx-fouten

Een paar onvolledige telegrammen zijn normaal en onschadelijk, omdat EMS-ESP wacht op de volgende uitzending of het telegram opnieuw ophaalt. Vanaf 3.10.0 worden ze alleen op trace-niveau in het logboek weergegeven. Als meer dan 5% onvolledig is, verschijnt de waarschuwing `Poor EMS bus Rx quality` in het logboek. Dit kan te wijten zijn aan storing op de lijn, onvoldoende stroom of een verkeerde zendmodus. Probeer het volgende:

- een andere zendmodus, bijvoorbeeld schakelen tussen EMS+ en EMS.
- het EMS-ESP-systeem van stroom voorzien via USB of de service-aansluiting. We hebben voorbeelden gezien waarbij een storingsgevoelige of defecte gelijkstroomvoeding kan leiden tot een ‘RX Fail’-melding of onvolledige telegrammen; het gebruik van USB-voeding (zie de instructies voor het overschakelen naar USB-voeding in de [BBQKees wiki](https://bbqkees-electronics.nl/wiki/)) kan helpen om de oorzaak hiervan op te sporen.
- het wegnemen van storingen op de buslijn veroorzaakt door EMC, reflecties en andere apparaten. Sluit de EMS-ESP aan op een ander apparaat op de bus. Over het algemeen is een voorheen niet-aangesloten bus-uitgang op een apparaat zoals de MM100 beter dan een gesplitste aansluiting op een reeds gebruikte connector.

### De EMS-bus maakt geen verbinding

Als je de EMS-kabels gebruikt, is de volgorde bij sommige systemen van belang. Probeer ze eens om te wisselen!

Een BBQKees-gateway is een DCE en de ESP32’s zijn DTE, dus je moet TX(esp)-TX(gateway) en RX-RX met elkaar verbinden. TX op de ESP32 verzendt gegevens; TX op de gateway is de ingang voor het verzenden van gegevens naar de ems-bus. Let op: een gekruiste (nullmodem) verbinding wordt alleen gebruikt voor DTE-DTE-verbindingen.

De meest voorkomende bedradingsfout is echter dat mensen, wanneer ze de interfacekaart op een ESP32-module aansluiten, deze verbinden met de pinnen die op de ESP32-module zijn gemarkeerd als TX en RX. Als je niet zeker weet welke pinnen je moet gebruiken, ga dan naar **Instellingen > Toepassing**, selecteer het bordprofiel voor je bord en selecteer vervolgens `Custom` om de standaard GPIO's te bekijken. `Custom` wordt alleen weergegeven wanneer **Ontwikkelaarsmodus** is ingeschakeld.

### Het wijzigen van een waarde op een EMS-apparaat lukt niet

Als je merkt dat setting/writing een waarde van een EMS-apparaat geen effect heeft, stel dan via de WebUI het systeemlogboekniveau in op DEBUG en herhaal de handeling, waarbij je let op eventuele fouten of waarschuwingen in het systeemlogboek. Voor een grondigere analyse gebruik je de [Console](Console) in combinatie met [admin rights](Console#admin-rights), typ je `log debug` en herhaal je de handeling met het `call`-commando. Plaats de uitvoer in een nieuwe GitHub-issue zoals beschreven in de [Support Section](Support).

Let op: op sommige systemen waarop bijvoorbeeld een gateway of controller is aangesloten, worden wijzigingen teruggedraaid of overschreven. Dit is gewoon hoe de andere hoofdcontrollers werken en daar kunnen we niet veel aan doen.

### Het wijzigen van een waarde lukt in eerste instantie, maar de waarde wordt daarna weer teruggezet naar de oorspronkelijke waarde

In bepaalde situaties kan het voorkomen dat EMS-wijzigingen worden overschreven of genegeerd door een ander aangesloten EMS-apparaat. Bijvoorbeeld wanneer `heatingactivated` wordt gebruikt om de verwarming uit te schakelen. Een oplossing hiervoor is om `boiler/heatingoff` in te schakelen. EMS-ESP verstuurt dan elke minuut een waarde van 0 als aanvoertemperatuur. Zie [Force Heating Off](Special-Functions#force-heating-off).

Bepaalde ketels met een handmatig ingestelde temperatuur knobs/dials hebben voorrang op alle instellingen van de EMS-ESP. Als je een temperatuurwaarde via de EMS-ESP wilt wijzigen, zorg er dan voor dat de waarde die je verstuurt lager is dan de waarde waarop de ketel fysiek is ingesteld via de draaiknop. De ketel stelt zichzelf elke 2 minuten opnieuw in op de ingestelde waarde, dus gebruik de Scheduler van EMS-ESP om de temperatuurwaarde elke minuut automatisch opnieuw in te stellen.

### Er worden onjuiste waarden weergegeven van een bepaald apparaat

Als je merkt dat bepaalde waarden onjuist worden weergegeven, hetzij in de WebUI, de console of via MQTT, help ons dan alstublieft dit te corrigeren door een GitHub-issue aan te maken, samen met de verwachte waarde. Wanneer je wordt gevraagd om debug-informatie te verstrekken, ga dan naar de [Console](Console), zorg ervoor dat je [admin rights](Console#admin-rights) hebt en typ

```sh
ems-esp:# log trace
```

en vervolgens ofwel een `read` of `watch`, bijvoorbeeld `read 21 2D8` om alle gegevens van HC2 weer te geven op een Mixing MM100.

## Temperatuursensoren \{#temperature-sensors\}

### Ongebruikelijke sensorwaarden

Als je ongebruikelijke meetwaarden van de Dallas-sensor waarneemt (extreem lage temperaturen, plotselinge pieken in de meetwaarden enz.), controleer dan het volgende:

- Aansluiting op de JST-connector op de gateway.
- Dat je de juiste voedingsmodus voor je toepassing hebt gekozen: parasitair of niet-parasitair
- Of het probleem wordt opgelost door de gateway via USB van stroom te voorzien (in [wiki](https://bbqkees-electronics.nl/wiki/) wordt uitgelegd hoe je de USB-voeding van to/from voor jouw gateway-model kunt inschakelen). Als dat het geval is, kan dit wijzen op een probleem met de stroomtoevoer naar de gateway via de BUS- of service-aansluitingen.

## MQTT

### Berichten komen niet altijd binnen via MQTT

Als je merkt dat MQTT-berichten niet aankomen bij de MQTT broker/server, probeer dan het volgende:

- Controleer de EMS-ESP-logbestanden op fouten. Als je fouten met de melding "weinig geheugen" ziet, lees dan [It may be memory related](#het-kan-te-maken-hebben-met-het-geheugen) om te zien hoe je het geheugengebruik kunt verminderen
- Controleer of er fouten zijn bij de MQTT-broker. Mogelijk zijn je inloggegevens onjuist of zijn er dubbele client-ID’s, wat een verbindingsconflict veroorzaakt
- Stel het logniveau van het EMS-ESP-systeem in op ALL (via de webinterface of de console) en houd het verkeer in de gaten
- Gebruik de [Console](Console) in combinatie met [admin rights](Console#admin-rights) om een publicatie te forceren en kijk wat er gebeurt: `log debug`, en vervolgens `call system publish`
- Verhoog de **publicatie-intervallen** in **Instellingen > MQTT**. Misschien zijn er te veel berichten en raakt de wachtrij overbelast
- Als het dan nog steeds niet lukt, start dan een lokale kopie van de MQTT-mosquitto-broker en houd de uitvoer in de gaten, bijvoorbeeld als volgt:
  - download de nieuwste versie van Mosquitto van `https://mosquitto.org/download/`
  - maak een nieuw `mosquitto.conf`-bestand aan of werk een bestaand bestand bij met slechts:

  ```yaml
  listener 1883
  allow_anonymous true
  ```

  - voer het uit met de optie -v, zodat je alle gedetailleerde berichten te zien krijgt; onder Windows is dat bijvoorbeeld:

  ```txt
  "C:\Program Files\mosquitto\mosquitto.exe" -v -c "C:\Program Files\mosquitto\mosquitto.conf"
  ```

  Let op: het wordt afgeraden om in productieomgevingen met `allow_anonymous` op `true` te draaien.

### Commando's die via MQTT worden verzonden, werken niet

Van 3.10.0:

- Commando's die met de vlag `retain` worden gepubliceerd, worden genegeerd. In het logboek wordt `Ignoring retained command` weergegeven. Publiceer ze zonder de vlag `retain`.
- Systeemopdrachten, zoals een herstart, zijn standaard uitgeschakeld. Pas **Opdrachten ontvangen via MQTT** aan in **Instellingen > MQTT** als je ze nodig hebt. Zie [Securing](Securing).

Gebruik [Console](Console) samen met [admin rights](Console#admin-rights) om de opdrachten handmatig te testen, waarbij de logboekgegevens worden bijgehouden. Probeer bijvoorbeeld het volgende als het aanpassen van de thermostaattemperatuur niet lukt:

```sh
ems-esp:# log debug
ems-esp:# call thermostat seltemp 15
```

De console geeft vervolgens weer welke telegrammen zijn verzonden en of er fouten zijn opgetreden. Als je fouten ziet, maak dan een GitHub-issue aan (zie [Support](Support)).

### De integratie met Home Assistant werkt niet meer wanneer de MQTT-broker opnieuw wordt opgestart

De integratie met Home Assistant maakt gebruik van MQTT Discovery, waarbij het gaat om ‘behouden’ onderwerpen in de MQTT-broker. Als de MQTT-service wordt gestopt en opnieuw wordt gestart en de MQTT-server de onderwerpen niet in een database opslaat, gaan deze berichten uiteraard verloren en wordt de integratie met Home Assistant verwijderd. Om dit op te lossen, moet je je MQTT-service voorzien van persistentie. Bij gebruik van Mosquitto zou een `.conf`-bestand er bijvoorbeeld als volgt uitzien:

```
listener 1883
allow_anonymous false
persistence true
persistence_location /mosquitto/data/
log_dest file /mosquitto/log/mosquitto.log
```

Ga voor meer informatie hierover naar [this article](https://pagefault.blog/2020/02/05/how-to-set-up-persistent-storage-for-mosquitto-mqtt-broker).

Een alternatieve optie zonder persistentie op de MQTT-server is om EMS-ESP de Home Assistant-onderwerpen opnieuw te laten publiceren. Dit gebeurt telkens wanneer er verbinding wordt gemaakt met de broker. Om dit zelf te doen, typ je `call system publish ha` in de [Console](Console).

## API

### Oproepen naar /api worden geweigerd

Vanaf 3.10.0 is voor elke aanroep naar `/api` een API-sleutel vereist, ook om waarden te lezen. Maak er een aan in **Instellingen > Beveiliging > API-sleutels** en stuur deze mee in de `Authorization`-header. Zie [Commands](Commands#http) en [Upgrading](Upgrading#home-assistant) voor Home Assistant.

Een webpagina op een ander adres, zoals je eigen dashboard, heeft ook [CORS](Configuring#diensten) nodig.

## Home Assistant

### HA geeft foutmeldingen weer zoals _"Bericht ontvangen op ongeldig discovery-onderwerp"_ of _"Waarschuwing sjabloonvariabele: 'dict-object' heeft geen attribuut..."_

Dit kan gebeuren wanneer je een upgrade uitvoert vanaf een eerdere versie van EMS-ESP en sommige namen van apparaatentiteiten mogelijk zijn gewijzigd. Gebruik een tool zoals MQTTExplorer om alle `homeassistant/*/ems-esp/*`-topics uit je MQTT-broker te verwijderen en start EMS-ESP vervolgens opnieuw op.

### HA bevat dubbele entiteiten, voorafgegaan door het voorvoegsel \_2

Zie de oplossing van swa72 [here](https://github.com/swa72/home-assistant/blob/main/README-mqtt.md).

### HA heeft de namen van mijn entiteiten door elkaar gehaald

Dit gebeurt wanneer HA wijzigingen aanbrengt in MQTT Discovery. Er is een handige tool genaamd [homeassistant-entity-renamer](https://github.com/saladpanda/homeassistant-entity-renamer) die je kan helpen dit op te lossen.

## Specifieke EMS-instellingen

### Thermostaat Date/Time

EMS-ESP zorgt ervoor dat de klok van de thermostaat correct blijft lopen. Schakel NTP in en **stel de klok van de thermostaat in** via **Instellingen > NTP**. Vanaf 3.10.0 is deze functie standaard uitgeschakeld bij nieuwe installaties. EMS-ESP corrigeert vervolgens de klok wanneer deze meer dan 15 seconden afwijkt.

Om de klok zelf in te stellen, schrijf je een waarde naar `thermostat/datetime`:

```
NTP
dd.mm.yyyy-hh:mm
dd.mm.yyyy-hh:mm:ss
dd.mm.yyyy-hh:mm:ss-day(0-6)-dst(0/1)
```

- `NTP` maakt gebruik van de tijd van EMS-ESP.
- Als je de dag van de week en de zomertijd niet opgeeft, berekent EMS-ESP deze zelf. Als je de dag wel opgeeft, is maandag 0 en zondag 6.
- De zomertijd moet overeenkomen met de instelling op uw thermostaat.
