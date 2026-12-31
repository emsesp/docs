---
id: FAQ
title: Frequently Asked Questions
description: Common questions and answers about EMS-ESP including factory reset, EMS telegrams, and troubleshooting
---

# Veelgestelde vragen

## Hoe zet je de EMS-ESP terug naar de fabrieksinstellingen?

Bij een fabrieksreset worden alle EMS-ESP-instellingen gewist. EMS-ESP start vervolgens opnieuw op in de Access Point-modus, of op uw netwerk als er een ethernetkabel is aangesloten. Meld u aan met de fabrieksgebruiker `admin`.

- In de webinterface, als beheerder: klik op **Fabrieksinstellingen herstellen** in **Instellingen > EMS-ESP-firmware** (**Instellingen > Versie** vóór 3.10.0). Vanaf 3.10.0 wordt opnieuw om je wachtwoord gevraagd.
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

Voor verschillende brands/devices gebruikt Bosch soms verschillende benamingen voor dezelfde waarde. Misschien omdat er van ontwikkelaar is gewisseld, of omdat ze reverse engineering graag bemoeilijken!

Als je een instelling zoekt, registreer dan de telegrammen voor het apparaat (alles registreren of &lt;device-id&gt; in de gaten houden) en wijzig de instelling op de thermostaat naar een andere states/values. Zoek vervolgens naar deze waarden in het logboek. Als je naar een meting zoekt, registreer dan het apparaat, bekijk de waarde op de thermostaat en wacht op veranderingen; noteer de old/new-waarden en de tijd. Controleer vervolgens het logboek op dit tijdstempel (of 10 sec / 1 min later) en de waarde in een telegram. Het is het beste om meer changes/values te hebben om zeker te zijn.

## Kan EMS-ESP een thermostaat simuleren?

EMS-ESP kan een _externe_ kamerthermostaat simuleren, die de temperatuur van een kamer doorgeeft aan uw hoofdthermostaat. Het vervangt de hoofdthermostaat zelf niet.

In theorie zou het die ook kunnen vervangen. EMS-ESP kan de aanvoertemperatuur van de ketel al instellen met `boiler/selflowtemp`, en dat is precies wat een modulerende thermostaat doet. Maar het is lastig om dit voor elke ketel goed in te stellen, dus deze functie is niet standaard ingebouwd.

:::tip[Ons advies]

Koop een EMS-thermostaat en laat de EMS-ESP als externe sensor fungeren. De thermostaat regelt de verwarmingscurve, het tijdprogramma, het warm water en de vorstbeveiliging, en blijft werken zelfs als je netwerk of domoticasysteem uitvalt. De EMS-ESP stuurt de temperatuur door van de ruimte die voor jou van belang is, via elke sensor die je hebt.

Kijk eerst in [Remote Thermostats](Special-Functions#remote-thermostats) welke thermostaten een gesimuleerde afstandsbediening ondersteunen en hoe je deze kunt instellen.

:::

### Het algoritme is het makkelijke deel

MichaelDvP beschrijft het treffend: _"Een thermostaat is een slim elektronisch apparaat. Je kunt de gewenste kamertemperatuur instellen, waarna het apparaat op basis van bepaalde parameters en metingen de benodigde aanvoertemperatuur voor die kamertemperatuur berekent en deze naar de ketel doorgeeft. Dit gebeurt in een regelkring en wordt regelmatig bijgewerkt."_

Er is wel meer voor nodig dan alleen een warmtecurve en wat ruimtecorrectie, wat minder dan 200 regels code kost om te implementeren. Houd er rekening mee dat het het volgende moet kunnen verwerken:

- **Buitentemperatuur:** hoe kouder het buiten is, hoe warmer het water moet zijn. Je hebt een sensor nodig, en een plan voor het geval die geen gegevens meer doorgeeft.
- **Kamertemperatuur:** een curve klopt nooit helemaal voor jouw huis, dus de kamer moet dit binnen bepaalde grenzen bijsturen.
- **Vorstbeveiliging:** de verwarming moet in werking treden zodra het in huis te koud wordt, zelfs als deze is uitgeschakeld.
- **Zomermodus:** geen verwarming als het buiten warm is.
- **Minimale in- en uitschakeltijden:** anders start en stopt de brander te vaak.
- **Warm water:** de ruimtecorrectie moet worden onderbroken terwijl de boiler het warm water opwarmt.
- **Synchronisatie behouden:** de meeste ketels vragen elke minuut opnieuw om de aanvoertemperatuur. Wanneer het EMS-ESP-systeem opnieuw opstart of een sensor uitvalt, mag de ketel niet op de verkeerde temperatuur blijven verwarmen.
- **Slechts één regelaar tegelijk:** een thermostaat op de bus overschrijft de gegevens die EMS-ESP verstuurt.

Auto-tuning en PWM, zoals [SAT](https://github.com/Alexwijn/SAT) dat in Home Assistant doet, zijn veel moeilijker. Auto-tuning leert de juiste instellingen voor je huis. PWM schakelt de verwarming in en uit volgens vaste cycli wanneer de ketel niet laag genoeg kan gaan. SAT bestaat uit ongeveer 18.000 regels code.

### De ketel is het lastige deel

Boilers reageren allemaal anders op `selflowtemp`. Dit zijn meldingen van gebruikers:

| Ketel | Wat gebeurt er met `selflowtemp` | Bron |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| De meeste ketels | Wordt alleen geaccepteerd als de temperatuur lager is dan de op het bedieningspaneel van de ketel ingestelde temperatuur (`heatingtemp`). Moet ongeveer elke minuut worden verzonden, anders keert de ketel na ongeveer 2 minuten terug naar `heatingtemp` | [#151](https://github.com/emsesp/EMS-ESP32/issues/151) |
| Buderus GB172i, `curveon` uit | Genegeerd. De ketel draait op `heatingtemp` | [#3447](https://github.com/emsesp/EMS-ESP32/discussions/3447), [SAT #209](https://github.com/Alexwijn/SAT/issues/209) |
| Buderus GB172i, `curveon` aan  | De ketel gebruikt de hoogste waarde van zijn eigen curve en `selflowtemp`. Er is geen time-out, dus kan hij de laatste waarde lange tijd behouden | [#3447](https://github.com/emsesp/EMS-ESP32/discussions/3447), [SAT #209](https://github.com/Alexwijn/SAT/issues/209) |
| Bosch Condens 7000i | Geaccepteerd, maar waarden onder de 12 werden omgezet naar 12 °C en 0 werd omgezet naar 5 °C. Het uitschakelen met `heatingoff` werkte betrouwbaar | [#2641](https://github.com/emsesp/EMS-ESP32/discussions/2641) |
| Junkers Cerapur GC2200W | Genegeerd, zonder thermostaat op de bus. De ketel bleef op `heatingtemp` staan. De gebruiker heeft na een latere oplossing geen terugkoppeling gegeven | [#2641](https://github.com/emsesp/EMS-ESP32/discussions/2641) |
| Worcester Bosch 5000i | Werd aanvankelijk genegeerd, maar later gemeld als werkend. Keert terug naar 75 °C als er niet regelmatig signalen worden verzonden | [#2293](https://github.com/emsesp/EMS-ESP32/discussions/2293) |
| Buderus GB182i.2 met BC400   | De BC400 overschrijft elke waarde die EMS-ESP verstuurt | [#2330](https://github.com/emsesp/EMS-ESP32/issues/2330) |

Vanaf 3.10.0 stuurt EMS-ESP het volledige telegram naar EMS+-ketels, net zoals een thermostaat dat doet. Als je ketel `selflowtemp` in een oudere versie negeerde, probeer het dan nog eens.

Warmtepompen zijn nog lastiger. Bij die moeten we ook rekening houden met een compressor, een bijverwarming, ontdooien en soms koelen. We hebben nog niet genoeg rapporten om te kunnen zeggen hoe ze reageren op `selflowtemp`.

:::warning[Niet verzenden is niet hetzelfde als 'uit' staan]

Wanneer het EMS-ESP-systeem of uw domotica-installatie uitvalt, schakelen de meeste ketels terug naar `heatingtemp` en blijven ze verwarmen. Stel `heatingtemp` in op een temperatuur die uw huis een paar dagen aankan. Dit is tevens de hoogste aanvoertemperatuur die u kunt instellen.

:::

### Als je het zelf wilt bouwen

Test eerst hoe je ketel reageert en zorg ervoor dat er geen andere thermostaat op de bus is aangesloten. MichaelDvP somt de volgende methoden op:

- **Buitentemperatuur:** stel een verwarmingscurve voor uw gebouw vast. Dit is een rechte lijn tussen twee punten: de ontwerptemperatuur (ongeveer 76 °C voor radiatoren, 40 °C voor vloerverwarming) bij de laagste buitentemperatuur in uw regio (meestal -11 °C in Midden-Europa), en de instelwaarde voor de kamer wanneer het buiten net zo warm is. Met een offset verschuift u de hele lijn omhoog of omlaag.

  ```text
  selflowtemp = offset + setpoint + (designtemp - setpoint) * (setpoint - outdoortemp) / (setpoint - minoutdoor)
  ```

- **Kamertemperatuur, on/off:** meet de kamertemperatuur en schakel `boiler/heatingoff` in wanneer deze boven de instelwaarde ligt. Voeg een hysterese toe, zodat het systeem niet te vaak schakelt.
- **Kamertemperatuur, modulerend:** hiervoor is een PID-regeling nodig, wat enigszins buiten het toepassingsgebied van de EMS-ESP Scheduler valt. In Home Assistant kun je SAT gebruiken, zie [#2103](https://github.com/emsesp/EMS-ESP32/issues/2103).
- **Slimme radiatorkranen (TRV’s):** als je kunt zien hoe ver de kranen openstaan, verhoog dan de aanvoertemperatuur wanneer er één volledig openstaat, en verlaag deze wanneer de meest openstaande kraan minder dan 90% openstaat. Verwarming werkt traag, dus doe het stap voor stap.

### Andere projecten

OTGateway, OT-Thing, OTGW-firmware en SmartTherm draaien dit al op het apparaat zelf, zonder Home Assistant. Ze zijn bedoeld voor OpenTherm-ketels, niet voor EMS.

| Project | Draait op | Werkt met | Hoe de verwarming wordt geregeld | Licentie    |
| --------------------------------------------------------------------------------------------- | -------------- | --------------------------------- | -------------------------------------------------------------------------------- | ---------- |
| [OTGateway](https://github.com/Laxilef/OTGateway) | ESP32 | OpenTherm | Verwarmingscurve, PID of beide | GPL-3.0    |
| [OT-Thing](https://github.com/Phunkafizer/OT-Thing) | ESP32 | OpenTherm | Verwarmingscurve met beperkte ruimtecorrectie | GPL-3.0    |
| [OTGW-firmware 2.x](https://github.com/rvdbreemen/OTGW-firmware) | ESP32-S3 | OpenTherm | Een port van SAT, standaard uitgeschakeld | GPL-3.0    |
| [SmartTherm](https://github.com/Evgen2/SmartTherm) | ESP8266, ESP32 | OpenTherm | PID met weerscompensatie | MIT |
| [CoperniTherm](https://github.com/IacoT1/CoperniTherm) | ESPHome | Relais, OpenTherm | On/off, of PID met automatische afstemming | GPL-3.0    |
| [iRT-ESP](https://github.com/Victor-Mo/IRT-ESP) | ESP8266 | Oudere Nefit-ketels (iRT) | Een kleine PID voor het brandervermogen. Voor het laatst bijgewerkt in 2020 | LGPL-3.0   |
| [SAT](https://github.com/Alexwijn/SAT) | Home Assistant | OpenTherm, EMS-ESP | Verwarmingscurve, PID met automatische afstemming, PWM | GPL-3.0    |
| [Cloudless Multiroom Thermostat](https://github.com/BarBaar44/Cloudless-Multiroom-Thermostat) | Home Assistant | On/off, OpenTherm, EMS-ESP (bèta) | Een virtuele thermostaat per kamer. Met EMS-ESP werkt dit via je EMS-thermostaat | Apache-2.0 |
| [Boiler Flow Control](https://github.com/xpenno255/boiler_flow_control) | Home Assistant | EMS-ESP | Warmtecurve, gecorrigeerd op basis van de warmtebehoefte | Niet vermeld |
| [EMS Zone Master](https://github.com/Frits1980/heating_pid) | Home Assistant | EMS-ESP | PID per zone | MIT |

Deze projecten maken geen deel uit van EMS-ESP, en we hebben ze niet allemaal getest.

Lees voor meer informatie ook eens deze discussies:

- [Smart control a heating system with HA?](https://github.com/emsesp/EMS-ESP32/discussions/965)
- [Thermostat emulation](https://github.com/emsesp/EMS-ESP32/issues/151)
- [Changing the boiler heating directly](tips-and-tricks#de-verwarming-van-de-ketel-regelen)
- [Setting the flow temperature without a thermostat](Special-Functions#de-aanvoertemperatuur-instellen-zonder-thermostaat)
- [Implementing a smart thermostat (using SAT)](https://github.com/emsesp/EMS-ESP32/issues/2103)
- [Why use a thermostat? (OpenTherm Gateway)](https://otgw.tclcode.com/standalone.html#intro)

## Wat zijn busprotocollen en zendmodi?

Protocol en timing zijn twee verschillende zaken. De standaard Tx-modus is `Auto`, die op basis van de ontvangen telegrammen een keuze maakt tussen `EMS`, `EMS+` en `HT3`. Als dat niet goed werkt, kies dan de Tx-modus die het beste werkt.

HT3 is de elektronica van Junkers en het HT3-protocol is hetzelfde als EMS, alleen is in de eerste byte (afzender) het hoogste bit ingesteld. Elk telegram dat we verzenden begint met onze bus-ID, bijvoorbeeld 49 in een Buderus-systeem, maar C9 bij Junkers (0B en 8B met de oude standaard bus-ID). Hierdoor zijn de apparaten van de verschillende merken niet compatibel. EMS-ESP controleert de bus bij het opstarten en selecteert automatisch het juiste protocol. Ook gebruikt Junkers een ander telegram numbers/orders. Modules van het merk Bosch gebruiken dezelfde telegramnummers als Buderus, maar adresseren net als Junkers, waardoor ze eveneens incompatibel zijn. U kunt geen modules van Junkers of Buderus aansluiten op een verwarmingssysteem van Bosch.

De Tx-modus bepaalt de verzendtiming: de client-apparaten verzenden via stroommodulatie, de master via spanningsmodulatie. Dit maakt full-duplex mogelijk (hardwaremodus), maar afhankelijk van de lijnimpedantie beïnvloedt de stroomopname ook de spanning. Tijdens het verzenden herhaalt de master elke byte die door het apparaat wordt verzonden, om deze naar de andere apparaten door te sturen. Bij een Tx-modus van "EMS" wachten we op de master-byte voordat we de volgende verzenden. De oudere Junkers-modellen lijken een kortere time-out te hebben, dus moeten we met de volgende byte beginnen voordat de echo van de master is voltooid („HT3“). „EMS+“ is minder kritisch en we kunnen iets langer dan één byte wachten, zodat de spanning zich na het verzenden kan stabiliseren.

## Mijn Buderus-ketel valt uit met foutmelding EH258 of geeft "--" weer

Sommige Buderus-ketels, bijvoorbeeld de GB072 met een RC310, vallen enkele dagen nadat de EMS-ESP is aangesloten uit met foutmelding EH258 (op het display verschijnt "--"). Door de ketel opnieuw op te starten verdwijnt de fout, maar deze komt later weer terug. Dit lijkt te gebeuren wanneer de EMS-ESP gegevens verzendt via de EMS-bus. Zie [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2658).

De oplossing is om te voorkomen dat EMS-ESP iets verstuurt:

- **Uit 3.10.0:** stel in **Instellingen > Toepassing** de **EMS Tx-modus** in op **Uit**. Deze instelling wordt opgeslagen, zodat deze ook na een herstart of een firmware-update uitgeschakeld blijft.
- **Bij oudere versies:** roep het commando `system/txpause` aan met `on`. Deze instelling gaat verloren wanneer EMS-ESP opnieuw opstart, ook na een firmware-update, dus je moet het elke keer opnieuw verzenden.

De alleen-lezenmodus is niet voldoende. Deze voorkomt alleen schrijfbewerkingen: EMS-ESP stuurt nog steeds leesverzoeken om waarden op te halen.

Als Tx is uitgeschakeld, luistert EMS-ESP alleen:

- Je kunt vanuit EMS-ESP geen instellingen wijzigen.
- De waarden die EMS-ESP moet opvragen, worden niet meer bijgewerkt. Je ontvangt alleen de waarden die de ketel en de thermostaat zelf doorgeven.
- Na een herstart kan het zijn dat er helemaal geen apparaten of waarden worden weergegeven. EMS-ESP moet elk apparaat eerst vragen wat het is voordat het de waarden ervan kan weergeven, en dat kan niet als de zender (Tx) is uitgeschakeld.

## Kun je meerdere exemplaren van EMS-ESP tegelijk draaien?

Ja, dat kan. Houd rekening met de volgende instellingen:

- **Instellingen > MQTT**: stel **Entity ID-formaat** in op `Multiple Instances, Short Name`
- **Instellingen > MQTT**: de **Client-ID** moet uniek zijn om conflicten met de MQTT-broker te voorkomen
- **Instellingen > MQTT**: de **Basis** moet uniek zijn. Meestal is dit de hostnaam
- **Instellingen > Netwerk**: de **hostnaam** moet uniek zijn om netwerkconflicten te voorkomen
- **Instellingen > Toepassing**: als ze op dezelfde EMS-bus zitten, moet elk apparaat een andere **EMS-bus-ID** hebben. De standaardinstelling is `Gateway 2 (0x49)` voor alle apparaten, dus pas deze bij de andere apparaten aan, bijvoorbeeld naar `Gateway 3 (0x4A)`

## Waarom hebben EMS-telegrammen in de `raw watch`-modus een type 0x100 dat hoger is dan in de `raw`-modus?

EMS+-telegrammen hebben een langere type-ID. In de ruwe bytes wordt deze 0x100 lager opgeslagen dan de type-ID die EMS-ESP weergeeft. Wanneer EMS-ESP het telegram decodeert, voegt het 0x100 toe. Zo is bijvoorbeeld `01 A5` in de ruwe bytes van het type `0x2A5`.

Zie ook [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/2025).

## Moet ik de minBurnPower in koude winters verhogen tot tussen de 10 en 20%, zodat er altijd een minimale warmtetoevoer is?

(antwoord van [MichaelDvP](https://github.com/MichaelDvP))

Dat gaat niet werken. De ketel werkt met `selflowtemp` als streefwaarde en regelt de brander zo dat de `flowtemp` wordt gehandhaafd. Als `flowtemp` hoger is dan de geselecteerde minimale verbrandingscapaciteit, schakelt de ketel uit, wacht de minimale periode af totdat `flowtemp` is gedaald tot `selflowtemp` – hysterese – en start hij opnieuw. Het verhogen van de `burnminpower` leidt onder milde omstandigheden alleen maar tot meer on/off-cycli.

## Waarom is `dhwtank` op mijn CS5800i/CS6800i alleen-lezen?

`dhwtank` is nieuw in 3.10.0. Het betreft de installatie-instelling „Warmwaterboiler geïnstalleerd” (telegram `0xE6`, offset 11). Sommige gebruikers schakelen deze instelling tijdens het ontdooien uit, zodat de warmtepomp geen warmte uit de warmwaterboiler onttrekt, en schakelen deze daarna weer in. EMS-ESP geeft dit wel weer, maar wijzigt het niet, omdat uit tests op een Compress 5800i ([#3592](https://github.com/emsesp/EMS-ESP32/issues/3592)) is gebleken dat:

- De warmtepomp slaat deze gegevens op in zijn eigen niet-vluchtige geheugen. Deze gegevens blijven bewaard na een volledige stroomonderbreking, en de UI800 schrijft ze bij het opstarten niet opnieuw weg.
- Wanneer het apparaat weer wordt ingeschakeld, behandelt de regelaar de boiler alsof deze net is geïnstalleerd: het warmwaterprogramma wordt gewist, de legionella-instellingen worden teruggezet naar de standaardinstellingen en de warmwatermodus keert terug naar de ECO-stand. De warmwatertemperaturen blijven behouden.
- Dit soort geheugen kan slechts een beperkt aantal schrijfbewerkingen aan, vaak ergens tussen de 10.000 en 1.000.000. Als je het bij elke ontdooiing inschakelt, kan dat in één winter oplopen tot duizenden schrijfbewerkingen.

Als je het toch wilt wijzigen, maak dan een [Custom Entity](Custom-Entities) aan op de ketel (apparaat `0x08`, type `0xE6`, offset 11, `uint8`, beschrijfbaar), schakel het hooguit een paar keer per dag om en laat uw automatiseringssysteem daarna het warmwaterprogramma, de modus en de legionella-instellingen herstellen.

:::warning
Dit is een instelling van de installateur. Als u deze wijzigt, kan dit invloed hebben op de werking van uw warmtepomp; u doet dit op eigen risico.
:::

## Hoe je energie kunt besparen op de ESP32-chip

Als je je zorgen maakt over het energieverbruik van de ESP32-chip en de warmteontwikkeling wilt verminderen, kun je enkele van deze instellingen toepassen:

- Schakel **CPU-snelheid verlagen** in onder **Instellingen > Toepassing**, bij Geavanceerd
- Als je wifi gebruikt, ga dan naar **Instellingen > Netwerk**. Schakel **Wifi-slaapmodus uitschakelen** uit, schakel **Lagere wifi-bandbreedte gebruiken** in en verlaag het **zendvermogen** tot ongeveer 8,5 dBm
- Als je Ethernet gebruikt, schakel dan **Force 10 Mbit half duplex** in onder **Instellingen > Netwerk**

Let op: dit zal de prestaties van de ESP32-chip verminderen en kan stabiliteitsproblemen veroorzaken.

## Verplaatst naar hun eigen pagina's \{#moved\}

{/** The firmware links to these ids, keep them **/}

Deze onderwerpen stonden vroeger op deze pagina:

- <span id="upgrading-the-firmware">[Upgrading the firmware](Upgrading.md)</span>
- <span id="going-back-to-an-older-version">[Going back to an older version](Upgrading.md#going-back-to-an-older-version)</span>
- <span id="official-and-custom-builds">[Official and custom builds](Upgrading.md#official-and-custom-builds)</span>
- <span id="firmware-rollback">[Firmware rollback](Upgrading.md#firmware-rollback)</span>
- <span id="recovery-app">[Recovery App](Recovery-App.md)</span>
- <span id="what-to-do-when-ems-esp-crashes">[What to do when EMS-ESP crashes](Crashes.md)</span>
