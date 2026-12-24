---
id: Sensors
title: Analog and Temperature Sensors
description: How to add analog and temperature sensors, counters, digital inputs and outputs, and relays to EMS-ESP
---

# Analog and Temperature Sensors

EMS-ESP can read temperature sensors and use free GPIO pins of the ESP32 as inputs and outputs, for example to count pulses, measure a voltage or switch a relay. You find them in the WebUI under **Modules > Sensors**. Everyone can see the values, but only admins can add or change sensors.

## Temperature Sensors

EMS-ESP finds Dallas temperature sensors automatically, up to 20 of them. The supported chips are DS18B20, DS18S20, DS1822 and DS1825. BBQKees Gateway boards have a connector for them. On other boards, set the **Temperature GPIO** in the [settings](Configuring) first.

Click a sensor to give it a name or to correct its reading with an offset of up to 5 °C up or down.

If the readings look wrong, see [Troubleshooting](Troubleshooting#temperature-sensors).

## Analog Sensors

:::warning
EMS-ESP is connected to the low voltage bus of your heating. A voltage that is too high can damage the EMS-ESP board and possibly your heating devices. Never put more than 3.3V on a pin, and never power external equipment from the EMS-ESP board.
:::

To add an analog sensor:

1. Check that **Enable Analog Sensors** is on in the [settings](Configuring).
2. Go to **Modules > Sensors** and click `Add`.
3. Enter a name, then choose the GPIO and the type. The GPIO can't be changed later.
4. Fill in the settings for that type and save.

### Choosing a GPIO

The Sensors page shows the **Free GPIOs** of your board, and you can only choose from those. The list depends on the board profile and leaves out pins that are already in use. Also check the documentation of your board, because not every pin is connected.

On a standard ESP32:

- GPIO 34 to 39 are input only, so don't use them for an output. The WebUI doesn't warn you about this. They also have no internal pull-up, so a switch or pulse contact needs its own pull-up resistor.
- Use GPIO 32 to 39 for `ADC In` and `NTC Temp`. The other analog pins share their hardware with the Wi-Fi.
- GPIO 0, 2, 5, 12 and 15 affect how the ESP32 starts. Avoid them if you can.
- GPIO 25 and 26 can output a voltage, see `Digital Out` below.

:::note[BBQKees Gateway boards]
The BBQKees board profiles have no free GPIOs. The boards are CE certified, and connecting sensors to the GPIOs breaks the EMC compliance. If you still want to do this, at your own risk, turn on **Developer Mode** in the settings and choose the `Custom` board profile.

The Gateway E32 V2.2 has built-in sensors, such as the supply voltage and the gateway temperature. They are marked as `System` and can't be removed.
:::

### Sensor types

**Inputs**

| Type                  | What it does                                                | Settings                                |
| --------------------- | ----------------------------------------------------------- | --------------------------------------- |
| `Digital In`          | Shows if a contact is on or off                             | Polarity                                |
| `ADC In`              | Measures a voltage up to 3.3V, in mV                        | Unit, Offset (mV), Factor               |
| `NTC Temp`            | Measures the temperature with an NTC resistor               | Offset (°C)                             |
| `Counter`             | Counts slow pulses, for example from a gas or water meter   | Unit, Start Value, Factor               |
| `Counter 0`, `1`, `2` | Counts fast pulses                                          | Unit, Start Value, Factor               |
| `Timer`               | Time between two pulses, in seconds                         | Unit, Factor                            |
| `Rate`                | Pulses per second, for slow pulses                          | Unit, Factor                            |
| `Freq 0`, `1`, `2`    | Frequency of a fast signal, in Hz                           | Unit, Factor                            |

**Outputs**

| Type              | What it does                                                    | Settings                                       |
| ----------------- | --------------------------------------------------------------- | ---------------------------------------------- |
| `Digital Out`     | Switches a pin on or off, for example for a relay               | Value, Polarity, Start Value                   |
| `Pulse`           | Switches on, and off again after a set time                     | Polarity, Pulse (length in seconds)            |
| `PWM 0`, `1`, `2` | Pulse width modulation, for example to dim or control the speed | Frequency (1 to 5000 Hz), Duty Cycle (0 to 100%) |
| `RGB Led`         | Sets the colour of an addressable RGB LED                       | RGB Value                                      |

Good to know:

- **Factor** multiplies the value. For a counter it is the amount added for each pulse, so use `0.01` for a meter that gives a pulse every 0.01 m³. For `ADC In` the value is (measured mV - Offset) × Factor. For example, with a voltage divider that divides by 10, a factor of `0.01` shows the original voltage in V.
- **Slow and fast pulses**. `Counter`, `Timer` and `Rate` react when the signal goes from high to low. They ignore changes shorter than 15 ms, so use them for contacts and pulses below 30 Hz. `Counter 0` to `2` and `Freq 0` to `2` work from 1 Hz to 100 kHz and don't filter the signal, so add an RC filter if it is noisy.
- **Numbered types** can each be used once. `Counter 0` and `Freq 0` share a channel, so you can use only one of the two. The same goes for 1 and 2.
- **Counters are saved** every hour and at a restart or update. After a crash or power cut you can lose the counts since the last save.
- **`Digital Out` on GPIO 25 or 26** of a standard ESP32 is an analog output (DAC). The value 0 to 255 gives 0 to 3.3V. On an ESP32-S2 these are GPIO 17 and 18. The ESP32-S3 and ESP32-C3 don't have this.
- **`NTC Temp`** expects a 100 kΩ NTC (Beta 4260) between the pin and ground, and a 60 kΩ resistor between the pin and 3.3V.
- **`RGB Led`** takes a colour as `RRGGBB`, with 0 to 99 for each colour. For example, `990000` is red.

### Changing a value

Counters and outputs can be changed from the Dashboard, the [API](Commands#controlling-the-analog-sensors), [MQTT](MQTT) and the Scheduler. EMS-ESP creates a command with the name of the sensor for this, so you don't have to add one yourself.

For a counter, a plain number sets the value. A number with a `+` or `-` in front is added or subtracted.

## Controlling Relays

A common use is to switch a device on and off with a relay. Add an analog sensor with the type `Digital Out` and set:

- **Polarity**: `Active High` if the relay switches on when the pin is high, `Active Low` if it switches on when the pin is low.
- **Start Value**: what the output does after a restart. `Unchanged` restores the last state, `Always Off` and `Always On` set a fixed state.

![The settings of a Digital Out sensor](/media/screenshot/web_sensor.png)

You can then switch the relay from the Dashboard, or at set times with the Scheduler.

Use a relay board with an opto-isolator and a flyback diode, and give it its own power supply. Connect its input to the GPIO, and the device you want to switch to the relay. This keeps the device isolated from EMS-ESP, and the relay board handles the higher voltage and current.
