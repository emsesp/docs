---
id: Special-Functions
title: Special Functions
description: Learn about EMS-ESP special features including shower timer, energy measurement, and calculated entities
---

# Special Functions

Some entities are calculated by EMS-ESP and not read from the EMS bus.

`boiler/heatingactive` and `boiler/tapwateractive` are calculated from the burner and valve/pump settings. The Shower Timer and Energy Measurement use them. EMS-ESP also publishes them in the MQTT topics `heating_active` and `tapwater_active`.

:::tip[Note]
Both entities can only be used on non-buffered systems.
If you have a system with a spare-tank at home, they will most likely not work as expected.
:::

## Shower Timer

Measures how long the hot water runs with the burner on. This only works in systems that heat the water as it flows. In systems with a hot water tank, the time is always the charging time of the tank.

Turn on **Enable Shower Timer** in **Settings > Application**. When the water has run for longer than the **Wait Time** (180 seconds by default), it counts as a shower. A pause of up to 15 seconds doesn't end the shower. EMS-ESP publishes:

- `shower_active`: whether someone is showering
- `shower_data`: the `duration` in seconds, after the shower

**Enable Shower Alert** adds a warning when the shower takes too long: a burst of cold water, 10 seconds by default, after 7 minutes by default. You can also send one yourself during a shower with the command `boiler/coldshot`. For this, EMS-ESP puts the boiler in its test mode with the burner off, using the entity `boiler/dhw/tapactivated`. This may not work on all boilers, so use it with caution.

## Force Heating Off \{#force-heating-off\}

Some users control the boiler without a thermostat and want to switch the boiler off when a desired temperature is reached. Sending `boiler/selflowtemp 0` to the boiler has to be repeated every minute otherwise the boiler will fall back to the selected temperature on the panel.

The function `boiler/heatingoff` repeats this command every minute, so the heating remains off. To turn it on each time EMS-ESP starts, use **Start boiler with forced heating off** in **Settings > Application**.

## Setting the Flow Temperature without a Thermostat

`boiler/selflowtemp` is sent to the boiler as a normal thermostat setpoint. How the boiler reacts depends on its firmware and on whether its built-in weather compensation (`boiler/curveon`) is enabled. For example, a Buderus GB172i (EMS 1.0, outdoor sensor on the boiler, no thermostat) behaves like this ([#3447](https://github.com/emsesp/EMS-ESP32/discussions/3447)):

| `curveon` | `selflowtemp` | Result |
| --------- | ------------- | ------ |
| off | any value | Ignored. The boiler runs at `heatingtemp` |
| on | above the curve value | Accepted, up to `heatingtemp` |
| on | below the curve value | Ignored. The boiler keeps its curve value |

With the curve on, the boiler uses the higher of its own curve and `selflowtemp`. You can use this to set the curve a few degrees below your target as a floor, and send the real target via `selflowtemp`, for example from Home Assistant. This needs no settings writes to the boiler during normal operation.

:::warning[No timeout]
On this boiler, `selflowtemp` does not time out. The last value stays active until the boiler recalculates its curve, for example when a curve parameter or the outdoor temperature changes. If EMS-ESP or your home automation stops sending, the boiler can keep heating to the last value for a long time. Other boilers fall back to the panel setting after about a minute (see Force Heating Off above), so check how your boiler behaves before relying on either.
:::

## Energy Measurement

For gas and oil burners, Bosch does not measure the energy consumption. EMS-ESP calculates the consumption of each boiler message by burner modulation and nominal boiler power. Some gas boilers have the nominal power stored, some do not.
Also the stored power is not always correct, a boiler of same type could be equipped with different burners or have its burners adjusted by air/nozzle size.
In these cases, the nominal power `boiler/nompower` can be changed and stored in EMS-ESP. Check the setting before using the energy values. If `nompower` is 0, the calculated energy stays 0.

This calculation isn't used for heat pumps.

## Remote Thermostats \{#remote-thermostats\}

Modern thermostats can use the outdoor temperature to calculate the appropriate boiler flow temperature. A single thermostat placed inside the boiler can do this for different heating circuits, however it is slow and inaccurate. If a room thermostat measures that the actual temperature is much lower it should raise the flowtemp to a much higher value until the correct temperature is reached. This is called "outdoorcontrolled" with "room influence" and typically requires a physical remote thermostat present in the room. EMS-ESP can simulate such a remote thermostat. This is done by setting the Master thermostat's Control Device (`thermostat/hc<x>/control`) and sending the measured room temperature and optionally humidity via `thermostat/hc<x>/remotetemp` and `thermostat/hc<x>/remotehum`. This will then send the values on to the master thermostat.

The master thermostat decides which remotes EMS-ESP can simulate:

| Master thermostat | Values for `control` | Humidity |
| --- | --- | --- |
| RC30, RC35 | `RC20` | - |
| RC100, RC200, RC300, RC310 | `RC100`, `RC200`, `RC100H` | `RC100H` |
| BC400 | `RC100`, `RC100H`, `RC120RF`, `RC220` (simulated as an RT800) | `RC100H`, `RC120RF`, `RC220` |
| UI800 | `CR10`, `CR10H`, `CR20RF`, `RT800` | `CR10H`, `CR20RF`, `RT800` |
| Junkers/Bosch FW120 and similar | `FB10`, `FB100` | - |

This works for heating circuits 1 to 4, and not when **Enable read-only mode** is on.

To activate the Remote Thermostat feature follow these steps:

1. Set `thermostat/hc<x>/control` (Control Device in the WebUI) to the remote thermostat you want to simulate.
2. Send the measured room temperature to `thermostat/hc<x>/remotetemp`. If the remote supports it, you can also send the humidity to `thermostat/hc<x>/remotehum`.
3. Keep sending the temperature, so the master thermostat always has the current value.

EMS-ESP will search for the master thermostat and create a new thermostat with entities for room temperature and optionally humidity. These values will automatically be updated and synchronized with the master thermostat.

To stop the function, follow these steps:

- send `thermostat/hc<x>/remotetemp` with a value of `-1`
- set `thermostat/hc<x>/control` back to the value it had before

The remote thermostat will remain in the EMS-ESP device dashboard but will have no entities. From 3.10.0 `remotetemp` shows `-1` when the remote is off.

### When no new temperature arrives

By default EMS-ESP keeps using the last temperature, even if your sensor or home automation stopped sending hours ago. To prevent this, turn on **Disable remote on missing room temperature** in **Settings > Application**. EMS-ESP then stops the remote if no new `remotetemp` arrives within the **Remote Timeout**. From 3.10.0 the timeout is in minutes, 5 by default.

From 3.10.0, after EMS-ESP restarts, the remote continues with its last values. If no new `remotetemp` arrives within 5 minutes, it stops, whether the setting above is on or off. The last values are lost after a power cut or a factory reset.

When the remote stops this way, `remotetemp` changes to `-1`. You can use that in the [Scheduler](Scheduler), for example with the condition `thermostat/hc1/remotetemp < 0`.

:::tip[Notes]

- If `control` is set to a remote thermostat and the first temperature value for `remotetemp` is not sent within a minute, the master thermostat will likely show an error message.
- The remote thermostat function is only working if there is a master thermostat allowing remotes, and no other remotes active for this heating circuit.
- All EMS devices have unique device-ids so if there is a remote thermostat present that device-id can not be used for emulation.
- You also can't connect two physical remotes for one heating circuit.
- For emulating remote thermostat there is a log of a real thermostat needed to copy the right commands. If it does not work, try another remote option. If none works, sorry, you can't use the function.
  :::

:::warning[Disclaimer]
With the remote setting of the humidity you are able to set a heat pump to start cooling even when it is below the actual dew point, which can cause condensation on pipes and the floor, and subsequently damage the system. Use at your own risk!
:::

### Scheduling temperature settings

The [Scheduler](Scheduler) can send the values to the remote thermostat for you. For example, to use a temperature sensor that is connected to EMS-ESP, first add a Command under **Modules > Commands**:

| Field | Value | Notes |
| --- | --- | --- |
| Name | `room_temp` | You choose this Command in the schedule |
| Command | `thermostat/hc1/remotetemp` | For heating circuit 1 |
| Value | `temperaturesensor/<id or name>` | The sensor that measures the room temperature |

Then add a schedule under **Modules > Scheduler**:

| Field | Value | Notes |
| --- | --- | --- |
| Type | **Timer** | |
| Timer | `00:01` | Sends the value every minute |
| Command | `room_temp` | The Command you just made |
| Name | `room_temp` | With this name you can turn the schedule on and off, and its state is published in MQTT |
| Active | on | |

For the humidity, add a second Command for `thermostat/hc1/remotehum`, and a schedule that runs it.

:::warning[Don't use 00:00]
A timer of `00:00` runs only once, about a minute after EMS-ESP starts. The remote thermostat then keeps that one temperature and doesn't follow the room.
:::

## Using the Message API for advanced logic functions

You can use the system API endpoint `message` to send a message to the log and MQTT, however the message can also contain complex logic similar to that seen in the Scheduler. For example sending

```sh
curl -X POST \
    -H "Authorization: Bearer ${emsesp_token}" \
    -H "Content-Type: application/json" \
    -d '{"value":"system/settings/locale"}' \
    ${emsesp_url}/api/system/message
```

And examples replacing the value with:

- `(custom/test_seltemp - boiler/flowtempoffset) * 2.8 + 5`
- `"boiler/storagetemp2 == null ? 'no' : 'yes'"`
