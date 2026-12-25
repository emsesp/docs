---
id: Recovery-App
title: Recovery App
description: What the EMS-ESP Recovery App can do, how to install it, and how to connect to it when the gateway does not start
---

# Herstel-app

Vanaf 3.9.0 kan op printplaten met 16 MB of 32 MB flashgeheugen de EMS-ESP Recovery App worden geïnstalleerd. Het is een kleine, afzonderlijke firmware die in een eigen deel van het flashgeheugen staat (de `boot`-partitie), naast de twee partities die EMS-ESP bevatten (`app0` en `app1`). Als EMS-ESP niet meer opstart of als een firmware-update mislukt is, kun je met de Recovery App de gateway via een browser weer aan de praat krijgen, zonder deze via USB aan te sluiten. De 4 MB-kaarten hebben hier geen ruimte voor, zie [Limitations on 4MB boards](Installing#limitations-on-4mb-boards).

EMS-ESP 3.9.0 wordt geleverd met de Recovery App 1.0.0, en 3.10.0 met de Recovery App 1.1.0. Voor functies gemarkeerd met **[3.10.0]** is de Recovery App 1.1.0 vereist, zie [What's new in 3.10.0](#whats-new-in-3100).

## Wat het kan doen

Nadat je je hebt aangemeld, toont de Recovery-app een dashboard waarop je het volgende kunt doen:

- **Firmware uploaden**: installeer een EMS-ESP-firmware-`.bin`-bestand in een van de EMS-ESP-partities. Standaard wordt eerst een lege partitie gekozen, vervolgens een partitie waarvan de firmware niet kon worden opgestart, en anders de partitie met de oudste firmware, zodat een werkende firmware als back-up behouden blijft. U kunt ook zelf de partitie kiezen. U kunt het `.md5`-bestand ook eerst uploaden om de firmware te controleren.
  - **[3.10.0]** Net als in de webinterface wordt een officiële build direct geïnstalleerd, terwijl bij een aangepaste build eerst om toestemming wordt gevraagd; zie [Official and custom builds](Upgrading.md#official-and-custom-builds).
- **Firmware starten**: start het systeem opnieuw op met een van de geïnstalleerde EMS-ESP-firmwareversies. De tabel toont de versie en de installatiedatum van elke firmwareversie en geeft een waarschuwing als een firmwareversie eerder niet kon worden gestart.
- **Fabrieksinstellingen herstellen**: alle EMS-ESP-instellingen wissen. Deze optie wordt niet weergegeven als het herstellen van de fabrieksinstellingen is uitgeschakeld in de EMS-ESP-instellingen.
  - **[3.10.0]** Ook de volledige bestandssysteempartitie en de crashdump worden gewist, zodat oude wachtwoorden en sleutels niet meer uit het flashgeheugen kunnen worden uitgelezen.
- **[3.10.0] Crash-dump**: de dump van de laatste crash downloaden of wissen; zie [Reporting a crash](Crashes.md#reporting-a-crash). Dit gedeelte wordt alleen weergegeven als er een dump beschikbaar is.

Daarnaast wordt ook weergegeven waarom het is gestart, welke chip het bevat, met welk netwerk het is verbonden en welke firmwareversies er zijn geïnstalleerd.

De Recovery-app leest alleen de EMS-ESP-instellingen; deze worden nooit gewijzigd, behalve bij een fabrieksreset. De app kan geen bestandssysteemimage installeren of een back-up herstellen.

## Installeren en bijwerken

Open **Instellingen > EMS-ESP-firmware** (**Instellingen > Versie** vóór 3.10.0) in de EMS-ESP-webinterface. Op kaarten die dit ondersteunen, is er een rij **Recovery App** met de geïnstalleerde versie of de melding "Niet geïnstalleerd". Klik op de installatieknop om de nieuwste versie van GitHub te downloaden. **[3.10.0]** Wanneer er een nieuwere versie beschikbaar is, kun je deze via dezelfde knop bijwerken en geeft de regel aan of de geïnstalleerde Recovery App een officiële build is. Je kunt het `EMS-ESP-Recovery-<version>-<chip>-16MB[+].bin`-bestand ook downloaden via de [release page](https://github.com/emsesp/EMS-ESP32/releases) en het uploaden zoals normale firmware. Het installeren van de Recovery App zorgt er niet voor dat EMS-ESP opnieuw opstart en heeft geen invloed op je instellingen of de geïnstalleerde EMS-ESP-firmware.

De Recovery-app kan alleen via EMS-ESP worden geïnstalleerd, niet vanuit de Recovery-app zelf.

## Wanneer het begint \{#when-it-starts\}

De Recovery-app start:

- wanneer je op **Opnieuw opstarten in de Recovery-app** klikt in **Instellingen > EMS-ESP-firmware**
- Alleen in versie 3.9.x: als je de GPIO-knop ongeveer 10 seconden ingedrukt houdt, tenzij de fabrieksreset is uitgeschakeld in de EMS-ESP-instellingen. Vanaf 3.10.0 wordt er onmiddellijk een fabrieksreset uitgevoerd
- automatisch, wanneer EMS-ESP na het opnieuw opstarten vijf keer achter elkaar crasht
- automatisch, wanneer een nieuw geïnstalleerde firmware binnen de eerste 2 minuten vastloopt of opnieuw opstart en er geen eerdere firmwareversie is om naar terug te keren, zie [Firmware rollback](Upgrading.md#firmware-rollback)

## Verbinding maken

De Recovery-app maakt gebruik van de netwerkinstellingen die door EMS-ESP zijn opgeslagen:

- het maakt verbinding via Ethernet als dit op je bord is ingesteld, anders via wifi, waarbij het statische IP-adres wordt gebruikt als je dat hebt ingesteld. Open het in een browser met het gebruikelijke IP-adres of `http://<hostname>.local`.
- er wordt ook altijd een toegangspunt gestart, dat is vernoemd naar je EMS-ESP-toegangspunt met de toevoeging `-recovery`, bijvoorbeeld `ems-esp-recovery`, met hetzelfde wachtwoord als dat van het toegangspunt. Maak hier verbinding mee en open `http://192.168.4.1`, of het IP-adres van het toegangspunt dat je in EMS-ESP hebt ingesteld.

Meld u aan met een bestaande EMS-ESP-beheerdersgebruikersnaam en wachtwoord. Gastgebruikers kunnen zich niet aanmelden. Als de instellingen niet kunnen worden gelezen, bijvoorbeeld na een fabrieksreset, gebruik dan de fabrieksaanmelding `admin`. In dat geval is een fabrieksreset niet mogelijk.

**[3.10.0]** Na een aantal mislukte inlogpogingen vraagt de Recovery-app je om een paar minuten te wachten voordat je het opnieuw probeert.

## Terug naar EMS-ESP

Door de gateway opnieuw op te starten of uit en weer in te schakelen, blijft deze in de Recovery-app. Om de app te verlaten, klik je op **Start Firmware** naast een werkende EMS-ESP-firmware, of upload je een nieuwe firmware, die na het uploaden wordt gestart.

## Wat is er nieuw in 3.10.0 \{#whats-new-in-3100\}

De Recovery-app 1.1.0, uitgebracht samen met EMS-ESP 3.10.0, biedt de volgende extra functies:

- een controle of de geüploade firmware een officiële EMS-ESP-build is, met de optie "Toch installeren" voor een aangepaste build
- het gedeelte **Crash Dump**, met een overzicht van de crash en knoppen om de dump te downloaden of te wissen
- ondersteuning voor de gehashte wachtwoorden van 3.10.0
- een limiet op mislukte inlogpogingen
- een fabrieksreset waarbij ook de volledige bestandssysteempartitie en de crashdump worden gewist
- firmware-uploads die nooit opstartbaar blijven als ze een controle niet doorstaan

:::warning[Werk de Recovery-app bij na het upgraden naar 3.10.0]

Vanaf 3.10.0 slaat EMS-ESP wachtwoorden op in gehasht vorm. De Recovery App 1.0.0 van 3.9.0 kan deze niet lezen, waardoor je gebruikelijke beheerderswachtwoord daar niet meer werkt. Nadat u EMS-ESP hebt geüpgraded naar 3.10.0, moet u de Recovery App bijwerken via **Instellingen > EMS-ESP-firmware**.

Als je niet kunt inloggen op de Recovery App 1.0.0, gebruik dan de volledige opgeslagen hash, beginnend met `$pbkdf2-sha256$`, als wachtwoord. Het consolecommando `show users` in EMS-ESP geeft dit weer, zie [Going back to an older version](Upgrading.md#going-back-to-an-older-version). Als EMS-ESP helemaal niet opstart, flash het dan via USB met de [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher).

:::
