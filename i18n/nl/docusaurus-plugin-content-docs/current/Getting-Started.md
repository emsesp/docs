---
title: Getting Started
id: Getting-Started
sidebar_label: Aan de slag
sidebar_position: 1
description: Wat u nodig hebt voor EMS-ESP. Een ESP32, een gateway op de EMS-bus, en wat de status-LED zegt.
hide_table_of_contents: true
---

# Aan de slag

EMS-ESP draait op een ESP32, met een gateway die het board met de verwarmingsbus verbindt. Dit hebt u nodig voordat u flasht.

## Het board

De firmware draait op een ESP32 van [Espressif](https://www.espressif.com/en/products/socs). ESP32, S2, S3, C3 en C6 worden ondersteund. Binaries zijn er voor de ESP32 met 4 MB, 16 MB en 16 MB met PSRAM, en voor de ESP32-S3 met 16 MB en PSRAM. Andere boards bouwt u vanuit de broncode met PlatformIO.

Boards die al getest zijn, staan in [deze discussie](https://github.com/emsesp/EMS-ESP32/discussions/839#discussioncomment-4493156).

## De gateway

De ESP32 spreekt EMS niet vanzelf. Een apart circuit leest en schrijft de bus. [BBQKees Electronics](https://bbqkees-electronics.nl) verkoopt die gateway, klaar om te flashen.

<div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start'}}>
  <img src="/media/images/EMS-Gateway-S3.png" alt="EMS Gateway S3" width="300" />
  <img src="/media/images/EMS-Gateway-E32-V2.png" alt="EMS Gateway E32 V2" width="300" />
</div>

## De status-LED

De LED op het board laat zien wat het doet. U kunt hem uitzetten in de instellingen.

### Tijdens het opstarten

**Eén blauwe flits.** De EMS-bus is nog niet verbonden. Blijft dat zo, controleer dan de EMS Tx-modus en de kabel.

**Twee rode flitsen.** Wifi of ethernet maakt nog verbinding. EMS-ESP gebruikt alleen 2,4 GHz en WPA2.

**Drie flitsen, rood, rood, blauw.** Bus en netwerk maken allebei nog verbinding. Het boardprofiel kan verkeerd staan.

### Als het draait

**Vast licht.** De bus is verbonden en er komen gegevens binnen.

**Langzame puls.** Wifi of de bus maakt nog verbinding.

**Snelle puls.** Het board start op en configureert zich.
