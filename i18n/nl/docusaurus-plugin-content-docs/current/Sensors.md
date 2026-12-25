---
id: Sensors
title: Analog and Temperature Sensors
description: How to add analog and temperature sensors, counters, digital inputs and outputs, and relays to EMS-ESP
---

# Analoge sensoren en temperatuursensoren

EMS-ESP kan temperatuursensoren uitlezen en vrije GPIO-pinnen van de ESP32 gebruiken als in- en uitgangen, bijvoorbeeld om pulsen te tellen, een spanning te meten of een relais te schakelen. Je vindt ze in de WebUI onder **Modules > Sensoren**. Iedereen kan de waarden zien, maar alleen beheerders kunnen sensoren toevoegen of wijzigen.

## Temperatuursensoren

EMS-ESP detecteert automatisch Dallas-temperatuursensoren, tot wel 20 stuks. De ondersteunde chips zijn DS18B20, DS18S20, DS1822 en DS1825. BBQKees Gateway-kaarten beschikken over een aansluiting hiervoor. Op andere kaarten moet je eerst de **Temperatuur-GPIO** in de [settings](Configuring) instellen.

Klik op een sensor om deze een naam te geven of om de meetwaarde met een correctie van maximaal 5 °C naar boven of naar beneden aan te passen.

Als de meetwaarden niet kloppen, raadpleeg dan [Troubleshooting](Troubleshooting#temperature-sensors).

## Analoge sensoren

:::warning
De EMS-ESP wordt aangesloten op de laagspanningsbus van uw verwarmingsinstallatie. Een te hoge spanning kan de EMS-ESP-printplaat en mogelijk ook uw verwarmingsapparaten beschadigen. Zorg ervoor dat er nooit meer dan 3,3 V op een pin staat en sluit nooit externe apparatuur aan op de EMS-ESP-printplaat.
:::

Een analoge sensor toevoegen:

1. Controleer of **Analoge sensoren inschakelen** is ingeschakeld in de [settings](Configuring).
2. Ga naar **Modules > Sensoren** en klik op `Add`.
3. Voer een naam in en kies vervolgens de GPIO en het type. De GPIO kan later niet meer worden gewijzigd.
4. Vul de instellingen voor dat type in en sla ze op.

### Een GPIO kiezen

Op de pagina ‘Sensoren’ worden de **vrije GPIO’s** van je bord weergegeven, en je kunt alleen uit die pins kiezen. De lijst is afhankelijk van het bordprofiel en laat pins die al in gebruik zijn buiten beschouwing. Raadpleeg ook de documentatie van je bord, want niet elke pin is aangesloten.

Op een standaard ESP32:

- GPIO 34 tot en met 39 zijn uitsluitend voor ingangssignalen bedoeld; gebruik ze dus niet als uitgang. De WebUI geeft hierover geen waarschuwing. Ze hebben ook geen interne pull-up, dus een schakelaar of pulscontact heeft een eigen pull-upweerstand nodig.
- Gebruik GPIO 32 tot en met 39 voor `ADC In` en `NTC Temp`. De overige analoge pinnen delen hun hardware met de wifi.
- GPIO 0, 2, 5, 12 en 15 beïnvloeden de manier waarop de ESP32 opstart. Vermijd deze indien mogelijk.
- GPIO 25 en 26 kunnen een spanning afgeven, zie `Digital Out` hieronder.

:::note[BBQKees Gateway-kaarten]
De BBQKees-bordprofielen hebben geen vrije GPIO's. De borden zijn CE-gecertificeerd en het aansluiten van sensoren op de GPIO's leidt tot een inbreuk op de EMC-conformiteit. Als u dit toch wilt doen, op eigen risico, schakel dan de **Developer Mode** in de instellingen in en kies het `Custom`-bordprofiel.

De Gateway E32 V2.2 beschikt over ingebouwde sensoren, zoals die voor de voedingsspanning en de temperatuur van de gateway. Deze zijn gemarkeerd als `System` en kunnen niet worden verwijderd.
:::

### Soorten sensoren

**Invoer**

| Type | Wat het doet | Instellingen |
| --------------------- | ----------------------------------------------------------- | --------------------------------------- |
| `Digital In` | Geeft aan of een contactpersoon aan of uit staat | Polariteit |
| `ADC In` | Meet een spanning tot 3,3 V, in mV | Eenheid, offset (mV), factor |
| `NTC Temp` | Meet de temperatuur met een NTC-weerstand | Offset (°C) |
| `Counter` | Telt langzame pulsen, bijvoorbeeld van een gas- of watermeter   | Eenheid, Startwaarde, Factor |
| `Counter 0`, `1`, `2` | Telt snelle pulsen | Eenheid, beginwaarde, factor |
| `Timer` | Tijd tussen twee pulsen, in seconden | Eenheid, factor |
| `Rate` | Pulsen per seconde, voor langzame pulsen | Eenheid, factor |
| `Freq 0`, `1`, `2`    | Frequentie van een snel signaal, in Hz | Eenheid, factor |

**Uitkomsten**

| Type | Wat het doet | Instellingen |
| ----------------- | --------------------------------------------------------------- | ---------------------------------------------- |
| `Digital Out`     | Schakelt een pin in of uit, bijvoorbeeld voor een relais | Waarde, Polariteit, Startwaarde |
| `Pulse` | Schakelt in en na een ingestelde tijd weer uit | Polariteit, puls (duur in seconden) |
| `PWM 0`, `1`, `2` | Pulsbreedtemodulatie, bijvoorbeeld om de helderheid te regelen of de snelheid aan te passen | Frequentie (1 tot 5000 Hz), werkcyclus (0 tot 100%) |
| `RGB Led` | Stelt de kleur van een adresseerbare RGB-LED in | RGB-waarde |

Goed om te weten:

- **Factor** vermenigvuldigt de waarde. Bij een teller is dit de hoeveelheid die bij elke puls wordt opgeteld; gebruik dus `0.01` voor een meter die elke 0,01 m³ een puls afgeeft. Voor `ADC In` is de waarde (gemeten mV - offset) × factor. Bijvoorbeeld: bij een spanningsdeler die door 10 deelt, geeft een factor van `0.01` de oorspronkelijke spanning in V weer.
- **Langzame en snelle pulsen**. `Counter`, `Timer` en `Rate` reageren wanneer het signaal van hoog naar laag gaat. Ze negeren veranderingen die korter zijn dan 15 ms, dus gebruik ze voor contacten en pulsen onder de 30 Hz. `Counter 0` tot `2` en `Freq 0` tot `2` werken van 1 Hz tot 100 kHz en filteren het signaal niet; voeg daarom een RC-filter toe als het signaal ruis vertoont.
- **Genummerde typen** kunnen elk slechts één keer worden gebruikt. `Counter 0` en `Freq 0` delen hetzelfde kanaal, dus je kunt slechts één van de twee gebruiken. Hetzelfde geldt voor 1 en 2.
- **De tellerstanden worden opgeslagen** elk uur en bij het opnieuw opstarten of bij een update. Na een crash of stroomstoring kunnen de tellerstanden sinds de laatste opslag verloren gaan.
- **`Digital Out` op GPIO 25 of 26** van een standaard ESP32 is een analoge uitgang (DAC). De waarde 0 tot 255 levert 0 tot 3,3 V op. Op een ESP32-S2 zijn dit GPIO 17 en 18. De ESP32-S3 en ESP32-C3 beschikken hier niet over.
- **`NTC Temp`** vereist een NTC-weerstand van 100 kΩ (Beta 4260) tussen de pin en massa, en een weerstand van 60 kΩ tussen de pin en 3,3 V.
- **`RGB Led`** staat voor een kleur zoals `RRGGBB`, waarbij elke kleur een waarde heeft tussen 0 en 99. Zo staat `990000` bijvoorbeeld voor rood.

### Een waarde wijzigen

Tellers en uitgangen kunnen worden gewijzigd via het Dashboard, de [API](Commands#de-analoge-sensoren-aansturen), [MQTT](MQTT) en de Scheduler. EMS-ESP maakt hiervoor een commando aan met de naam van de sensor, zodat u dit niet zelf hoeft toe te voegen.

Bij een teller bepaalt een gewoon getal de waarde. Een getal met een `+` of `-` ervoor wordt opgeteld of afgetrokken.

## Relais aansturen

Een veelvoorkomende toepassing is het in- en uitschakelen van een apparaat met behulp van een relais. Voeg een analoge sensor van het type `Digital Out` toe en stel het volgende in:

- **Polariteit**: `Active High` als het relais inschakelt wanneer de pin hoog is, `Active Low` als het inschakelt wanneer de pin laag is.
- **Startwaarde**: wat de uitvoer doet na een herstart. `Unchanged` herstelt de laatste toestand, `Always Off` en `Always On` stellen een vaste toestand in.

![The settings of a Digital Out sensor](/media/screenshot/web_sensor.png)

Je kunt het relais vervolgens via het Dashboard inschakelen, of op vaste tijdstippen met de Scheduler.

Gebruik een relaiskaart met een opto-isolator en een flyback-diode, en zorg voor een eigen voeding. Sluit de ingang aan op de GPIO en op het apparaat dat je via het relais wilt schakelen. Zo blijft het apparaat geïsoleerd van de EMS-ESP, en kan de relaiskaart de hogere spanning en stroom aan.
