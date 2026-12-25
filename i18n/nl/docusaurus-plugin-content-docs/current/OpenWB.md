---
id: openWB
title: openWB Integration
description: Integrate EMS-ESP with openWB to control a heat pump with surplus solar power
---

# openWB

<img src="/media/logo/openwb-logo.png" alt="openWB logo" width="200" />

[openWB](https://openwb.de) kan EMS-ESP gebruiken om een warmtepomp aan te sturen met overtollige zonne-energie. openWB 2.3.0 heeft EMS-ESP als verbruiker toegevoegd. Gebruik 2.4.0 of nieuwer, omdat 2.3.0 geen warmtepompen vindt die EMS-ESP weergeeft als `boiler`.

## Wat het doet

- Het haalt de vermogensgegevens van de warmtepomp op uit `hpcurrpower`.
- Om de warmtepomp in en uit te schakelen, past deze de instellingen van de externe ingangen `hpin4opt` en `hpin1opt` aan.
- Om een vermogenslimiet in te stellen, moet `pvmaxcomp` worden aangepast. Dit werkt niet bij elke warmtepomp.

Controleer in de EMS-ESP WebUI of je warmtepomp over deze entiteiten beschikt.

:::warning
openWB overschrijft de instellingen van de externe ingangen 1 en 4. Noteer eerst je huidige waarden en gebruik deze functie niet als die ingangen al in gebruik zijn.
:::

## Het instellen

1. Ga in EMS-ESP naar **Instellingen > Beveiliging > API-sleutels** en maak een sleutel met „Lees- en schrijftoegang” aan.
2. Voeg in openWB een verbruiker toe en kies EMS-ESP.
3. Voer het IP-adres van EMS-ESP in en de API-sleutel als token.

Zie de [pull request](https://github.com/openWB/core/pull/3969) waarin EMS-ESP aan openWB is toegevoegd voor de technische details.
