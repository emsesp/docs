---
title: Getting Started
id: Getting-Started
sidebar_label: Erste Schritte
sidebar_position: 1
description: Was Sie für EMS-ESP brauchen. Ein ESP32, ein Gateway am EMS-Bus, und was die Status-LED sagt.
hide_table_of_contents: true
---

# Erste Schritte

EMS-ESP läuft auf einem ESP32, mit einem Gateway, das das Board mit dem Heizungsbus verbindet. Das brauchen Sie, bevor Sie flashen.

## Das Board

Die Firmware läuft auf einem ESP32 von [Espressif](https://www.espressif.com/en/products/socs). ESP32, S2, S3, C3 und C6 werden unterstützt. Binaries gibt es für den ESP32 mit 4 MB, 16 MB und 16 MB mit PSRAM, und für den ESP32-S3 mit 16 MB und PSRAM. Andere Boards bauen Sie aus dem Quellcode mit PlatformIO.

Bereits getestete Boards stehen in [diesem Beitrag](https://github.com/emsesp/EMS-ESP32/discussions/839#discussioncomment-4493156).

## Das Gateway

Der ESP32 spricht EMS nicht von allein. Eine eigene Schaltung liest und schreibt den Bus. [BBQKees Electronics](https://bbqkees-electronics.nl) verkauft dieses Gateway, fertig zum Flashen.

<div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start'}}>
  <img src="/media/images/EMS-Gateway-S3.png" alt="EMS Gateway S3" width="300" />
  <img src="/media/images/EMS-Gateway-E32-V2.png" alt="EMS Gateway E32 V2" width="300" />
</div>

## Die Status-LED

Die LED auf dem Board zeigt, was es gerade tut. In den Einstellungen können Sie sie abschalten.

### Beim Start

**Ein blaues Blinken.** Der EMS-Bus ist noch nicht verbunden. Bleibt es so, prüfen Sie den EMS-Tx-Modus und das Kabel.

**Zwei rote Blinksignale.** WLAN oder Ethernet verbindet sich noch. EMS-ESP nutzt nur 2,4 GHz und WPA2.

**Drei Blinksignale, rot, rot, blau.** Bus und Netzwerk verbinden sich beide noch. Das Board-Profil kann falsch sein.

### Im Betrieb

**Dauerlicht.** Der Bus ist verbunden und Daten kommen an.

**Langsames Pulsieren.** WLAN oder der Bus verbindet sich noch.

**Schnelles Pulsieren.** Das Board startet und konfiguriert sich.
