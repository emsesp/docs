---
id: FAQ
title: Frequently Asked Questions
description: Common questions and answers about EMS-ESP including factory reset, EMS telegrams, and troubleshooting
---

# Veelgestelde vragen

## Hoe zet je de EMS-ESP terug naar de fabrieksinstellingen?

Bij een fabrieksreset worden alle EMS-ESP-instellingen gewist. EMS-ESP start vervolgens opnieuw op in de Access Point-modus, waarin u zich aanmeldt met de standaardgebruiker `admin`.

- Klik in de webinterface, als beheerder, op **Fabrieksinstellingen herstellen** op de pagina **Instellingen > Versie**.
- Typ in de console, als beheerder: `call system format`.
- Met de GPIO-knop (standaard ingeschakeld op alle BBQKees-kaarten): houd de knop ongeveer 10 seconden ingedrukt. Het LED-lampje knippert 5 seconden geel, waarna de instellingen worden gewist. In versie 3.9.x start de knop in plaats daarvan opnieuw op in de [Recovery App](Recovery-App.md), waar je inlogt en op **Factory Reset** klikt.

Geen van deze opties werkt als de fabrieksreset is uitgeschakeld in de EMS-ESP-instellingen.

## Wat is een EMS-telegram?

Geschreven door MichaelDvP in [this article](https://github.com/emsesp/EMS-ESP32/discussions/1612#discussioncomment-8408868):

Het beste overzicht van bekende telegrammen is te vinden in [Norberts1](https://github.com/norberts1/hometop_HT3/blob/master/HT3/docu/HT_EMS_Bus_messages.pdf) en [EMS-Wiki](https://emswiki.thefischer.net/doku.php). In het algemeen kunnen we zeggen:

- de meetwaarden worden periodiek uitgezonden (om de 10 seconden / om de 1 minuut)
- instellingen worden pas doorgegeven nadat er een wijziging is aangebracht
- als je een instelling van een apparaat wijzigt via de gebruikersinterface van de thermostaat, verschijnt er een bericht van de thermostaat naar het apparaat met alleen deze waarde
- sommige apparaten verzenden snel veranderende waarden als afzonderlijke waarden
- gemeten temperaturen zijn doorgaans 2 bytes (SHORT) met een factor 0,1 (bijv. 01 23 -> 0x0123 -> dez 291 -> 29,1 °C)
- instellingen voor de luchttemperatuur worden vaak weergegeven als een factor 0,5 in de vorm van een enkel byte (INT) (bijv. 0x2D -> dez 45 -> 22,5 °C)
- instellingen voor de watertemperatuur zijn doorgaans van één byte (UINT) (bijv. 0x3C -> 60 °C), terwijl differentiaalwaarden (hysterese in Kelvin) met teken worden weergegeven (INT)
- de procentuele instellingen zijn van één byte (UINT) (0x64 -> 100%)
- on/off-toestanden of -instellingen kunnen bestaan uit één byte met on/off, 0xFF/0x00 of 0x01/0x00, of uit één bit in een byte in combinatie met 7 andere toestanden
- de tijd en energie bedragen doorgaans 3 of 4 bytes, met of zonder factor

Voor verschillende brands/devices gebruikt Bosch soms verschillende benamingen voor dezelfde waarde. Misschien omdat er van ontwikkelaar is gewisseld, of omdat ze het reverse-engineeren graag moeilijker willen maken!

Als je een instelling zoekt, registreer dan de telegrammen voor het apparaat (alles registreren of &lt;device-id&gt; in de gaten houden) en wijzig de instelling op de thermostaat naar een andere states/values. Zoek vervolgens naar deze waarden in het logboek. Als je naar een meting zoekt, registreer dan het apparaat, bekijk de waarde op de thermostaat en wacht op veranderingen; noteer de old/new-waarden en de tijd. Controleer vervolgens het logboek op dit tijdstempel (of 10 sec / 1 min later) en de waarde in een telegram. Het is het beste om meer changes/values te hebben om zeker te zijn.

## Kan EMS-ESP een thermostaat simuleren?

Gedeeltelijk. Zoals de mensen van [OpenTherm Gateway (OTGW)](https://otgw.tclcode.com/standalone.html#intro) het zo treffend verwoordden:

:::tip[Waarom een thermostaat gebruiken?]

    - De fabrikanten van thermostaten hebben jarenlang onderzoek gedaan om de verwarmingskenmerken te bepalen die zorgen voor de meest efficiënte en comfortabele manier om een huis te verwarmen.
    - De thermostaat beschikt over een bedieningsinterface waarmee mensen vertrouwd zijn, zodat andere leden van het huishouden de ingestelde temperatuur nog steeds kunnen aanpassen.
    - Het biedt een handige behuizing voor de kamertemperatuursensor, die nodig is tenzij je een verwarmingscurve gebruikt die uitsluitend op de buitentemperatuur is gebaseerd.

:::

Zoals **MichaelDvP** opmerkt: _"Een thermostaat is een slim elektronisch apparaat. Je kunt de gewenste kamertemperatuur instellen, waarna het apparaat op basis van bepaalde parameters en metingen de benodigde aanvoertemperatuur voor die kamertemperatuur berekent en deze naar de ketel doorgeeft. Dit gebeurt in een regelkring en wordt regelmatig bijgewerkt."_

En **mtc716** zei: _"Een thermostaat stelt een verwarmingscurve op die voortdurend wordt aangepast aan de buitentemperatuur en die wordt gebruikt om te bepalen welke watertemperatuur nodig is om de kamertemperatuur te verhogen. Er zijn op internet een aantal goede artikelen te vinden over hoe je de verwarmingscurve correct instelt. De belangrijkste parameters die je nodig hebt, zijn de „ontwerptemperatuur“, dat is de temperatuur van het verwarmingswater bij de laagste buitentemperatuur. Verder heb je de „comforttemperatuur“ nodig, zoals eerder uitgelegd, en de „temperatuurofset“, die zorgt voor een parallelle verschuiving in de verwarmingscurve.“_

Bovendien zegt **MichaelDvP**: "Als je een softwaregestuurde thermostaat wilt bouwen, kun je verschillende methoden gebruiken:"

- op basis van de buitentemperatuur:
  stel een verwarmingscurve in voor uw gebouw. Dit is een lineaire interpolatie tussen een minimale buitentemperatuur voor uw regio (doorgaans -11 °C voor Midden-Europa) en de maximale aanvoertemperatuur (ontwerptemperatuur ~76 °C voor radiatoren, 40 °C voor vloerverwarming) en de werkelijke kamerstelwaarde (bijv. 21 °C) voor de buitentemperatuur en de aanvoertemperatuur. U kunt een offset toevoegen.
  selflowtemp = offset + instelpunt + (ontwerptemperatuur - instelpunt) * (instelpunt - buitentemperatuur) / (instelpunt - minimale buitentemperatuur)
- kamerregeling, schakelend:
  meet de kamertemperatuur en schakel de ketel in, waarbij ‘verwarming uit’ wordt geactiveerd als de kamertemperatuur hoger is dan de instelwaarde. Voeg een hysterese toe om veelvuldig schakelen te voorkomen
- kamerregeling, dynamisch
  Hier moet je een PID-regeling berekenen. Dat valt een beetje buiten het toepassingsgebied van de ems-esp-scheduler. Maar misschien is het wel mogelijk. Op HA kun je het artikel ‘Een slimme thermostaat implementeren (met SAT)’ raadplegen. Zie [#2103](https://github.com/emsesp/EMS-ESP32/issues/2103)
- aangestuurd door slimme thermostaatventielen (TRV’s):
  Als u de openingsgraad van de thermostaatkranen kunt aflezen, stel dan een eenvoudige I-regeling in. Als een thermostaatkraan volledig openstaat: verhoog de aanvoertemperatuur; als de meest geopende thermostaatkraan minder dan 90% openstaat: verlaag de aanvoertemperatuur. Verwarmen is een langzaam proces, dus ga increase/decrease zorgvuldig te werk.

Lees voor meer informatie ook eens deze discussies:

- [Smart control a heating system with HA?](https://github.com/emsesp/EMS-ESP32/discussions/965)
- [Thermostat emulation](https://github.com/emsesp/EMS-ESP32/issues/151)
- [Changing the boiler heating directly](tips-and-tricks#de-verwarming-van-de-ketel-regelen)
- [Implementing a smart thermostat (using SAT)](https://github.com/emsesp/EMS-ESP32/issues/2103)

## Wat zijn busprotocollen en zendmodi?

Protocol en timing zijn twee verschillende zaken; je kiest de verzendmodus die het beste werkt.

HT3 is de elektronica van Junkers en het HT3-protocol is hetzelfde als dat van EMS, alleen is in de eerste byte (afzender) het hoogste bit ingesteld. Elk telegram dat we verzenden, begint in een Buderus-systeem met 0B, maar bij Junkers met 8B. Hierdoor zijn de apparaten van de verschillende merken niet compatibel. EMS-ESP controleert de bus bij het opstarten en selecteert automatisch het juiste protocol. Ook gebruikt Junkers een ander telegram numbers/orders. Modules van het merk Bosch gebruiken dezelfde telegramnummers als Buderus, maar hanteren dezelfde adressering als Junkers, waardoor ze eveneens incompatibel zijn. U kunt geen Junkers- of Buderus-modules aansluiten op een Bosch-verwarmingssysteem.

De Tx-modus bepaalt de verzendtiming: de client-apparaten verzenden via stroommodulatie, de master via spanningsmodulatie. Dit maakt full-duplex mogelijk (hardwaremodus), maar afhankelijk van de lijnimpedantie beïnvloedt de stroomopname ook de spanning. Tijdens het verzenden herhaalt de master elke byte die door het apparaat wordt verzonden, om deze naar de andere apparaten door te sturen. Bij een Tx-modus van "EMS" wachten we op de master-byte voordat we de volgende verzenden. De oudere Junkers-modellen lijken een kortere time-out te hebben, dus moeten we met de volgende byte beginnen voordat de echo van de master is voltooid („HT3“). „EMS+“ is minder kritisch en we kunnen iets langer dan één byte wachten, zodat de spanning zich na het verzenden kan stabiliseren.

## Mijn Buderus-ketel valt uit met foutmelding EH258 of geeft "--" weer

Sommige Buderus-ketels, bijvoorbeeld de GB072 met een RC310, vallen enkele dagen nadat de EMS-ESP is aangesloten uit met foutmelding EH258 (op het display verschijnt "--"). Door de ketel opnieuw op te starten verdwijnt de fout, maar deze komt later weer terug. Dit lijkt te gebeuren wanneer de EMS-ESP gegevens verzendt via de EMS-bus. Zie [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2658).

De oplossing is om te voorkomen dat EMS-ESP iets verstuurt:

- **Van 3.10.0:** stel in de applicatie-instellingen de **Tx-modus** in op **Uit**. Deze instelling wordt opgeslagen, zodat deze ook na een herstart of een firmware-update uitgeschakeld blijft.
- **Bij oudere versies:** roep het commando `system/txpause` aan met `on`. Deze instelling gaat verloren wanneer EMS-ESP opnieuw opstart, ook na een firmware-update, dus je moet het elke keer opnieuw verzenden.

De alleen-lezenmodus is niet voldoende. Deze voorkomt alleen schrijfbewerkingen: EMS-ESP stuurt nog steeds leesverzoeken om waarden op te halen.

Als Tx is uitgeschakeld, luistert de EMS-ESP alleen mee. Je ziet de waarden die de ketel en de thermostaat zelf doorgeven, maar je kunt vanuit de EMS-ESP geen instellingen wijzigen en waarden waarnaar moet worden gevraagd, blijven leeg.

## Kun je meerdere exemplaren van EMS-ESP tegelijk draaien?

Ja, dat kan. Houd rekening met de volgende instellingen:

- (Instellingen->MQTT-instellingen) MQTT `Entity ID format` is ingesteld op "Meerdere instanties, korte naam"
- (Instellingen->MQTT-instellingen) MQTT `Client ID` moet uniek zijn om conflicten in de MQTT-broker te voorkomen
- (Instellingen->MQTT-instellingen) MQTT `Base` is uniek (let daar goed op). Stel dit meestal in op de hostnaam.
- (Instellingen->Netwerkinstellingen) `Hostname` is uniek, om netwerkconflicten te voorkomen
- (Instellingen -> Toepassingsinstellingen) `EMS BUS ID` zijn verschillend (niet beide 0x0B)

## Waarom hebben EMS-telegrammen in de `raw watch`-modus een type 0x100 dat hoger is dan in de `raw`-modus?

Zie [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2025)

## Moet ik de minBurnPower in koude winters verhogen tot tussen de 10 en 20%, zodat er altijd een minimale warmtetoevoer is?

(antwoord van [MichaelDvP](https://github.com/MichaelDvP))

Dat gaat niet werken. De ketel werkt met `selflowtemp` als streefwaarde en regelt de brander zo dat de `flowtemp` wordt gehandhaafd. Als `flowtemp` hoger is dan de geselecteerde minimale verbrandingscapaciteit, schakelt de ketel uit, wacht de minimale periode af totdat `flowtemp` is gedaald tot `selflowtemp` – hysterese – en start hij opnieuw. Het verhogen van de `burnminpower` leidt onder milde omstandigheden alleen maar tot meer on/off-cycli.

## Waarom is `dhwtank` op mijn CS5800i/CS6800i alleen-lezen?

`dhwtank` is de instelling van de installateur „Warmwaterboiler geïnstalleerd” (telegram `0xE6`, offset 11). Sommige gebruikers schakelen deze functie tijdens het ontdooien uit, zodat de warmtepomp geen warmte uit de warmwaterboiler onttrekt, en schakelen deze daarna weer in. EMS-ESP geeft dit wel weer, maar wijzigt het niet, omdat uit tests met een Compress 5800i ([#3592](https://github.com/emsesp/EMS-ESP32/issues/3592)) is gebleken dat:

- De warmtepomp slaat deze gegevens op in zijn eigen niet-vluchtige geheugen. De gegevens blijven bewaard na een volledige stroomonderbreking, en de UI800 schrijft ze bij het opstarten niet opnieuw weg.
- Wanneer het apparaat weer wordt ingeschakeld, behandelt de regelaar de boiler alsof deze net is geïnstalleerd: het warmwaterprogramma wordt gewist, de legionella-instellingen worden teruggezet naar de standaardinstellingen en de warmwatermodus keert terug naar ECO. De warmwatertemperaturen blijven behouden.
- Dit soort geheugen kan slechts een beperkt aantal schrijfbewerkingen aan, vaak ergens tussen de 10.000 en 1.000.000. Als je het bij elke ontdooiing inschakelt, kan dat in één winter oplopen tot duizenden schrijfbewerkingen.

Als je het toch wilt wijzigen, maak dan een [Custom Entity](Configuring#aangepaste-entiteiten-toevoegen) aan op de ketel (apparaat `0x08`, type `0xE6`, offset 11, `uint8`, beschrijfbaar), schakel het hooguit een paar keer per dag om en laat uw automatiseringssysteem daarna het warmwaterprogramma, de modus en de legionella-instellingen herstellen.

:::warning
Dit is een instelling van de installateur. Als u deze wijzigt, kan dit invloed hebben op de werking van uw warmtepomp; u doet dit op eigen risico.
:::

## Hoe je energie kunt besparen op de ESP32-chip

Als je je zorgen maakt over het energieverbruik van de ESP32-chip en de warmteontwikkeling wilt verminderen, kun je enkele van deze instellingen toepassen:

- `Underclock CPU speed` in de **sectie Application Settings/Hardware**
- Als je wifi gebruikt, schakel dan `WiFi Sleep Mode` in, selecteer `use lower WiFi bandwidth` en verlaag het zendvermogen `Tx power` tot ongeveer 8,5 dBm in het **gedeelte Netwerk Settings/WiFi**
- Als je Ethernet gebruikt, schakel dan `Force 10Mbit half-duplex` in de **sectie Netwerk Settings/Ethernet** in

Let op: dit zal de prestaties van de ESP32-chip verminderen en kan stabiliteitsproblemen veroorzaken.

## Verplaatst naar eigen pagina’s \{#moved\}

{/* The firmware links to these ids, keep them */}

Deze onderwerpen stonden eerder op deze pagina:

- <span id="upgrading-the-firmware">[De firmware bijwerken](Upgrading.md)</span>
- <span id="going-back-to-an-older-version">[Terugkeren naar een oudere versie](Upgrading.md#going-back-to-an-older-version)</span>
- <span id="official-and-custom-builds">[Standaard- en aangepaste configuraties](Upgrading.md#official-and-custom-builds)</span>
- <span id="firmware-rollback">[Firmware terugzetten](Upgrading.md#firmware-rollback)</span>
- <span id="recovery-app">[Herstel-app](Recovery-App.md)</span>
- <span id="what-to-do-when-ems-esp-crashes">[Wat te doen als EMS-ESP vastloopt](Crashes.md)</span>
