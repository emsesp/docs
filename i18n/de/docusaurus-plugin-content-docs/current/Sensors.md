---
id: Sensors
title: Analog- und Temperatursensoren
description: How to add analog and temperature sensors, counters, digital inputs and outputs, and relays to EMS-ESP
---

# Analog- und Temperatursensoren

Externe Sensoren, wie Temperatur- und Analogsensoren, können an verschiedene GPIO-Pins des ESP32-Chips angeschlossen werden. Bei Verwendung eines BBQKees-Gateway-Boards steht bereits ein externer Anschluss für Dallas-Temperatursensoren zur Verfügung, deren Werte ohne zusätzliche Konfiguration in der WebUI angezeigt werden. BBQKees-Boards sind CE-zertifiziert; das Anschließen von Sensoren an die GPIOs führt zu einer Verletzung der EMV-Konformität. Wenn Sie analoge Sensoren auf eigenes Risiko anschließen möchten, wählen Sie ein anderes Board-Profil oder nutzen Sie den Entwicklermodus, um ein benutzerdefiniertes Board zu konfigurieren.

Um analoge Sensoren hinzuzufügen, klicken Sie auf `Add` und wählen Sie zwischen einem normalen digitalen Sensor in/out, einem Zähler (der on/off Impulse zählt), einem ADC zur Spannungsmessung, einem Timer, einem Rate-Sensor und PWM 0-2. Beachten Sie, dass der Zählerstand gespeichert wird und beim Neustart nicht zurückgesetzt wird.

![Web](/media/screenshot/web_sensor.png)

:::warning
Achten Sie bei der Auswahl eines GPIO-Pins darauf, dass es nicht zu Konflikten mit anderen bereits verwendeten GPIO-Pins kommt (Sie können das Board-Profil „CUSTOM“ auswählen, um Ihre aktuelle Konfiguration anzuzeigen).

    Das EMS-ESP ist an den Niederspannungsbus Ihrer Heizung angeschlossen. Jede Überspannung kann die EMS-ESP-Platine und möglicherweise auch Ihre Heizgeräte beschädigen. Schließen Sie externe Geräte niemals direkt an die EMS-ESP-Platine an.

    ESP32-Entwicklungsboards unterscheiden sich hinsichtlich ihrer verfügbaren Pin-Konfiguration. In der Regel können die Pins 1, 6–11, 12, 14, 15, 20, 24, 28–31 und 40+ nicht verwendet werden. Siehe dazu diese Links [here](https://diyprojects.io/esp32-how-to-use-gpio-digital-io-arduino-code/#.YFpVEq9KhjG) und [here](https://nodemcu.readthedocs.io/en/dev-esp32/modules/gpio/).

:::

Die folgenden GPIOs werden empfohlen:

- digitale Ausgabe: `13, 19, 21, 22, 27, 33, 37, 38`
- digital input/counter/timer/rate: `13, 19, 21, 22, 25, 26, 27, 33, 35, 37, 38, 39 (note no pullup on 35 & 39)`
- ADC-Eingang: `13, 19, 21, 22, 25, 26, 27, 33, 35, 37, 38, 39`
- DAC-Ausgang: `25, 26`
- PWM-Ausgang: `13, 19, 21, 22, 25, 26, 27, 33, 37, 38`

Grenzwerte:

- ADC: max. Eingangsspannung 3,3 V, wird in Millivolt angezeigt
- 8-Bit-DAC, Wertebereich 0..255 bei 0 V–3,3 V Ausgang, Konfiguration als `Digital out` an GPIO 25 oder 26 (ESP32), 17, 18 (ESP32S2), nicht verfügbar für ESP32S3, ESP32C3
- PWM 0–2: maximale Frequenz 5000 Hz, Auflösung 13 Bit. Jeder Kanal kann nur für einen GPIO verwendet werden.
- „Pulse“ ist ein digitaler Ausgang für einen einzelnen Impuls mit einstellbarer Dauer. Bei Einstellung auf `on` per Befehl wechselt der Sensor nach Beendigung des Impulses in den Zustand `off`.
- Counter/timer/rate-Trigger: `high->low edge with 15 ms debounce. Only for low pulse rates < 30Hz.`
- Zähler 0–2, Frequenz 0–2: Hochgeschwindigkeits-Eingänge für Signale von 1 Hz bis 100 kHz, keine Entprellung; bei verrauschten Signalen RC-Filter verwenden. Interruptgesteuert; jeder Kanal kann nur für einen GPIO verwendet werden.

Die Zählerstände werden in reboot/update gespeichert und stündlich an nvs übertragen. Bei Systemabstürzen oder Stromausfällen kann der Wert danach niedriger sein.

## Steuerung von Relais

Ein häufiger Anwendungsfall ist die Steuerung eines Relais zum Ein- und Ausschalten on/off eines Geräts. Dies kann erreicht werden, indem ein digitaler Ausgangssensor hinzugefügt und anschließend ein Befehl zu dessen Steuerung erstellt wird. Der Befehl kann zum Dashboard hinzugefügt und so geplant werden, dass er on/off zu bestimmten Zeiten ausführt.

Erstellen Sie einen analogen Sensor vom Typ „Digitalausgang“.

Die professionelle Vorgehensweise besteht darin, eine separate Relaisplatine mit Optokopplung und einer Flyback-Diode zu verwenden. Die Relaisplatine wird dann über ein separates Netzteil mit Strom versorgt, und das Relais wird, wie oben beschrieben, an den digitalen Ausgang des EMS-ESP angeschlossen. Die Relaisplatine wird anschließend an das Gerät angeschlossen, das Sie steuern möchten. Auf diese Weise ist das Gerät vollständig vom EMS-ESP isoliert, und die Relaisplatine kann die höheren Spannungen und Ströme bewältigen.
