---
id: Home-Assistant
title: Home Assistant
description: Home Assistant discovers EMS-ESP devices over MQTT. How to turn that on, and examples for alerts, showers, and writing a value back.
---

# Home Assistant

![Home Assistant](/media/logo/home-assistant.png)

EMS-ESP kan zijn apparaten en entiteiten zelfstandig in Home Assistant aanmaken. De ketel, de thermostaat en de sensoren worden weergegeven als entiteiten die je op een dashboard kunt plaatsen en in automatiseringen kunt gebruiken.

## Discovery inschakelen

1. Stel MQTT in Home Assistant en in EMS-ESP in, met dezelfde broker. Zie [MQTT](MQTT).
2. Schakel in EMS-ESP de optie **MQTT-detectie inschakelen** in onder **Instellingen > MQTT**.
3. Open in Home Assistant **Instellingen > Apparaten en diensten > MQTT**.

Er is één Home Assistant-apparaat voor EMS-ESP zelf, genaamd `ems-esp`, en één voor elk EMS-apparaat, bijvoorbeeld `ems-esp Boiler` en `ems-esp Thermostat`. Een entiteit verschijnt zodra EMS-ESP een waarde ervoor heeft ontvangen.

![An EMS-ESP device in Home Assistant](/media/screenshot/ha_device.png)

Elk van die apparaten kan in een eigen dashboardweergave worden weergegeven.

![A Home Assistant dashboard fed by EMS-ESP](/media/screenshot/ha_lovelace.png)

## Wat je krijgt

- Waarden die je alleen kunt lezen, zijn `sensor`- of `binary_sensor`-entiteiten. Waarden die je kunt wijzigen, zijn `number`-, `switch`-, `select`- of `text`-entiteiten; je hebt dus geen API of eigen MQTT-berichten nodig om deze te wijzigen.
- Verwarmingscircuits met een modus krijgen ook een `climate`-entiteit, bijvoorbeeld `climate.thermostat_hc1`.
- [Custom Entities](Custom-Entities), [sensors](Sensors) en de douchetimer verschijnen ook. Elke [schedule](Scheduler) is een schakelaar.
- Van 3.10.0 en [Alerts](Alerts) zijn binaire sensoren, die ofwel geactiveerd zijn ofwel in ruststand staan.
- Volgens 3.10.0 heeft elk EMS-apparaat een statusentiteit. Wanneer een apparaat stopt met verzenden, worden de entiteiten ervan onbeschikbaar.
- Vanaf 3.10.0 geeft `update.firmware` aan wanneer er nieuwe EMS-ESP-firmware beschikbaar is. Je installeert deze via de EMS-ESP-WebUI.

[Spot Price](Spot-Price) publiceert `price_data`, maar er zijn nog geen gegevens beschikbaar. Voeg die MQTT-sensoren zelf toe als je ze wilt gebruiken.

### Namen van entiteiten

In de voorbeelden op deze pagina worden de standaardnamen gebruikt, zoals `number.boiler_dhw_seltemp`: het apparaat, het circuit en de korte naam van de [Entities](All-Entities)-pagina. Die van jou kunnen afwijken:

- Als je het **Entity ID-formaat** in de MQTT-instellingen wijzigt, worden de namen aangepast. Bij `Multiple Instances, Short Name` beginnen ze met de MQTT-basis, bijvoorbeeld `number.ems_esp_boiler_dhw_seltemp`. Als je dit wijzigt, krijgen alle entiteiten een nieuwe naam.
- Entiteiten die al in Home Assistant stonden, behouden hun oorspronkelijke naam.

Zoek de namen op in Home Assistant onder **Instellingen > Apparaten en diensten > Entiteiten**.

:::note[Systeemopdrachten via MQTT]
Vanuit 3.10.0 worden automatiseringen die naar `ems-esp/system/...` verzenden, bijvoorbeeld om EMS-ESP opnieuw op te starten, standaard geweigerd. Om deze toe te staan, stelt u **Commando's ontvangen via MQTT** in op `Everything, Also System Commands`. Het wijzigen van waarden en het uitvoeren van uw eigen commando's en [Profiles](Profiles) werkt ook zonder deze instelling. EMS-ESP negeert bovendien commando's die met de retain-vlag worden verzonden.
:::

## Waarden wijzigen vanuit een dashboard

_(by oliof)_

Vanaf Home Assistant 2024.12 worden dashboards standaard weergegeven in de weergave ‘Secties’ en worden voor de meeste entiteiten automatisch tegels gegenereerd.
Hoewel tegels op het eerste gezicht slechts eenvoudige weergavehulpmiddelen lijken, kan hun functionaliteit uitgebreid worden aangepast door functies toe te voegen. Met deze stappen maak je een bedieningselement voor de warmwatertemperatuur, zonder wijzigingen in `configuration.yaml`:

1. Voeg in een doorsnede-weergave een tegel toe voor een instelbare waarde, bijvoorbeeld voor de geselecteerde warmwatertemperatuur. Bij het selecteren van entiteiten wordt automatisch aangevuld:

![image](https://github.com/user-attachments/assets/90ad3a45-e84e-497d-a975-f4313ad356c0)

2. Klik op het vinkje en vervolgens op ‘Doorgaan’. Je krijgt dan een voorbeeld te zien van de automatisch geselecteerde tegel:

![image](https://github.com/user-attachments/assets/58da9622-9a5b-4df0-aeec-daabb0ba8f80)

3. Klik op ‘Toevoegen aan dashboard’. Hierdoor wordt de tegel in de standaardinstelling aan het dashboard toegevoegd, waarbij alleen de waarde van de entiteit wordt weergegeven:

![image](https://github.com/user-attachments/assets/1be160cb-4527-4db4-bd12-04599eed84af)

4. Bewerk de tegel om de grootte aan te passen en voeg een functie toe om de mogelijkheid voor numerieke invoer te krijgen.

![image](https://github.com/user-attachments/assets/be44cc79-bdf1-4bff-b054-118d1b3c7382)

![image](https://github.com/user-attachments/assets/efb00a7b-4b92-4eaf-8aa4-6dcbc1b38a66)

Als je liever een schuifbalk hebt in plaats van knoppen, druk dan op `SHOW CODE EDITOR` en verwijder `style: buttons` uit de functiedefinitie:

![image](https://github.com/user-attachments/assets/a47dfd30-d5b9-4387-b7a6-67e115ecf170)

Houd er rekening mee dat je bij de Tile-component die bij HA wordt geleverd geen minimum- en maximumwaarden kunt instellen. Als je je eigen limieten wilt instellen, kijk dan eens naar [Service Call Tiles on HACS](https://github.com/Nerwyn/service-call-tile-feature).

5. Klik op ‘Opslaan’ en geniet van je door de gebruikersinterface gegenereerde EMS-ESP-bedieningstegel:

![image](https://github.com/user-attachments/assets/f5a3ca3e-afa9-4f33-b004-254349b3806a)

## Automatiseringen

### Waarschuwing wanneer EMS-ESP wordt gestart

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

### Waarschuwing wanneer EMS-ESP offline gaat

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

Gebruik `to: 'on'` en `from: 'off'` om een melding te ontvangen zodra het weer beschikbaar is.

### Waarschuwing wanneer de ingestelde temperatuur verandert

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

### Verwarm het hete water één keer

Schakel de schakelaar in die door die ontdekking is geactiveerd. Bijvoorbeeld als script in `scripts.yaml`:

```yaml
one_time_water:
  alias: Heat the hot water once
  sequence:
    - action: switch.turn_on
      target:
        entity_id: switch.boiler_dhw_onetime
```

Als er geen gegevens worden gevonden, publiceer dan `on` onder het onderwerp `ems-esp/boiler/dhw/onetime`.

De boiler verwarmt alleen als het water koud genoeg is. Zie [Controlling the boiler heating](tips-and-tricks#de-verwarming-van-de-ketel-regelen) voor een alternatief.

## Douche

Hier wordt de huidige status van de douche en de laatste douche weergegeven. Schakel eerst **Douchetimer inschakelen** in EMS-ESP in; zie [Special Functions](Special-Functions).

![Home Assistant Shower](/media/screenshot/ha_shower.jpg)

![Home Assistant iPhone notify](/media/screenshot/ha_notify.jpg)

Zorg ervoor dat je `configuration.yaml` de volgende bestanden bevat:

```yaml
template: !include templates.yaml
automation: !include automations.yaml
script: !include scripts.yaml
```

Toevoegen aan `templates.yaml`:

```yaml
- sensor:
    - name: Last shower duration
      state: "{{ states('sensor.ems_esp_shower_duration') | int | timestamp_custom('%-M min %-S sec', false) }}"
      availability: "{{ has_value('sensor.ems_esp_shower_duration') }}"

    - name: Last shower time
      state: "{{ states.sensor.ems_esp_shower_duration.last_updated | as_timestamp | timestamp_custom('%-I:%M %p on %a %-d %b') }}"
      availability: "{{ has_value('sensor.ems_esp_shower_duration') }}"
```

Je kunt de opmaak in `timestamp_custom()` aanpassen.

Toevoegen aan `automations.yaml`:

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

Voeg toe aan `scripts.yaml` om een scheut koud water te sturen. Dit werkt alleen zolang EMS-ESP een actieve douche detecteert:

```yaml
coldshot:
  alias: Cold shot of water
  sequence:
    - action: mqtt.publish
      data:
        topic: ems-esp/boiler/coldshot
        payload: 'on'
```

Voeg vervolgens een kaart toe aan een dashboard. Deze maakt gebruik van de `mushroom`-kaarten, die je met HACS kunt installeren:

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

## Berekende sensoren

Voeg deze toe aan `templates.yaml`, dat je met `template: !include templates.yaml` in `configuration.yaml` opneemt.

### Verschil tussen aanvoer- en retourtemperatuur

_(by Glitterball)_

```yaml
- sensor:
    - name: Flow return difference
      unit_of_measurement: '°C'
      state: "{{ (states('sensor.boiler_curflowtemp') | float - states('sensor.boiler_rettemp') | float) | round(1) }}"
      availability: "{{ has_value('sensor.boiler_curflowtemp') and has_value('sensor.boiler_rettemp') }}"
```

### Bedrijfsuren van de zonnepomp

_(by PhillyGilly)_

```yaml
- sensor:
    - name: Solar pump working hours
      unit_of_measurement: h
      state: "{{ states('sensor.solar_pumpworktime') | int // 60 }}"
      availability: "{{ has_value('sensor.solar_pumpworktime') }}"
```

### Status van de ketel op basis van de servicecode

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

## De API gebruiken

Bij discovery heb je de API zelden nodig. Deze kan handig zijn als je geen gebruik maakt van MQTT, of voor een waarde die geen entiteit is. Maak eerst een [API key](Commands#definities) aan in EMS-ESP. Een "Read"-sleutel is voldoende om waarden te lezen; om ze te wijzigen heb je een "Read and Write"-sleutel nodig.

### Een waarde ophalen via de API

Hier staat waarom EMS-ESP opnieuw is opgestart. Voeg dit toe aan `configuration.yaml`:

```yaml
sensor:
  - platform: rest
    name: EMS-ESP reset reason
    resource: http://ems-esp.local/api/system
    headers:
      Authorization: 'Bearer <your "Read" API key>'
    value_template: '{{ value_json.system.resetReason }}'
```

### Een waarde wijzigen via de API

Toevoegen aan `configuration.yaml`:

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

Gebruik het vervolgens in een script of automatisering:

```yaml
- action: rest_command.emsesp
  data:
    device: boiler
    entity: dhw/seltemp
    value: 55
```
