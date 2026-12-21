---
title: Getting Started
id: Getting-Started
sidebar_label: Getting Started
sidebar_position: 1
description: What you need to run EMS-ESP. An ESP32, a gateway on the EMS bus, and what the status LED is telling you.
hide_table_of_contents: true
---

# Erste Schritte

EMS-ESP läuft auf einem ESP32 mit einem Gateway, das die Platine mit dem Heizungsbus verbindet. Das benötigen Sie, bevor Sie das Firmware-Flash durchführen.

## Der Vorstand

Die Firmware läuft auf einem ESP32 von [Espressif](https://www.espressif.com/en/products/socs). Unterstützt werden die Modelle ESP32, S2, S3, C3 und C6. Es werden Binärdateien für den ESP32 mit 4 MB (mit [some limitations](Installing#einschränkungen-bei-4-mb-platinen)), 16 MB und 16 MB mit PSRAM sowie für den ESP32-S3 mit 16 MB und PSRAM bereitgestellt. Andere Boards werden mit PlatformIO aus dem Quellcode kompiliert.

Bereits getestete Platinen sind unter [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/839#discussioncomment-4493156) aufgeführt.

## Das Tor

Der ESP32 unterstützt EMS von sich aus nicht. Ein separater Schaltkreis übernimmt das Lesen und Schreiben auf dem Bus. [BBQKees Electronics](https://bbqkees-electronics.nl) vertreibt dieses Gateway, das bereits zum Flashen bereit ist.

<div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start'}}>
  <img src="/media/images/EMS-Gateway-S3.png" alt="EMS Gateway S3" width="300" />
  <img src="/media/images/EMS-Gateway-E32-V2.png" alt="EMS Gateway E32 V2" width="300" />
</div>

## Die Status-LED

Die LED auf der Platine zeigt den Betriebszustand von EMS-ESP an. Platinen mit einer RGB-LED zeigen die unten aufgeführten Farben an. Eine einfache LED leuchtet, anstatt eine Farbe anzuzeigen.

**Dauerhaft grün.** Alles in Ordnung: Der EMS-Bus und das Netzwerk sind beide verbunden. Wenn Sie in den Einstellungen die Option **„LED ausblenden“** aktivieren, bleibt die LED stattdessen ausgeschaltet.

Wenn kein Gerät angeschlossen ist, blinkt die LED etwa einmal pro Sekunde kurz auf, auch wenn die Option **„LED ausblenden“** aktiviert ist:

**Ein blauer Lichtblitz.** Der EMS-Bus ist nicht angeschlossen. Überprüfen Sie das Kabel, den EMS-Tx-Modus und das Board-Profil.

**Zwei rote Blinksignale.** Es besteht keine WLAN- oder Ethernet-Verbindung. EMS-ESP funktioniert ausschließlich mit 2,4-GHz-WLAN und WPA2.

**Zwei rote Blinksignale und ein blaues.** Weder der EMS-Bus noch das Netzwerk sind verbunden. Dies ist in den ersten Sekunden nach einem Neustart normal. Sollte dieser Zustand anhalten, ist möglicherweise das Board-Profil fehlerhaft.

**Dauerhaft gelb.** Die Taste wird gedrückt.

**Schnelles gelbes Blinken.** Die Taste wurde lange genug gedrückt, um ein Zurücksetzen auf die Werkseinstellungen durchzuführen. Die LED blinkt 5 Sekunden lang, dann werden die Einstellungen gelöscht.

Sie können die LED auch selbst mit dem Befehl `system/led` blinken lassen, zum Beispiel `red:blink2`, um eine Platine zu finden oder als Signal aus einer Automatisierung.
