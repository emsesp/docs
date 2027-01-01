---
id: Gateway-Certificate
title: Gateway certificate
description: What the gateway certificate of a BBQKees gateway means, how to ask for one and how to add it
---

# Gateway-Zertifikat

Ein Gateway vom Typ EMS-ESP 3.10.0 des Herstellers BBQKees Electronics kann über ein Zertifikat verfügen, das seine Echtheit bestätigt. EMS-ESP überprüft dies direkt auf dem Gateway selbst, ohne dass eine Netzwerkverbindung erforderlich ist.

:::info[Das ist nur eine Beschriftung]

EMS-ESP funktioniert bei jedem Status auf die gleiche Weise, auch auf selbst gebauten Platinen. Sie müssen nichts tun.

:::

Den Status können Sie in der Web-Benutzeroberfläche unter „Status > Hardware“ einsehen:

| Darstellung | Bedeutung |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Verifiziertes BBQKees-Gateway | Das Zertifikat ist gültig und gehört zu diesem Gateway |
| BBQKees-Gateway (noch nicht registriert) | Das Gateway verfügt über eine BBQKees-ID, jedoch über kein Zertifikat, beispielsweise weil es verkauft wurde, bevor es Zertifikate gab |
| Nicht verifizierte Hardware | Alles andere, wie zum Beispiel eine selbst gebaute Platine oder ein Gateway eines anderen Anbieters. Das bedeutet nicht, dass etwas nicht in Ordnung ist |

Bei Fragen zur Hardware wenden Sie sich bitte an den Verkäufer des Gateways. Jeder kann [report a problem with the firmware](Support.md).

## Beantragung eines Zertifikats

Wenn Ihr Gateway „BBQKees Gateway (noch nicht registriert)“ anzeigt, können Sie ein Zertifikat anfordern:

1. Melden Sie sich als Administrator an und wechseln Sie zu „Status“ > „Hardware“. Kopieren Sie die gesamte Zeile „Hardware“, zum Beispiel `BBQKees Electronics E32V2.2 rev.2.2/2024073`.
2. Klicken Sie neben „Gateway-Zertifikat“ auf **Hinzufügen**. Kopieren Sie die dort angezeigte MAC-Adresse. Wenn keine angezeigt wird, führen Sie auf der Seite „Systemprotokoll“ den Befehl `show system` aus und kopieren Sie die „Basis-MAC-Adresse“.
3. Senden Sie die Hardware-Bezeichnung, die MAC-Adresse und Ihre Bestellnummer über den [contact page](https://bbqkees-electronics.nl/contact/) an BBQKees Electronics.
4. Sie erhalten eine Textzeile als Antwort, die mit `EMSESP-GW1|` beginnt. Fügen Sie diese wie unten beschrieben ein.

:::warning

Verwenden Sie nicht die MAC-Adresse auf der Seite „Netzwerk“. Bei Ethernet handelt es sich um eine andere, und das Zertifikat würde abgelehnt werden.

:::

## Hinzufügen des Zertifikats

Gehen Sie zu „Status“ > „Hardware“, klicken Sie neben „Gateway-Zertifikat“ auf **Hinzufügen**, fügen Sie die gesamte Zeile ein und klicken Sie auf **Speichern**. Der Status ändert sich sofort in „Verifiziertes BBQKees-Gateway“.

Sie können es auch im [Console](Console.md) einfügen:

- als Administrator: `call system gatewaycert <certificate>`
- über die serielle Konsole per USB, ohne sich anzumelden: `set gatewaycert <certificate>`

Ein Zertifikat funktioniert nur auf dem Gateway, für das es erstellt wurde. Falls es abgelehnt wird, überprüfen Sie bitte, ob Sie die gesamte Zeile kopiert und die richtige MAC-Adresse angegeben haben.

Das Zertifikat bleibt auch nach einem Firmware-Update und einem Werksreset erhalten. Es ist nicht Teil einer Systemsicherung, und nach dem Löschen des gesamten Flash-Chips müssen Sie es erneut hinzufügen. Bewahren Sie die Zeile daher an einem sicheren Ort auf.
