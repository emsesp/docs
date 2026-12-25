---
id: Support
title: Getting Support
description: Find help and support for EMS-ESP through Discord, GitHub, and community resources
---

# Hulp krijgen

Als u op zoek bent naar ondersteuning voor EMS-ESP, of als u een vraag of suggestie hebt, zijn dit de mogelijkheden:

- Als je een BBQKees-gatewaykaart gebruikt en problemen hebt met het aansluiten ervan, ga dan eerst naar [BBQKees' EMS Gateway Documentation](https://bbqkees-electronics.nl/wiki/).
- Bekijk het gedeelte [Troubleshooting](Troubleshooting.md) voor oplossingen voor veelvoorkomende problemen.
- Probeer eens contact op te nemen met de **EMS-ESP-community** op [Discord](https://discord.gg/GP9DPSgeJq). Dit is een goede plek om algemene vragen te stellen en met andere gebruikers te praten. Hier heb je een grotere kans op snelle reacties.
- Zoek in de bestaande **[GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)**, zowel openstaande als afgesloten, want misschien is je probleem al opgelost.
- **Zoek** in de [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions), want misschien vind je daar een antwoord op je vraag.
- Maak als laatste redmiddel een [Problem Report](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) aan op GitHub volgens de onderstaande richtlijnen.

## Voordat je een GitHub-issue aanmaakt

Zorg ervoor dat je de nieuwste stabiele of ontwikkelingsversie van de firmware gebruikt. Oudere versies worden niet langer ondersteund, omdat we simpelweg niet over de middelen beschikken om elke versie te ondersteunen.

Gebruikers met door BBQKees gecertificeerde gateway-kaarten krijgen voorrang bij ondersteuning. Dit komt omdat zij garantie hebben en wij ervoor willen zorgen dat zij de best mogelijke ondersteuning krijgen. Gebruikers die hun eigen EMS-gateway-kaarten hebben gebouwd of een niet-officiële kloon gebruiken, krijgen beperkte ondersteuning, aangezien we in de meeste gevallen hebben vastgesteld dat het om hardwaregerelateerde problemen gaat.

## Wat moet er worden opgenomen \{#what-to-include\}

:::warning

Meldingen zonder systeemgegevens worden zonder onderzoek gesloten.

:::

1. **Systeeminformatie.** Hierin worden je firmwareversie, je instellingen (zonder wachtwoorden) en de EMS-apparaten die je hebt weergegeven. Open **Help** in de WebUI, klik op **Systeeminformatie** onder "Een probleem melden" en voeg het `system_info.json`-bestand toe.
2. **Het systeemlogboek**, indien mogelijk. Meld je aan als beheerder, open **Status > Systeemlogboek** en download het logboek. Als het probleem met een EMS-apparaat te maken heeft, stel het logboekniveau dan eerst in op TRACE en wacht tot het probleem zich opnieuw voordoet.
3. Het probleem dat u ondervindt.
4. De stappen om het probleem te reproduceren.
5. Het verwachte gedrag.
6. Het daadwerkelijke gedrag.

Vanaf 3.10.0 toont de Help-pagina ook een **korte samenvatting** van je systeem. Gebruik **Kopiëren** om deze in een chat op Discord te plakken.

Als de Help-pagina niet werkt, open dan `http://ems-esp.local/api/system/info` in je browser en sla de weergegeven inhoud op. Gebruik je eigen hostnaam of IP-adres als je deze hebt gewijzigd. Vanaf 3.10.0 vraagt de browser om je EMS-ESP-gebruikersnaam en wachtwoord.
