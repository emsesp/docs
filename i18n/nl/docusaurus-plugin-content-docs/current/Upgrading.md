---
id: Upgrading
title: Upgrading the firmware
description: How to upgrade EMS-ESP to a new version, go back to an older one, use custom builds, and what firmware rollback does
---

# De firmware bijwerken

Bij het upgraden of downgraden tussen EMS-ESP-versies zorgt EMS-ESP ervoor dat de instellingen worden gemigreerd om de compatibiliteit met de nieuw geïnstalleerde versie te waarborgen. Het teruggaan van 3.10.0 naar een oudere versie vormt hierop een uitzondering; zie [Going back to an older version](#going-back-to-an-older-version).

Lees vóór het upgraden altijd de [ChangeLog](Version-Release-History.md) voor de release-opmerkingen en informatie over eventuele ingrijpende wijzigingen.

## Upgraden naar 3.10.x

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

:::warning[Geen fabrieksreset nodig]

Wanneer je een ontwikkelingsversie 3.9.0 of hoger installeert via de webinterface van een 3.8.x-versie, wordt in het dialoogvenster aangegeven dat voor de upgrade een fabrieksreset nodig is. Dit is niet het geval, dus negeer dat deel van het bericht. Uw instellingen blijven behouden en worden overgezet. Bij het upgraden naar 3.10.0 verschijnt dit bericht niet.

Houd er ook rekening mee dat het MAC-adres zal veranderen en dat het door DHCP toegewezen IP-adres waarschijnlijk ook zal veranderen. Gebruik mDNS (`name.local`) of je router om het nieuwe adres te achterhalen.

:::

Voordat je de upgrade uitvoert:

1. **Maak een systeemback-up** via Instellingen > Download/Upload. Na de upgrade worden wachtwoorden in gehasht vorm opgeslagen en kunnen oudere versies deze niet lezen; daarom is deze back-up nodig als je teruggaat naar 3.8.x of 3.9.x.
2. **Noteer welke integraties gebruikmaken van de API**, zoals Home Assistant REST-sensoren, Prometheus, Node-RED, dashboards of scripts, inclusief die welke alleen waarden uitlezen zonder token. Na de upgrade is voor elke aanroep naar `/api` een API-sleutel vereist, en werken toegangstokens niet meer.

Na de upgrade:

1. **Stel nieuwe wachtwoorden in als u nog steeds de standaardwachtwoorden gebruikt.** Een beheerder die zich aanmeldt met een standaardwachtwoord, moet een nieuw beheerderswachtwoord instellen voordat de webinterface kan worden gebruikt, en bovendien een nieuw wachtwoord voor het toegangspunt als er nog geen wifi-netwerk is ingesteld.
2. **Maak voor elke integratie een API-sleutel aan** onder Beveiliging > API-sleutels en verstuur deze als `Authorization: Bearer <key>`. Kies 'Lezen' voor integraties die alleen waarden lezen, en 'Lezen en schrijven' voor integraties die instellingen of waarden wijzigen. Om een waarde in een browser te lezen, opent u het `/api`-adres en meldt u zich aan wanneer de browser daarom vraagt.
3. **Controleer wat gastgebruikers kunnen doen.** Alleen beheerders kunnen de Scheduler, Commando's, Profielen, Waarschuwingen, Spotprijs, Aangepaste entiteiten en Modules wijzigen. Commando's en Profielen van vóór de upgrade (of waarbij 'Gasten mogen uitvoeren' is aangevinkt) kunnen nog steeds door gasten worden uitgevoerd; vink die optie voor nieuwe commando's en profielen aan als dat de bedoeling is.
4. **Controleer de Scheduler en Commands op vermeldingen die u niet zelf hebt aangemaakt.** Vóór 3.10.0 konden gastgebruikers en oproepen zonder token deze toevoegen, en deze zijn bij de upgrade behouden gebleven. Scheduler-vermeldingen worden uitgevoerd met beheerdersrechten. Verwijder alles wat u niet herkent en schakel bij opdrachten die gasten niet nodig hebben het vinkje bij "Gasten mogen deze opdracht uitvoeren" uit.

### Home Assistant

Entiteiten die Home Assistant via MQTT Discovery detecteert, blijven gewoon werken; daar hoeft niets aan veranderd te worden. Alleen de delen van je configuratie die `/api` rechtstreeks aanroepen, zoals `rest`-sensoren en `rest_command`, hebben een API-sleutel nodig:

1. Maak onder Beveiliging > API-sleutels een sleutel aan voor Home Assistant. Kies "Lezen" als je alleen `rest`-sensoren gebruikt, en "Lezen en schrijven" als je ook `rest_command` gebruikt om waarden te wijzigen.
2. Voeg de sleutel toe als header aan elke `rest`-sensor en `rest_command` die EMS-ESP aanroept, ook aan degenen die alleen lezen:

   ```yaml
   headers:
     authorization: 'Bearer emsesp_...'
   ```

3. Verwijder alle `?access_token=...` uit de URL’s; een token in de URL werkt niet meer.
4. Start Home Assistant opnieuw op, of laad de REST-entiteiten opnieuw in.

Zie [Home Assistant](Home-Assistant#een-waarde-ophalen-via-de-api) voor volledige voorbeelden.

### ioBroker

Gebruik versie 7.0.10 of nieuwer van de [ioBroker ems-esp adapter](https://github.com/tp1de/ioBroker.ems-esp). De auteur raadt af om die versie te installeren voordat EMS-ESP zelf op 3.10.0 draait.

1. Maak onder **Instellingen > Beveiliging > API-sleutels** een sleutel met "Lees- en schrijftoegang" aan voor ioBroker.
2. Werk de adapter bij.
3. Plak de sleutel in het veld **EMS-ESP-toegangstoken** in de instellingen van de adapter en vervang daarmee het oude toegangstoken.
4. Sla de instellingen op en start de adapterinstantie opnieuw op.

Als je versie 7.0.8 of ouder blijft gebruiken, verstuurt de adapter de sleutel niet wanneer hij waarden uitleest. Wijzig in dat geval ook het EMS-ESP-adres in de instellingen van de adapter zodat de sleutel wordt opgenomen, bijvoorbeeld `http://iobroker:emsesp_...@192.168.1.10`. De naam vóór `:` mag willekeurig zijn.

Je hoeft je back-up na de upgrade niet te uploaden. Bewaar deze voor het geval je terug wilt naar versie 3.8.x of 3.9.x. De volledige lijst met ingrijpende wijzigingen vind je in de [ChangeLog](Version-Release-History.md).

## Terugkeren naar een oudere versie \{#going-back-to-an-older-version\}

Vanaf 3.10.0 worden wachtwoorden in gehasht vorm opgeslagen. Oudere versies interpreteren de opgeslagen hash alsof het het wachtwoord zelf is, dus als je teruggaat naar 3.8.x of 3.9.x, werkt je gebruikelijke wachtwoord niet meer.

### 1. Installeer de oudere versie

Download de `.bin` voor je bord via de [release page](https://github.com/emsesp/EMS-ESP32/releases) en upload deze via **Instellingen > EMS-ESP-firmware**, of via de [Recovery App](Recovery-App.md). Versies ouder dan 3.10.0 zijn niet ondertekend, dus EMS-ESP geeft de melding „Dit is geen officiële EMS-ESP-build”: klik op „Toch installeren”, zie [Official and custom builds](#official-and-custom-builds). Je kunt de firmware ook via USB flashen met de [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher).

### 2. Meld je opnieuw aan

**Met de systeemback-up die je vóór de upgrade hebt gemaakt.** Deze moet zijn gemaakt op versie 3.8.x of 3.9.x. Een back-up die is gemaakt op 3.10.0 helpt niet, omdat deze geen wachtwoorden bevat of alleen de gehashte versies ervan.

1. Voer een fabrieksreset uit. Je kunt nog geen aanmelding uitvoeren via de webinterface, dus gebruik een van de volgende opties:
   - in versie 3.9.x met de [Recovery App](Recovery-App.md) (16 MB-kaarten): de Recovery-app 1.1.0 blijft geïnstalleerd wanneer je teruggaat en accepteert nog steeds je gebruikelijke beheerderswachtwoord. Houd de GPIO-knop ongeveer 10 seconden ingedrukt om het programma te starten, log in en klik op **Factory Reset**.
   - bij versie 3.8.x: houd de GPIO-knop ongeveer 10 seconden ingedrukt, waarna de fabrieksinstellingen onmiddellijk worden hersteld.
   - de seriële console: `su` met het wachtwoord `ems-esp-neo` (zie hieronder), en vervolgens `call system format`.
2. Maak verbinding met het EMS-ESP-toegangspunt, log in met de standaardgebruikersnaam `admin` en het standaardwachtwoord `admin`, en upload de back-up via Instellingen > Download/Upload.

**Als je die back-up niet hebt, of als je je instellingen wilt behouden zonder een fabrieksreset**, log dan in via de seriële console via USB; zie [Console](Console.md):

1. Maak verbinding met de seriële console op 115200 baud, druk op CTRL-D en typ `su`. Het wachtwoord is `ems-esp-neo`, aangezien 3.10.0 het Super User-wachtwoord uit de instellingen heeft verwijderd.
2. Typ `show users`. Het wachtwoord van elke gebruiker wordt weergegeven als een lange tekst die begint met `$pbkdf2-sha256$`.
3. Log in op de webinterface met die gebruikersnaam en de volledige tekst als wachtwoord, van `$pbkdf2-sha256$` tot het einde. Kopieer en plak de tekst; deze is ongeveer 120 tekens lang.
4. Stel onder Beveiliging > Gebruikers voor elke gebruiker een nieuw wachtwoord in en wijzig onder Beveiliging > Instellingen het wachtwoord van de supergebruiker, aangezien `ems-esp-neo` algemeen bekend is.

Anders kun je met een fabrieksreset weer toegang krijgen, maar worden alle instellingen gewist.

### 3. Verbind je integraties opnieuw

Oudere versies beschikken niet over API-sleutels. Voor integraties zoals Home Assistant REST-sensoren, Node-RED of scripts is opnieuw een toegangstoken nodig: ga naar Beveiliging > Gebruikers, klik op het sleutelpictogram naast een gebruiker en gebruik dat token in plaats van de API-sleutel. Maak de tokens aan nadat je het wachtwoord van de supergebruiker hebt gewijzigd, aangezien de bestaande tokens niet meer werken zodra je het wachtwoord wijzigt.

:::warning[Oudere versies hebben bekende beveiligingsproblemen]

In versies ouder dan 3.10.0 zijn de beveiligingsproblemen verholpen die in 3.10.0 zijn opgelost. Ga alleen terug als dat echt nodig is, schakel Telnet uit en voer zo snel mogelijk weer een upgrade uit.

:::

## Standaard- en aangepaste versies \{#official-and-custom-builds\}

Vanaf 3.10.0 controleert EMS-ESP of de firmware een officiële build is wanneer je een firmwarebestand uploadt via de webinterface, een versie installeert vanuit de versielijst van de webinterface of een bestand uploadt via de Recovery-app. Officiële releases en ontwikkelingsversies van [GitHub](https://github.com/emsesp/EMS-ESP32/releases) zijn ondertekend door EMS-ESP en worden direct geïnstalleerd. Op de EMS-ESP-firmwarepagina staat naast de versie ‘Officiële versie’ vermeld.

Al het andere is een aangepaste build, bijvoorbeeld een die je zelf hebt samengesteld, een community-build, een versie ouder dan 3.10.0, of een bestandssysteem-image. De webinterface geeft dan de melding „Dit is geen officiële EMS-ESP-build” weer voordat er iets wordt geïnstalleerd. Klik op „Toch installeren“ om het te installeren, of laat het staan als je dit niet had verwacht. Op de EMS-ESP-firmwarepagina wordt dan „Aangepaste build“ weergegeven.

Installeer een aangepaste versie alleen als je zeker weet dat deze uit een betrouwbare bron afkomstig is. Als je een officiële versie verwachtte, is het bestand mogelijk gewijzigd of beschadigd, bijvoorbeeld door een browser of downloadmanager. Download het dan opnieuw vanaf de releasepagina.

Het flashen via USB met de [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher) of esptool is niet aangevinkt.

Als je je eigen firmware bouwt, raadpleeg dan [Installing your own build](https://github.com/emsesp/EMS-ESP32/blob/dev/CONTRIBUTING.md#installing-your-own-build).

## Waarom moet ik mijn wachtwoord opnieuw invoeren? \{#why-am-i-asked-for-my-password-again\}

Vanaf 3.10.0 vraagt de webinterface opnieuw om je wachtwoord voordat wijzigingen worden doorgevoerd die de controle over het apparaat kunnen overnemen of je de toegang tot het apparaat kunnen ontzeggen:

- firmware uploaden of installeren, inclusief de Recovery-app, en overschakelen naar de andere firmwarepartitie
- een back-up terugzetten of er een downloaden met wachtwoorden en sleutels
- een fabrieksreset
- gebruikers en wachtwoorden toevoegen, wijzigen of verwijderen, en API-sleutels aanmaken of intrekken
- CORS inschakelen, toegestane hostnamen toevoegen of telnet inschakelen

Zodra je de gegevens hebt ingevoerd, wordt er gedurende 5 minuten niet meer om gevraagd in die browser. Als je opnieuw inlogt of EMS-ESP opnieuw opstart, wordt dit beëindigd.

Scripts die deze wijzigingen doorvoeren via een aanmelding via de webinterface, krijgen HTTP-status 428. Ze moeten het wachtwoord eerst verzenden met `POST /rest/confirmPassword` en de body met `{"password":"..."}`, waarbij hetzelfde token wordt gebruikt. Integraties met API-sleutels en MQTT ondervinden hier geen hinder van.

## Firmware installeren via een URL

Vanaf 3.10.0 kan firmware alleen worden geïnstalleerd via een URL van een EMS-ESP-release op GitHub, die begint met `https://github.com/emsesp/EMS-ESP32/releases/`. De versielijst van de webinterface maakt altijd gebruik van deze URL’s. Als het om een ander bestand gaat, moet je het eerst downloaden en vervolgens uploaden via de webinterface.

## Firmware terugzetten naar \{#firmware-rollback\}

Vanaf 3.9.1 wordt een nieuw geïnstalleerde firmware pas behouden als deze 2 minuten heeft gedraaid. Als de firmware eerder crasht of opnieuw opstart, keert de gateway terug naar de firmware die daarvoor draaide. Als er geen firmware aanwezig is, starten kaarten met de [Recovery App](Recovery-App.md) in plaats daarvan de Recovery App. Dit werkt op alle kaarten, ook die met 4 MB, aangezien EMS-ESP altijd twee firmwarepartities heeft (`app0` en `app1`).

Dit geldt voor firmware die wordt geïnstalleerd terwijl EMS-ESP of de Recovery App actief is: het uploaden van een bestand via de webinterface, het installeren van een versie uit de versielijst van de webinterface of het uploaden via de Recovery App. Het flashen via USB met de [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher) of esptool wordt niet gecontroleerd; die firmware wordt direct behouden.

Elke herstart binnen de eerste 2 minuten telt mee, ook als je zelf op ‘Herstarten’ klikt, dus wacht tot de firmware is bevestigd. Er zijn twee uitzonderingen:

- wanneer EMS-ESP de instellingen uit een oudere versie overzet en opnieuw opstart om ze toe te passen, wordt de nieuwe firmware als eerste gebruikt
- als je binnen de eerste 2 minuten andere firmware installeert, blijft de firmware die op dat moment actief is, eerst in gebruik

Het systeemlogboek laat zien wat er gebeurt:

| Bericht | Betekenis |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `New firmware, it will be confirmed after running for 120 seconds` | wordt bij het opstarten weergegeven; de nieuwe firmware is in de proefperiode |
| `New firmware confirmed as working` | de 2 minuten zijn verstreken, de firmware blijft behouden |
| `Firmware in partition app1 failed to start and was rolled back`   | de firmware in `app1` (of `app0`) hield het nog geen 2 minuten vol; de gateway schakelde weer over naar de andere |

De controle wordt uitgevoerd door de bootloader, het kleine programmaatje aan het begin van het flashgeheugen dat bepaalt welke firmware wordt opgestart. Bij het installeren van firmware via de webinterface wordt de bootloader nooit vervangen; dat gebeurt alleen bij het flashen via USB. Gateways die via USB zijn geflashed met 3.9.0 hebben een bootloader zonder rollback-functie. Ze blijven normaal werken, maar een mislukte update wordt niet teruggedraaid. Als je het eerste bericht niet ziet na het installeren van nieuwe firmware via de webinterface, flash dan 3.9.1 of nieuwer één keer via USB om een bootloader met rollback te krijgen.

Nadat de firmware is geverifieerd, houdt EMS-ESP crashes in de gaten: op kaarten met de Recovery App wordt deze gestart nadat er vijf keer achter elkaar een crash is opgetreden, zie [When it starts](Recovery-App.md#when-it-starts).
