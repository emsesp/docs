---
id: Loxone
title: Loxone Integration
description: Integrate EMS-ESP with Loxone using REST API or MQTT via Loxberry
---

# Loxone

![logo](/media/logo/loxone-logo.png)

Es gibt zwei Möglichkeiten, Loxone mit EMS-ESP zu verbinden:

- **REST-API**: Loxone liest und ändert Werte mithilfe von HTTP-Anfragen an den [API](Commands#http).
- **MQTT**: Hierfür wird ein separater Computer mit LoxBerry benötigt, beispielsweise ein Raspberry Pi.

Der [BBQKees wiki](https://bbqkees-electronics.nl/wiki/home-automations/loxone-configuration.html) beschreibt beide Methoden Schritt für Schritt.

## API-Schlüssel

Laut EMS-ESP 3.10.0 ist für jede Anfrage an die API ein API-Schlüssel erforderlich, auch zum Auslesen von Werten. Ohne diesen Schlüssel erhält Loxone den HTTP-Fehler 401.

1. Gehen Sie in EMS-ESP zu **Einstellungen > Sicherheit > API-Schlüssel** und erstellen Sie einen Schlüssel. Zum Lesen von Werten reicht „Lesen“ aus, zum Ändern benötigen Sie „Lesen und Schreiben“.
2. Senden Sie den Schlüssel bei jeder Anfrage im HTTP-Header `Authorization: Bearer <your API key>`.

Wenn Sie keinen Header festlegen können, geben Sie den Schlüssel in der Adresse von EMS-ESP als Passwort ein. Der Name vor dem `:` kann beliebig lauten:

```
http://loxone:<your API key>@192.168.1.10
```

Für MQTT ist kein API-Schlüssel erforderlich.
