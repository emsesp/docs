---
id: Sensors
title: Analog and Temperature Sensors
description: How to add analog and temperature sensors, counters, digital inputs and outputs, and relays to EMS-ESP
---

# Analog and Temperature Sensors

External sensors, like temperature and analog sensors can be attached to a range of GPIO pins on the ESP32 chip. If using a BBQKees Gateway board it already has an external plug for Dallas temperature sensors which will be visible in the WebUI without any additional configuration. BBQKees boards are CE certified and adding sensors to gpios will break EMC compliance. For adding analog sensors on own risk, choose a different board profile or use developer mode to configure a custom board.

To add analog sensors click on `Add` and choose between a normal Digital in/out, a Counter (counting on/off pulses), ADC for measuring voltages, Timer, Rate and PWM 0-2. Note, the counter value is persisted and not reset on reboot.

![Web](/media/screenshot/web_sensor.png)

:::warning
Be careful when picking a GPIO so it doesn't clash with the other used GPIOs (you can select CUSTOM board profile to view your current configuration).

    EMS-ESP is connected to the low voltage bus of your heating and any over-voltage can damage the EMS-ESP board and possible your heating devices. Never power external equipment from the EMS-ESP board directly.

    ESP32 development boards vary in their available pin configuration. Typically you can't use 1, 6-11, 12, 14, 15, 20, 24, 28-31 and 40+. See these links [here](https://diyprojects.io/esp32-how-to-use-gpio-digital-io-arduino-code/#.YFpVEq9KhjG) and [here](https://nodemcu.readthedocs.io/en/dev-esp32/modules/gpio/).

:::

The following GPIOs are recommended:

- digital output: `13, 19, 21, 22, 27, 33, 37, 38`
- digital input/counter/timer/rate: `13, 19, 21, 22, 25, 26, 27, 33, 35, 37, 38, 39 (note no pullup on 35 & 39)`
- ADC input: `13, 19, 21, 22, 25, 26, 27, 33, 35, 37, 38, 39`
- DAC output: `25, 26`
- PWM output: `13, 19, 21, 22, 25, 26, 27, 33, 37, 38`

Limits:

- ADC: max. input 3.3V, reads as milliVolts
- DAC 8bit, value range 0..255 for 0V-3.3V output, Configure as `Digital out` on gpio 25 or 26 (ESP32), 17, 18 (ESP32S2), not available for ESP32S3, ESP32C3
- PWM 0-2: max frequency 5000Hz, resolution 13bits. Each channel can only be used for one gpio.
- Pulse is a digital output for a single pulse with setable length. Setting to `on` by command, the sensor goes to `off` after the pulse is completed.
- Counter/timer/rate trigger: `high->low edge with 15 ms debounce. Only for low pulse rates < 30Hz.`
- Counter 0-2, Frequ 0-2: high speed inputs for 1 Hz to 100kHz signals, no debounce, use RC-filter for noisy signals. Interrupt driven, each channel can only be used for one gpio.

Counters are stored on reboot/update and every hour to nvs. I case of crashes, power cuts, the value may be lower after.

## Controlling Relay's

A common use case is to control a relay to switch on/off a device. This can be done by adding a digital output sensor and then creating a command to control it. The command can be added to the dashboard and scheduled to turn on/off at specific times.

Create an Analog Sensor with type 'Digital Out'.

The professional way is to use a separate relay board with opto-isolation and a flyback diode. The relay board is then powered by a separate power supply and the relay is connected to the digital output of the EMS-ESP as described above. The relay board is then connected to the device you want to control. This way the device is completely isolated from the EMS-ESP and the relay board can handle the higher voltage and current.
