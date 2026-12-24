---
id: Sensors
title: Analoge en temperatuursensoren
description: How to add analog and temperature sensors, counters, digital inputs and outputs, and relays to EMS-ESP
---

# Analoge en temperatuursensoren

Externe sensoren, zoals temperatuursensoren en analoge sensoren, kunnen worden aangesloten op verschillende GPIO-pinnen van de ESP32-chip. Als je een BBQKees Gateway-kaart gebruikt, beschikt deze al over een externe aansluiting voor Dallas-temperatuursensoren, die zonder verdere configuratie zichtbaar zijn in de WebUI. BBQKees-kaarten zijn CE-gecertificeerd en het aansluiten van sensoren op de GPIO's leidt tot het verlies van de EMC-conformiteit. Als u op eigen risico analoge sensoren wilt aansluiten, kies dan een ander kaartprofiel of gebruik de ontwikkelaarsmodus om een aangepaste kaart te configureren.

Om analoge sensoren toe te voegen, klik je op `Add` en kies je tussen een normale digitale sensor in/out, een teller (die on/off pulsen telt), een ADC voor het meten van spanningen, een timer, een snelheidssensor en PWM 0-2. Let op: de tellerstand wordt opgeslagen en wordt bij het opnieuw opstarten niet gereset.

![Web](/media/screenshot/web_sensor.png)

:::warning
Let goed op bij het kiezen van een GPIO, zodat deze niet in conflict komt met de andere gebruikte GPIO's (je kunt het bordprofiel ‘CUSTOM’ selecteren om je huidige configuratie te bekijken).

    De EMS-ESP is aangesloten op de laagspanningsbus van uw verwarmingsinstallatie en eventuele overspanning kan de EMS-ESP-kaart en mogelijk ook uw verwarmingsapparaten beschadigen. Sluit externe apparatuur nooit rechtstreeks aan op de EMS-ESP-kaart.

    ESP32-ontwikkelingsboards verschillen qua beschikbare pinconfiguratie. Meestal kun je de pinnen 1, 6-11, 12, 14, 15, 20, 24, 28-31 en 40+ niet gebruiken. Zie deze links [here](https://diyprojects.io/esp32-how-to-use-gpio-digital-io-arduino-code/#.YFpVEq9KhjG) en [here](https://nodemcu.readthedocs.io/en/dev-esp32/modules/gpio/).

:::

De volgende GPIO's worden aanbevolen:

- digitale uitvoer: `13, 19, 21, 22, 27, 33, 37, 38`
- digitaal input/counter/timer/rate: `13, 19, 21, 22, 25, 26, 27, 33, 35, 37, 38, 39 (note no pullup on 35 & 39)`
- ADC-ingang: `13, 19, 21, 22, 25, 26, 27, 33, 35, 37, 38, 39`
- DAC-uitgang: `25, 26`
- PWM-uitgang: `13, 19, 21, 22, 25, 26, 27, 33, 37, 38`

Beperkingen:

- ADC: maximale ingangsspanning 3,3 V, wordt weergegeven in millivolt
- DAC 8-bits, waardebereik 0..255 voor een uitgang van 0 V tot 3,3 V, te configureren als `Digital out` op GPIO 25 of 26 (ESP32), 17, 18 (ESP32S2), niet beschikbaar voor ESP32S3, ESP32C3
- PWM 0-2: maximale frequentie 5000 Hz, resolutie 13 bits. Elk kanaal kan slechts voor één GPIO worden gebruikt.
- Pulse is een digitale uitgang voor een enkele puls met een instelbare duur. Wanneer via een commando de waarde `on` wordt ingesteld, gaat de sensor naar `off` zodra de puls is voltooid.
- Counter/timer/rate trigger: `high->low edge with 15 ms debounce. Only for low pulse rates < 30Hz.`
- Teller 0-2, Frequentie 0-2: hogesnelheidsingangen voor signalen van 1 Hz tot 100 kHz, geen ontdamping; gebruik een RC-filter bij ruisgevoelige signalen. Interruptgestuurd; elk kanaal kan slechts voor één GPIO worden gebruikt.

De tellerstanden worden opgeslagen in reboot/update en elk uur doorgestuurd naar nvs. Bij systeemstoringen of stroomuitval kan de waarde daarna lager zijn.

## Relais aansturen

Een veelvoorkomend gebruiksscenario is het aansturen van een relais om on/off een apparaat in of uit te schakelen. Dit kan worden gedaan door een digitale uitgangssensor toe te voegen en vervolgens een commando te maken om deze aan te sturen. Het commando kan aan het dashboard worden toegevoegd en zo worden ingepland dat het on/off op bepaalde tijdstippen wordt uitgevoerd.

Maak een analoge sensor aan met het type 'Digitale uitgang'.

De professionele manier is om een aparte relaiskaart met opto-isolatie en een flyback-diode te gebruiken. De relaiskaart wordt dan gevoed door een aparte voeding en het relais wordt aangesloten op de digitale uitgang van de EMS-ESP, zoals hierboven beschreven. De relaiskaart wordt vervolgens aangesloten op het apparaat dat je wilt aansturen. Op deze manier is het apparaat volledig geïsoleerd van de EMS-ESP en kan de relaiskaart de hogere spanning en stroom aan.
