---
id: Custom-Entities
title: Benutzerdefinierte Entitäten
description: Add your own entities that read or write values in a specific EMS telegram
---

# Benutzerdefinierte Entitäten

„Custom Entities“ ist eine fortschrittliche und leistungsstarke Möglichkeit, EMS-ESP zu erweitern, indem Sie eigene EMS-Entitäten hinzufügen, die Daten aus einem bestimmten EMS-Telegramm extrahieren. Dies ist nützlich, wenn EMS-ESP eine bestimmte Entität noch nicht unterstützt oder wenn Sie Daten aus einem Telegramm extrahieren möchten, das noch nicht unterstützt wird. Ein weiterer häufiger Anwendungsfall ist das Debuggen oder Beobachten bestimmter Verhaltensweisen beim Ändern von Parametern an einem EMS-Gerät.

Beispielsweise kann eine moderne Wärmepumpe über neue Funktionen verfügen, die nicht in EMS-ESP enthalten sind. In diesem Fall würden Sie den Befehl `watch` verwenden, um den eingehenden EMS-Datenverkehr anzuzeigen, und gleichzeitig bestimmte Parameter manuell anpassen. Sobald Sie das betreffende Telegramm und den Offset ermittelt haben, erstellen Sie eine benutzerdefinierte Entität, um den Typ genau abzustimmen und den Wert zu überprüfen. Beantragen Sie anschließend, dass dies in das nächste EMS-ESP-Release-Update aufgenommen wird.

![Web](/media/screenshot/web_customentities.png)
