---
id: IOBroker
title: ioBroker Integration
description: Connect EMS-ESP to ioBroker using the dedicated ioBroker.ems-esp adapter
---
# ioBroker

![logo](/media/logo/iobroker-logo.png)

The [ioBroker.ems-esp](https://github.com/tp1de/ioBroker.ems-esp) adapter by Thomas (@tp1de) connects EMS-ESP to ioBroker. It reads and writes values over the [API](Commands#http).

## API key

From EMS-ESP 3.10.0 the adapter needs an API key, also to read values:

1. In EMS-ESP, go to **Settings > Security > API Keys** and create a "Read and Write" key.
2. Install version 7.0.10 or newer of the adapter.
3. Paste the key into **EMS-ESP access token** in the adapter settings.

:::warning
The author advises not to install version 7.0.10 or newer if your EMS-ESP is still on 3.9.x. Update EMS-ESP first.
:::

If you are upgrading, see also [Upgrading](Upgrading#iobroker).

## More information

- [Documentation of the adapter in English (PDF)](https://github.com/tp1de/ioBroker.ems-esp/blob/main/doc/ems-esp-es.pdf)
- [ioBroker page in the BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/iobroker-configuration.html)
