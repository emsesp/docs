---
title: Getting Started
id: Getting-Started
sidebar_label: Getting Started
sidebar_position: 1
description: What you need to run EMS-ESP. An ESP32, a gateway on the EMS bus, and what the status LED is telling you.
hide_table_of_contents: true
---

# Aan de slag

EMS-ESP draait op een ESP32, met een gateway die het bord met de verwarmingsbus verbindt. Dit heb je nodig voordat je het programma kunt flashen.

## Het bestuur

De firmware draait op een ESP32 van [Espressif](https://www.espressif.com/en/products/socs). De modellen ESP32, S2, S3, C3 en C6 worden ondersteund. Er zijn binaire bestanden beschikbaar voor de ESP32 met 4 MB (met [some limitations](Installing#beperkingen-bij-4-mb-kaarten)), 16 MB en 16 MB met PSRAM, en voor de ESP32-S3 met 16 MB en PSRAM. Andere boards worden vanuit de broncode gebouwd met PlatformIO.

De reeds geteste printplaten staan vermeld in [this discussion](https://github.com/emsesp/EMS-ESP32/discussions/839#discussioncomment-4493156).

## De toegangspoort

De ESP32 ondersteunt EMS op zichzelf niet. Een apart circuit leest en schrijft naar de bus. [BBQKees Electronics](https://bbqkees-electronics.nl) verkoopt die gateway, klaar om te worden geflashed.

<div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start'}}>
  <img src="/media/images/EMS-Gateway-S3.png" alt="EMS Gateway S3" width="300" />
  <img src="/media/images/EMS-Gateway-E32-V2.png" alt="EMS Gateway E32 V2" width="300" />
</div>

## De status-LED

Het lampje op het bord geeft aan hoe het met EMS-ESP gaat. Borden met een RGB-lampje geven de onderstaande kleuren weer. Een gewoon lampje brandt in plaats van een kleur weer te geven.

**Constant groen.** Alles is in orde: zowel de EMS-bus als het netwerk zijn aangesloten. Als je in de instellingen **LED verbergen** inschakelt, blijft het lampje uit.

Als er iets niet is aangesloten, knippert het LED-lampje ongeveer één keer per seconde kort achter elkaar, zelfs als **LED verbergen** is ingeschakeld:

**Eén blauwe flits.** De EMS-bus is niet aangesloten. Controleer de kabel, de EMS Tx-modus en het bordprofiel.

**Twee rode knipperlichten.** Er is geen verbinding via wifi of ethernet. EMS-ESP werkt uitsluitend met 2,4 GHz wifi en WPA2.

**Twee rode knipperlichten en één blauw.** Noch de EMS-bus, noch het netwerk is aangesloten. Dit is normaal gedurende de eerste paar seconden na een herstart. Als dit blijft aanhouden, is het profiel van de kaart mogelijk onjuist.

**Constant geel.** De knop wordt ingedrukt.

**Snel geel knipperen.** De knop is lang genoeg ingedrukt gehouden voor een fabrieksreset. Het LED-lampje knippert 5 seconden, waarna de instellingen worden gewist.

Je kunt de LED ook zelf laten knipperen met het commando `system/led`, bijvoorbeeld `red:blink2`, om een printplaat te vinden of als signaal vanuit een automatiseringssysteem.
