---
id: Gateway-Certificate
title: Gateway certificate
description: What the gateway certificate of a BBQKees gateway means, how to ask for one and how to add it
---

# Gateway-certificaat

Een gateway van het type EMS-ESP 3.10.0, vervaardigd door BBQKees Electronics, kan voorzien zijn van een certificaat waaruit blijkt dat het om een origineel product gaat. EMS-ESP controleert dit op de gateway zelf, zonder dat er een netwerkverbinding nodig is.

:::info[Het is slechts een label]

EMS-ESP werkt bij elke status op dezelfde manier, ook op printplaten die je zelf hebt gebouwd. Je hoeft niets te doen.

:::

Je kunt de status bekijken in de webinterface onder Status > Hardware:

| Weergave | Betekenis |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Geverifieerde BBQKees-gateway | Het certificaat is geldig en hoort bij deze gateway |
| BBQKees Gateway (nog niet geregistreerd) | De gateway heeft een BBQKees-ID maar geen certificaat, bijvoorbeeld omdat deze is verkocht voordat er certificaten bestonden |
| Niet-geverifieerde hardware | Al het andere, zoals een printplaat die je zelf hebt gebouwd of een gateway van een andere verkoper. Dat betekent niet dat er iets mis is |

Voor vragen over de hardware kun je contact opnemen met de verkoper van de gateway. Iedereen kan [report a problem with the firmware](Support.md).

## Een certificaat aanvragen

Als er op je gateway "BBQKees Gateway (nog niet geregistreerd)" staat, kun je een certificaat aanvragen:

1. Log in als beheerder en ga naar Status > Hardware. Kopieer de volledige regel onder Hardware, bijvoorbeeld `BBQKees Electronics E32V2.2 rev.2.2/2024073`.
2. Klik op **Toevoegen** naast ‘Gateway-certificaat’. Kopieer het MAC-adres dat daar wordt weergegeven. Als je er geen ziet, voer dan `show system` uit op de pagina ‘Systeemlogboek’ en kopieer het ‘Basis-MAC-adres’.
3. Stuur de hardware-regel, het MAC-adres en uw bestelnummer naar BBQKees Electronics via hun [contact page](https://bbqkees-electronics.nl/contact/).
4. Je krijgt één regel tekst terug, die begint met `EMSESP-GW1|`. Voeg deze toe zoals hieronder beschreven.

:::warning

Gebruik het MAC-adres op de pagina ‘Netwerk’ niet. Bij Ethernet is dat een ander adres, en het certificaat zou dan worden geweigerd.

:::

## Het certificaat toevoegen

Ga naar Status > Hardware, klik op **Toevoegen** naast Gateway-certificaat, plak de volledige regel en klik op **Opslaan**. De status verandert onmiddellijk in "Geverifieerde BBQKees-gateway".

Je kunt het ook toevoegen in de [Console](Console.md):

- als beheerder: `call system gatewaycert <certificate>`
- via de seriële console via USB, zonder in te loggen: `set gatewaycert <certificate>`

Een certificaat werkt alleen op de gateway waarvoor het is aangemaakt. Als het wordt geweigerd, controleer dan of je de hele regel hebt gekopieerd en of je het juiste MAC-adres hebt verzonden.

Het certificaat blijft behouden na een firmware-update en een fabrieksreset. Het maakt geen deel uit van een systeemback-up, en nadat je de volledige flashchip hebt gewist, moet je het opnieuw toevoegen; bewaar de regel daarom op een veilige plek.
