---
id: Loxone
title: Loxone Integration
description: Integrate EMS-ESP with Loxone using REST API or MQTT via Loxberry
---
# Loxone

![logo](/media/logo/loxone-logo.png)

There are two ways to connect Loxone to EMS-ESP:

- **REST API**: Loxone reads and changes values with HTTP requests to the [API](Commands#http).
- **MQTT**: this needs a separate computer with LoxBerry, such as a Raspberry Pi.

The [BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/loxone-configuration.html) describes both methods step by step.

## API key

From EMS-ESP 3.10.0 every request to the API needs an API key, also to read values. Without one, Loxone gets HTTP 401.

1. In EMS-ESP, go to **Settings > Security > API Keys** and create a key. "Read" is enough to read values, and changing them needs "Read and Write".
2. Send the key with each request in the HTTP header `Authorization: Bearer <your API key>`.

If you can't set a header, put the key in the address of EMS-ESP as the password. The name before the `:` can be anything:

```
http://loxone:<your API key>@192.168.1.10
```

MQTT doesn't need an API key.
