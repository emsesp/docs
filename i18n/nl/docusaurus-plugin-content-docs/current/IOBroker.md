---
id: IOBroker
title: ioBroker Integration
description: Connect EMS-ESP to ioBroker using the dedicated ioBroker.ems-esp adapter
---

# ioBroker

![logo](/media/logo/iobroker-logo.png)

De [ioBroker.ems-esp](https://github.com/tp1de/ioBroker.ems-esp)-adapter van Thomas (@tp1de) koppelt EMS-ESP aan ioBroker. Deze leest en schrijft waarden via de [API](Commands#http).

## API-sleutel

Vanaf EMS-ESP 3.10.0 heeft de adapter een API-sleutel nodig, ook om waarden te lezen:

1. Ga in EMS-ESP naar **Instellingen > Beveiliging > API-sleutels** en maak een sleutel met de status „Lezen en schrijven” aan.
2. Installeer versie 7.0.10 of nieuwer van de adapter.
3. Plak de sleutel in het veld **EMS-ESP-toegangstoken** in de instellingen van de adapter.

:::warning
De auteur raadt aan om versie 7.0.10 of nieuwer niet te installeren als uw EMS-ESP nog op versie 3.9.x draait. Werk EMS-ESP eerst bij.
:::

Als u een upgrade uitvoert, raadpleeg dan ook [Upgrading](Upgrading#iobroker).

## Meer informatie

- [Documentation of the adapter in English (PDF)](https://github.com/tp1de/ioBroker.ems-esp/blob/main/doc/ems-esp-es.pdf)
- [ioBroker page in the BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/iobroker-configuration.html)
