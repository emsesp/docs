---
id: Home-Assistant
title: Home Assistant
description: Home Assistant discovers EMS-ESP devices over MQTT. How to turn that on, and examples for alerts, showers, and writing a value back.
---

# Home Assistant

![Home Assistant](/media/logo/home-assistant.png)

EMS-ESP can create its devices and entities in Home Assistant by itself. The boiler, the thermostat and the sensors arrive as entities you can put on a dashboard and use in automations.

## Turning on discovery

1. Set up MQTT in Home Assistant and in EMS-ESP, with the same broker. See [MQTT](MQTT).
2. In EMS-ESP, turn on **Enable MQTT Discovery** in **Settings > MQTT**.
3. In Home Assistant, open **Settings > Devices & services > MQTT**.

There is one Home Assistant device for EMS-ESP itself, called `ems-esp`, and one for each EMS device, for example `ems-esp Boiler` and `ems-esp Thermostat`. An entity appears once EMS-ESP has received a value for it.

![An EMS-ESP device in Home Assistant](/media/screenshot/ha_device.png)

Each of those devices can go on its own dashboard view.

![A Home Assistant dashboard fed by EMS-ESP](/media/screenshot/ha_lovelace.png)

## What you get

- Values you can only read are `sensor` or `binary_sensor` entities. Values you can change are `number`, `switch`, `select` or `text` entities, so you don't need the API or your own MQTT messages to change them.
- Heating circuits with a mode also get a `climate` entity, for example `climate.thermostat_hc1`.
- [Custom Entities](Custom-Entities), [sensors](Sensors) and the shower timer appear too. Each [schedule](Scheduler) is a switch.
- From 3.10.0, [Alerts](Alerts) are binary sensors, triggered or idle.
- From 3.10.0, each EMS device has a status entity. When a device stops sending, its entities become unavailable.
- From 3.10.0, `update.firmware` shows when there is new EMS-ESP firmware. You install it from the EMS-ESP WebUI.

[Spot Price](Spot-Price) publishes `price_data`, but has no discovery yet. Add those MQTT sensors yourself if you want them.

### Entity names

The examples on this page use the default names, such as `number.boiler_dhw_seltemp`: the device, the circuit and the short name from the [Entities](All-Entities) page. Yours can be different:

- **Entity ID Format** in the MQTT settings changes the names. With `Multiple Instances, Short Name` they start with the MQTT base, for example `number.ems_esp_boiler_dhw_seltemp`. Changing this renames every entity.
- Entities that were already in Home Assistant keep the name they had.

Look up the names in Home Assistant under **Settings > Devices & services > Entities**.

:::note[System commands over MQTT]
From 3.10.0, automations that publish to `ems-esp/system/...`, for example to restart EMS-ESP, are refused by default. To allow them, set **Commands Received Over MQTT** to `Everything, Also System Commands`. Changing values and running your own Commands and [Profiles](Profiles) works without this. EMS-ESP also ignores commands sent with the retain flag.
:::

## Changing values from a dashboard

_(by oliof)_

Since Home Assistant 2024.12, dashboards default to Sections views and auto generates Tiles for most entities.
While Tiles appear to be just simple display helpers, their functionality can be extensively modified by adding Features. These steps make a control for the hot water temperature, without changes to `configuration.yaml`:

1. In a Section View, add a tile for a settable value, for example for the selected hot water temperature. Entity selection supports auto-complete:

![image](https://github.com/user-attachments/assets/90ad3a45-e84e-497d-a975-f4313ad356c0)

2. Hit the checkmark and 'Continue'. This will yield a preview of the autoselected Tile:

![image](https://github.com/user-attachments/assets/58da9622-9a5b-4df0-aeec-daabb0ba8f80)

3. Hit add to dashboard. This will add the Tile to the dashboard in its default setting, which just displays the value of the entity:

![image](https://github.com/user-attachments/assets/1be160cb-4527-4db4-bd12-04599eed84af)

4. Edit the Tile to adjust size and add a Feature to get the numeric input functionality.

![image](https://github.com/user-attachments/assets/be44cc79-bdf1-4bff-b054-118d1b3c7382)

![image](https://github.com/user-attachments/assets/efb00a7b-4b92-4eaf-8aa4-6dcbc1b38a66)

Optionally, if you prefer a slider over the buttons, hit `SHOW CODE EDITOR` and remove `style: buttons` from the feature definition:

![image](https://github.com/user-attachments/assets/a47dfd30-d5b9-4387-b7a6-67e115ecf170)

Do note that the Tile component that comes with HA does not allow you to set minimum and maximum values. If you need your own limits, check out [Service Call Tiles on HACS](https://github.com/Nerwyn/service-call-tile-feature).

5. Hit Save and enjoy your UI-generated EMS-ESP control tile:

![image](https://github.com/user-attachments/assets/f5a3ca3e-afa9-4f33-b004-254349b3806a)

## Automations

### Alert when EMS-ESP starts

```yaml
alias: EMS-ESP started
triggers:
  - trigger: mqtt
    topic: ems-esp/heartbeat
conditions:
  - condition: template
    value_template: '{{ trigger.payload_json.uptime_sec | int(9999) < 60 }}'
actions:
  - action: notify.notify
    data:
      title: EMS-ESP
      message: EMS-ESP has started
  # there can be more than one heartbeat in the first minute
  - delay: '00:01:00'
mode: single
max_exceeded: silent
```

### Alert when EMS-ESP goes offline

```yaml
alias: EMS-ESP offline
triggers:
  - trigger: state
    entity_id: binary_sensor.system_status
    to: 'off'
    for: '00:02:00'
actions:
  - action: notify.notify
    data:
      title: EMS-ESP
      message: EMS-ESP is offline
mode: single
```

To get a message when it's back, use `to: 'on'` and `from: 'off'`.

### Alert when the set temperature changes

```yaml
alias: Thermostat alert
triggers:
  - trigger: state
    entity_id: number.thermostat_hc1_seltemp
conditions:
  - condition: template
    value_template: "{{ trigger.to_state.state not in ['unavailable', 'unknown'] }}"
actions:
  - action: notify.notify
    data:
      title: Thermostat alert
      message: "Temperature set to {{ states('number.thermostat_hc1_seltemp') }} degrees"
mode: single
```

### Heat the hot water once

Turn on the switch that discovery made. For example, as a script in `scripts.yaml`:

```yaml
one_time_water:
  alias: Heat the hot water once
  sequence:
    - action: switch.turn_on
      target:
        entity_id: switch.boiler_dhw_onetime
```

Without discovery, publish `on` to the topic `ems-esp/boiler/dhw/onetime`.

The boiler only heats if the water is cold enough. See [Controlling the boiler heating](tips-and-tricks#controlling-the-boiler-heating) for an alternative.

## Shower

This shows the state of the shower and the last shower. Turn on **Enable Shower Timer** in EMS-ESP first, see [Special Functions](Special-Functions).

![Home Assistant Shower](/media/screenshot/ha_shower.jpg)

![Home Assistant iPhone notify](/media/screenshot/ha_notify.jpg)

Make sure your `configuration.yaml` includes these files:

```yaml
template: !include templates.yaml
automation: !include automations.yaml
script: !include scripts.yaml
```

Add to `templates.yaml`:

```yaml
- sensor:
    - name: Last shower duration
      state: "{{ states('sensor.ems_esp_shower_duration') | int | timestamp_custom('%-M min %-S sec', false) }}"
      availability: "{{ has_value('sensor.ems_esp_shower_duration') }}"

    - name: Last shower time
      state: "{{ states.sensor.ems_esp_shower_duration.last_updated | as_timestamp | timestamp_custom('%-I:%M %p on %a %-d %b') }}"
      availability: "{{ has_value('sensor.ems_esp_shower_duration') }}"
```

You can change the format in `timestamp_custom()`.

Add to `automations.yaml`:

```yaml
- id: shower_alert
  alias: Shower alert
  triggers:
    - trigger: mqtt
      topic: ems-esp/shower_data
  actions:
    - action: notify.notify
      data:
        title: Shower finished at {{ now().strftime("%H:%M") }}
        message: "Duration: {{ trigger.payload_json.duration | int | timestamp_custom('%-M min %-S sec', false) }}"
  mode: single
```

Add to `scripts.yaml`, to send a shot of cold water. This only works while EMS-ESP sees an active shower:

```yaml
coldshot:
  alias: Cold shot of water
  sequence:
    - action: mqtt.publish
      data:
        topic: ems-esp/boiler/coldshot
        payload: 'on'
```

Then add a card to a dashboard. This one uses the `mushroom` cards, which you can install with HACS:

```yaml
type: vertical-stack
cards:
  - type: custom:mushroom-title-card
    title: Shower
    subtitle: Shower details via EMS-ESP
  - type: custom:mushroom-entity-card
    entity: binary_sensor.shower_active
    icon: mdi:shower
    icon_color: red
    primary_info: state
    secondary_info: none
  - type: custom:mushroom-entity-card
    entity: sensor.last_shower_time
    icon: mdi:calendar-month
    icon_color: amber
    primary_info: state
    secondary_info: none
  - type: custom:mushroom-entity-card
    entity: sensor.last_shower_duration
    icon: mdi:camera-timer
    icon_color: amber
    primary_info: state
    secondary_info: none
  - type: button
    name: Send cold shot of water
    icon: mdi:snowflake-alert
    icon_height: 24px
    show_state: false
    tap_action:
      action: perform-action
      perform_action: script.coldshot
```

## Calculated sensors

Add these to `templates.yaml`, which you include in `configuration.yaml` with `template: !include templates.yaml`.

### Difference between flow and return temperature

_(by Glitterball)_

```yaml
- sensor:
    - name: Flow return difference
      unit_of_measurement: '°C'
      state: "{{ (states('sensor.boiler_curflowtemp') | float - states('sensor.boiler_rettemp') | float) | round(1) }}"
      availability: "{{ has_value('sensor.boiler_curflowtemp') and has_value('sensor.boiler_rettemp') }}"
```

### Solar pump working hours

_(by PhillyGilly)_

```yaml
- sensor:
    - name: Solar pump working hours
      unit_of_measurement: h
      state: "{{ states('sensor.solar_pumpworktime') | int // 60 }}"
      availability: "{{ has_value('sensor.solar_pumpworktime') }}"
```

### Boiler status from the service code

_(by Glitterball)_

```yaml
- sensor:
    - name: Boiler status
      state: >
          {% set sc = states('sensor.boiler_servicecodenumber') %}
          {% if sc == '200' %} CH active
          {% elif sc == '201' %} HW active
          {% elif sc == '202' %} CH anti cycle
          {% elif sc == '203' %} Standby
          {% elif sc == '204' %} CH cooling
          {% elif sc == '208' %} Service test
          {% elif sc == '265' %} Low CH load
          {% elif sc == '268' %} Component test
          {% elif sc == '270' %} Power up
          {% elif sc == '283' %} Burner start
          {% elif sc == '284' %} Ignition
          {% elif sc == '305' %} HW anti cycle
          {% elif sc == '357' %} Air purge
          {% elif sc == '358' %} Valve kick
          {% else %} {{ sc }}
          {% endif %}
```

## Using the API

With discovery you rarely need the API. It can be useful if you don't use MQTT, or for a value that isn't an entity. Create an [API key](Commands#definitions) in EMS-ESP first. A "Read" key is enough to read values, and changing them needs a "Read and Write" key.

### Reading a value via the API

This reads why EMS-ESP restarted. Add it to `configuration.yaml`:

```yaml
sensor:
  - platform: rest
    name: EMS-ESP reset reason
    resource: http://ems-esp.local/api/system
    headers:
      Authorization: 'Bearer <your "Read" API key>'
    value_template: '{{ value_json.system.resetReason }}'
```

### Changing a value via the API

Add to `configuration.yaml`:

```yaml
rest_command:
  emsesp:
    url: 'http://ems-esp.local/api/{{ device }}'
    method: POST
    headers:
      Authorization: 'Bearer <your "Read and Write" API key>'
    content_type: 'application/json'
    payload: '{"entity":"{{ entity }}","value":"{{ value }}"}'
```

Then use it in a script or automation:

```yaml
- action: rest_command.emsesp
  data:
    device: boiler
    entity: dhw/seltemp
    value: 55
```
