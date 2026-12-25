---
title: Web interface
id: WebUI
description: Open the EMS-ESP web interface, and what the Dashboard, Devices, Modules, Status, Settings and Help pages show you.
---

# Webinterface

Via de webinterface (WebUI) kunt u uw verwarmingssysteem bekijken en EMS-ESP instellen. Deze draait op de gateway zelf, dus u hebt geen app of account nodig.

:::note

Op deze pagina wordt de WebUI van 3.10.0 beschreven. In oudere versies zien het menu en de pagina’s er anders uit.

:::

## Open het

1. Open `http://ems-esp` of `http://ems-esp.local` in een browser op een telefoon, tablet of computer die zich in hetzelfde netwerk bevindt. Als dat niet lukt, gebruik dan het IP-adres dat je in je router kunt vinden. Je kunt de naam wijzigen via **Instellingen > Netwerk**.
2. Log in. Volg voor een nieuwe gateway de [First time setup](Configuring#eerste-installatie).

Wat je kunt doen, hangt af van de gebruiker waarmee je inlogt:

- Een **beheerder** kan alles wijzigen.
- Een **gast** kan waarden bekijken en de opdrachten en profielen uitvoeren die gasten mogen uitvoeren.

Beheerders kunnen gebruikers toevoegen en wijzigen onder **Instellingen > Beveiliging**.

## Dashboard

Dit is de pagina waarmee de WebUI opent. Op de startpagina wordt voor elk onderdeel van je verwarmingssysteem een kaart weergegeven, zoals de verwarmingscircuits, warm water, de warmtepomp, het energieverbruik en storingen. Welke kaarten je te zien krijgt, hangt af van je apparaten.

![Dashboard. Home, with a card for each part of the heating system.](/media/screenshot/web_home.png)

- Pas de meest gebruikte instellingen, zoals de doeltemperatuur, rechtstreeks op de kaart zelf aan.
- Open het menu naast de kaarten om alle waarden van een onderdeel te bekijken, bijvoorbeeld de ketel.
- Gebruik **Zoeken** om een waarde op naam te zoeken.
- Zet een sterretje bij een waarde om deze toe te voegen aan **Favorieten**.
- Klik op het potloodje om kaarten te verplaatsen of te verbergen. Dit heeft alleen invloed op de browser die je op dat moment gebruikt.

## Apparaten

Elk apparaat op de bus, met alle waarden die je kunt uitlezen of wijzigen.

![Devices. A boiler selected, with its entities listed.](/media/screenshot/web_devices.png)

## Modules

Extra functies van EMS-ESP. Gasten zien alleen de sensoren.

| Pagina | Waarvoor dient het? |
| ---------------------------------------------- | ----------------------------------------------------------------- |
| [Sensors](Sensors.md) | temperatuursensoren, en analoge en digitale in- en uitgangen    |
| [Customizations](Configuring.md#customizing-entities) | hernoem apparaten en entiteiten, of verberg degene die je niet nodig hebt |
| [Commands](Commands.md) | bewaar opdrachten om handmatig uit te voeren, of via de Scheduler, MQTT en API |
| [Profiles](Profiles.md) | meerdere instellingen in één keer wijzigen |
| [Alerts](Alerts.md) | ontvang een melding wanneer er iets is dat je aandacht vereist |
| [Spot Price](Spot-Price.md) | pas de verwarming aan aan de uurprijs voor elektriciteit |
| [Scheduler](Scheduler.md) | commando’s uitvoeren op een bepaald tijdstip of onder bepaalde voorwaarden |
| [Custom Entities](Custom-Entities.md) | waarden toevoegen die EMS-ESP nog niet kent |

## Status

Status van de gateway: de EMS-bus, het netwerk, MQTT, de tijd, het geheugen en de firmwareversie. Klik op een item voor meer informatie. Het **systeemlogboek** is hier ook te vinden.

![Status. The system, live.](/media/screenshot/web_status.png)

## Instellingen

Alles wat je eenmalig instelt, zoals het bord, het netwerk, MQTT, gebruikers en API-sleutels. Hier kun je ook een back-up maken en de firmware bijwerken. [Configuring](Configuring.md) geeft uitleg over elke pagina.

![Settings. Connectivity, system and maintenance.](/media/screenshot/web_settings.png)

Onder **Instellingen > MQTT** vind je de broker, de onderwerpen en de detectiefunctie voor Home Assistant. Zie [MQTT](MQTT.md).

![MQTT. Broker, topics, and discovery.](/media/screenshot/web_mqtt.png)

## Help

Links naar de documentatie en de community, en de informatie die je moet vermelden wanneer je een probleem meldt. Zie [Getting Support](Support.md).

## Taal

De WebUI is beschikbaar in veertien talen: Engels, Bulgaars, Tsjechisch, Duits, Frans, Hongaars, Italiaans, Nederlands, Noors, Pools, Slowaaks, Zweeds, Turks en Chinees. De firmware voor 4 MB-kaarten is alleen beschikbaar in het Engels en Duits.

Klik op je gebruikersnaam onderaan het menu om een taal te kiezen. Dit heeft alleen invloed op de browser die je gebruikt. De taal van de entiteitsnamen in MQTT en de API wordt ingesteld onder **Instellingen > Toepassing**.
