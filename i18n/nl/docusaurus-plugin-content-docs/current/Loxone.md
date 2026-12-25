---
id: Loxone
title: Loxone Integration
description: Integrate EMS-ESP with Loxone using REST API or MQTT via Loxberry
---

# Loxone

![logo](/media/logo/loxone-logo.png)

Er zijn twee manieren om Loxone aan te sluiten op EMS-ESP:

- **REST API**: Loxone leest en wijzigt waarden via HTTP-verzoeken aan de [API](Commands#http).
- **MQTT**: hiervoor is een aparte computer met LoxBerry nodig, bijvoorbeeld een Raspberry Pi.

In de [BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/loxone-configuration.html) worden beide methoden stap voor stap beschreven.

## API-sleutel

Vanaf EMS-ESP 3.10.0 is voor elk verzoek aan de API een API-sleutel vereist, ook om waarden te lezen. Zonder API-sleutel krijgt Loxone een HTTP 401-foutmelding.

1. Ga in EMS-ESP naar **Instellingen > Beveiliging > API-sleutels** en maak een sleutel aan. Voor het lezen van waarden volstaat de optie „Lezen”, terwijl je voor het wijzigen ervan de optie „Lezen en schrijven” nodig hebt.
2. Verzend de sleutel bij elk verzoek in de HTTP-header `Authorization: Bearer <your API key>`.

Als je geen header kunt instellen, voer dan de sleutel in het adres van EMS-ESP in als wachtwoord. De naam vóór de `:` kan willekeurig zijn:

```
http://loxone:<your API key>@192.168.1.10
```

Voor MQTT is geen API-sleutel nodig.
