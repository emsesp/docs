---
id: Sensors
title: Analog and Temperature Sensors
description: How to add analog and temperature sensors, counters, digital inputs and outputs, and relays to EMS-ESP
---

# Analog- und Temperatursensoren

EMS-ESP kann Temperatursensoren auslesen und freie GPIO-Pins des ESP32 als Ein- und Ausgänge nutzen, beispielsweise zum Zählen von Impulsen, zum Messen einer Spannung oder zum Schalten eines Relais. Sie finden diese in der WebUI unter **Module > Sensoren**. Jeder kann die Werte einsehen, aber nur Administratoren können Sensoren hinzufügen oder ändern.

## Temperatursensoren

EMS-ESP erkennt Dallas-Temperatursensoren automatisch, bis zu 20 Stück. Die unterstützten Chips sind DS18B20, DS18S20, DS1822 und DS1825. BBQKees-Gateway-Platinen verfügen über einen Anschluss für diese Sensoren. Bei anderen Platinen müssen Sie zunächst den **Temperatur-GPIO** in [settings](Configuring) einstellen.

Klicken Sie auf einen Sensor, um ihm einen Namen zu geben oder seinen Messwert um bis zu 5 °C nach oben oder unten zu korrigieren.

Sollten die Messwerte falsch erscheinen, siehe [Troubleshooting](Troubleshooting#temperature-sensors).

## Analoge Sensoren

:::warning
Das EMS-ESP wird an den Niederspannungsbus Ihrer Heizungsanlage angeschlossen. Eine zu hohe Spannung kann die EMS-ESP-Platine und möglicherweise auch Ihre Heizgeräte beschädigen. Legen Sie niemals mehr als 3,3 V an einen Pin an und versorgen Sie externe Geräte niemals über die EMS-ESP-Platine mit Strom.
:::

So fügen Sie einen analogen Sensor hinzu:

1. Überprüfen Sie, ob die Option **„Analoge Sensoren aktivieren“** im [settings](Configuring) aktiviert ist.
2. Gehen Sie zu **Module > Sensoren** und klicken Sie auf `Add`.
3. Geben Sie einen Namen ein und wählen Sie anschließend den GPIO-Pin und den Typ aus. Der GPIO-Pin kann später nicht mehr geändert werden.
4. Geben Sie die Einstellungen für diesen Typ ein und speichern Sie sie.

### Auswahl eines GPIO

Auf der Seite „Sensoren“ werden die **freien GPIOs** Ihres Boards angezeigt, und Sie können nur aus diesen auswählen. Die Liste hängt vom Board-Profil ab und lässt Pins außer Acht, die bereits belegt sind. Schauen Sie auch in der Dokumentation Ihres Boards nach, da nicht jeder Pin angeschlossen ist.

Auf einem Standard-ESP32:

- Die GPIO-Pins 34 bis 39 sind reine Eingänge; verwenden Sie sie daher nicht als Ausgänge. Die Web-UI gibt hierzu keine Warnung aus. Da sie zudem über keinen internen Pull-up-Widerstand verfügen, benötigt ein Schalter oder ein Impulskontakt einen eigenen Pull-up-Widerstand.
- Verwenden Sie die GPIO-Pins 32 bis 39 für `ADC In` und `NTC Temp`. Die übrigen Analog-Pins teilen sich die Hardware mit dem WLAN-Modul.
- Die GPIO-Pins 0, 2, 5, 12 und 15 beeinflussen den Startvorgang des ESP32. Vermeiden Sie deren Verwendung, wenn möglich.
- GPIO 25 und 26 können eine Spannung ausgeben, siehe `Digital Out` weiter unten.

:::note[BBQKees-Gateway-Boards]
Die BBQKees-Board-Profile verfügen über keine freien GPIOs. Die Boards sind CE-zertifiziert, und das Anschließen von Sensoren an die GPIOs führt zu einer Verletzung der EMV-Konformität. Wenn Sie dies dennoch auf eigenes Risiko tun möchten, aktivieren Sie in den Einstellungen den **Entwicklermodus** und wählen Sie das `Custom`-Board-Profil aus.

Das Gateway E32 V2.2 verfügt über integrierte Sensoren, beispielsweise für die Versorgungsspannung und die Gateway-Temperatur. Diese sind mit `System` gekennzeichnet und können nicht entfernt werden.
:::

### Sensortypen

**Eingaben**

| Typ | Funktion | Einstellungen |
| --------------------- | ----------------------------------------------------------- | --------------------------------------- |
| `Digital In` | Zeigt an, ob ein Kontakt aktiv oder inaktiv ist | Polarität |
| `ADC In` | Misst eine Spannung von bis zu 3,3 V in mV | Einheit, Offset (mV), Faktor |
| `NTC Temp` | Misst die Temperatur mit einem NTC-Widerstand | Offset (°C) |
| `Counter` | Zählt langsame Impulse, beispielsweise von einem Gas- oder Wasserzähler   | Einheit, Startwert, Faktor |
| `Counter 0`, `1`, `2` | Zählt schnelle Impulse | Einheit, Startwert, Faktor |
| `Timer` | Zeit zwischen zwei Impulsen, in Sekunden | Einheit, Faktor |
| `Rate` | Impulse pro Sekunde (bei langsamen Impulsen) | Einheit, Faktor |
| `Freq 0`, `1`, `2`    | Frequenz eines schnellen Signals in Hz | Einheit, Faktor |

**Ergebnisse**

| Typ | Funktion | Einstellungen |
| ----------------- | --------------------------------------------------------------- | ---------------------------------------------- |
| `Digital Out`     | Schaltet einen Pin ein oder aus, beispielsweise für ein Relais | Wert, Polarität, Startwert |
| `Pulse` | Schaltet sich ein und nach einer festgelegten Zeit wieder aus | Polarität, Impuls (Dauer in Sekunden) |
| `PWM 0`, `1`, `2` | Pulsweitenmodulation, beispielsweise zum Dimmen oder zur Drehzahlregelung | Frequenz (1 bis 5000 Hz), Tastverhältnis (0 bis 100 %) |
| `RGB Led` | Legt die Farbe einer adressierbaren RGB-LED fest | RGB-Wert |

Gut zu wissen:

- **Faktor** multipliziert den Wert. Bei einem Zähler ist dies der Betrag, der bei jedem Impuls addiert wird; verwenden Sie daher `0.01` für einen Zähler, der alle 0,01 m³ einen Impuls abgibt. Bei `ADC In` lautet der Wert (gemessene mV – Offset) × Faktor. Beispielsweise zeigt bei einem Spannungsteiler, der durch 10 teilt, ein Faktor von `0.01` die ursprüngliche Spannung in V an.
- **Langsame und schnelle Impulse**. `Counter`, `Timer` und `Rate` reagieren, wenn das Signal von „High“ auf „Low“ wechselt. Sie ignorieren Änderungen, die kürzer als 15 ms sind; verwenden Sie sie daher für Kontakte und Impulse unter 30 Hz. `Counter 0` bis `2` sowie `Freq 0` bis `2` arbeiten im Bereich von 1 Hz bis 100 kHz und filtern das Signal nicht; fügen Sie daher einen RC-Filter hinzu, wenn es verrauscht ist.
- **Nummerierte Typen** können jeweils nur einmal verwendet werden. `Counter 0` und `Freq 0` teilen sich einen Kanal, daher kann nur einer der beiden verwendet werden. Das Gleiche gilt für 1 und 2.
- **Die Zählerstände werden** stündlich sowie bei einem Neustart oder einer Aktualisierung gespeichert. Nach einem Absturz oder einem Stromausfall können die seit der letzten Speicherung erfassten Werte verloren gehen.
- **`Digital Out` an GPIO 25 oder 26** eines Standard-ESP32 ist ein Analogausgang (DAC). Der Wert 0 bis 255 entspricht einer Spannung von 0 bis 3,3 V. Bei einem ESP32-S2 sind dies die GPIO-Pins 17 und 18. Der ESP32-S3 und der ESP32-C3 verfügen nicht über diese Funktion.
- **`NTC Temp`** erwartet einen 100-kΩ-NTC-Widerstand (Beta 4260) zwischen dem Pin und Masse sowie einen 60-kΩ-Widerstand zwischen dem Pin und 3,3 V.
- **`RGB Led`** steht für eine Farbe wie `RRGGBB`, wobei für jede Farbe Werte von 0 bis 99 gelten. Beispielsweise steht `990000` für Rot.

### Einen Wert ändern

Zähler und Ausgänge können über das Dashboard, die Module [API](Commands#steuerung-der-analogen-sensoren) und [MQTT](MQTT) sowie den Scheduler geändert werden. EMS-ESP erstellt hierfür einen Befehl mit dem Namen des Sensors, sodass Sie keinen eigenen Befehl hinzufügen müssen.

Bei einem Zähler wird der Wert durch eine einfache Zahl festgelegt. Eine Zahl, der ein `+` oder `-` vorangestellt ist, wird addiert oder subtrahiert.

## Ansteuerung von Relais

Eine häufige Anwendung ist das Ein- und Ausschalten eines Geräts über ein Relais. Fügen Sie einen analogen Sensor vom Typ `Digital Out` hinzu und nehmen Sie folgende Einstellungen vor:

- **Polarität**: `Active High`, wenn das Relais einschaltet, wenn der Pin auf „High“ steht, `Active Low`, wenn es einschaltet, wenn der Pin auf „Low“ steht.
- **Startwert**: Was die Ausgabe nach einem Neustart tut. `Unchanged` stellt den letzten Zustand wieder her, `Always Off` und `Always On` legen einen festen Zustand fest.

![The settings of a Digital Out sensor](/media/screenshot/web_sensor.png)

Sie können das Relais dann über das Dashboard oder zu festgelegten Zeiten mit dem Scheduler schalten.

Verwenden Sie eine Relaisplatine mit einem Optokoppler und einer Rückschlagdiode und versorgen Sie diese mit einer eigenen Stromversorgung. Schließen Sie deren Eingang an den GPIO an und verbinden Sie das Gerät, das Sie über das Relais schalten möchten, mit der Relaisplatine. Dadurch bleibt das Gerät vom EMS-ESP isoliert, und die Relaisplatine übernimmt die höheren Spannungs- und Stromwerte.
