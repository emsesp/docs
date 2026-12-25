---
id: Home-Assistant
title: Home Assistant
description: Home Assistant discovers EMS-ESP devices over MQTT. How to turn that on, and examples for alerts, showers, and writing a value back.
---

# Home Assistant

![Home Assistant](/media/logo/home-assistant.png)

EMS-ESP kann seine Geräte und Entitäten in Home Assistant selbst erstellen. Der Heizkessel, der Thermostat und die Sensoren werden als Entitäten bereitgestellt, die Sie auf einem Dashboard platzieren und in Automatisierungen verwenden können.

## Discovery aktivieren

1. Richten Sie MQTT in Home Assistant und in EMS-ESP mit demselben Broker ein. Siehe [MQTT](MQTT).
2. Aktivieren Sie in EMS-ESP unter **Einstellungen > MQTT** die Option **„MQTT-Erkennung aktivieren“**.
3. Öffne in Home Assistant **Einstellungen > Geräte & Dienste > MQTT**.

Es gibt ein Home Assistant-Gerät für EMS-ESP selbst, das `ems-esp` heißt, sowie jeweils ein Gerät für jedes EMS-Gerät, zum Beispiel `ems-esp Boiler` und `ems-esp Thermostat`. Eine Entität erscheint, sobald EMS-ESP einen Wert dafür empfangen hat.

![An EMS-ESP device in Home Assistant](/media/screenshot/ha_device.png)

Jedes dieser Geräte kann in einer eigenen Dashboard-Ansicht angezeigt werden.

![A Home Assistant dashboard fed by EMS-ESP](/media/screenshot/ha_lovelace.png)

## Was Sie erhalten

- Werte, die Sie nur lesen können, sind `sensor`- oder `binary_sensor`-Entitäten. Werte, die Sie ändern können, sind `number`-, `switch`-, `select`- oder `text`-Entitäten; Sie benötigen also weder die API noch eigene MQTT-Nachrichten, um diese zu ändern.
- Heizkreise mit einem Betriebsmodus erhalten ebenfalls eine `climate`-Entität, zum Beispiel `climate.thermostat_hc1`.
- [Custom Entities](Custom-Entities), [sensors](Sensors) und der Dusch-Timer werden ebenfalls angezeigt. Jedes [schedule](Scheduler) ist ein Schalter.
- Von 3.10.0 und [Alerts](Alerts) sind binäre Sensoren, die entweder ausgelöst sind oder sich im Ruhezustand befinden.
- Laut 3.10.0 verfügt jedes EMS-Gerät über eine Status-Entität. Wenn ein Gerät keine Daten mehr sendet, sind seine Entitäten nicht mehr verfügbar.
- Ausgehend von 3.10.0 zeigt `update.firmware` an, wenn eine neue EMS-ESP-Firmware verfügbar ist. Sie installieren diese über die EMS-ESP-WebUI.

[Spot Price](Spot-Price) veröffentlicht `price_data`, wurde jedoch noch nicht erkannt. Fügen Sie diese MQTT-Sensoren selbst hinzu, wenn Sie sie nutzen möchten.

### Namen von Entitäten

In den Beispielen auf dieser Seite werden die Standardbezeichnungen verwendet, wie beispielsweise `number.boiler_dhw_seltemp`: das Gerät, die Schaltung und die Kurzbezeichnung aus der Seite [Entities](All-Entities). Ihre Bezeichnungen können davon abweichen:

- Über die Option **Entity-ID-Format** in den MQTT-Einstellungen lassen sich die Namen ändern. Bei `Multiple Instances, Short Name` beginnen sie mit der MQTT-Basis, zum Beispiel `number.ems_esp_boiler_dhw_seltemp`. Durch eine Änderung dieser Einstellung werden alle Entitäten umbenannt.
- Entitäten, die bereits in Home Assistant vorhanden waren, behalten ihren bisherigen Namen.

Suchen Sie die Namen in Home Assistant unter **Einstellungen > Geräte & Dienste > Entitäten**.

:::note[Systembefehle über MQTT]
Von 3.10.0 aus werden Automatisierungen, die an `ems-esp/system/...` senden – beispielsweise zum Neustart von EMS-ESP – standardmäßig abgelehnt. Um sie zuzulassen, setzen Sie **Über MQTT empfangene Befehle** auf `Everything, Also System Commands`. Das Ändern von Werten und das Ausführen eigener Befehle sowie von [Profiles](Profiles) funktioniert auch ohne diese Einstellung. EMS-ESP ignoriert zudem Befehle, die mit dem Retain-Flag gesendet werden.
:::

## Werte über ein Dashboard ändern

_(by oliof)_

Seit Home Assistant 2024.12 werden Dashboards standardmäßig als „Sections“-Ansichten angezeigt und für die meisten Entitäten werden automatisch Kacheln generiert.
Auch wenn Kacheln auf den ersten Blick nur einfache Anzeigehilfen zu sein scheinen, lässt sich ihre Funktionalität durch das Hinzufügen von Features umfassend anpassen. Mit den folgenden Schritten erstellen Sie eine Steuerung für die Warmwassertemperatur, ohne Änderungen an `configuration.yaml` vornehmen zu müssen:

1. Fügen Sie in einer Schnittansicht eine Kachel für einen einstellbaren Wert hinzu, beispielsweise für die ausgewählte Warmwassertemperatur. Bei der Auswahl der Elemente wird die Autovervollständigung unterstützt:

![image](https://github.com/user-attachments/assets/90ad3a45-e84e-497d-a975-f4313ad356c0)

2. Klicken Sie auf das Häkchen und dann auf „Weiter“. Daraufhin wird eine Vorschau der automatisch ausgewählten Kachel angezeigt:

![image](https://github.com/user-attachments/assets/58da9622-9a5b-4df0-aeec-daabb0ba8f80)

3. Klicken Sie auf „Zum Dashboard hinzufügen“. Dadurch wird die Kachel in ihrer Standardeinstellung zum Dashboard hinzugefügt, wobei lediglich der Wert der Entität angezeigt wird:

![image](https://github.com/user-attachments/assets/1be160cb-4527-4db4-bd12-04599eed84af)

4. Bearbeiten Sie die Kachel, um die Größe anzupassen, und fügen Sie ein Element hinzu, um die Funktion zur numerischen Eingabe zu aktivieren.

![image](https://github.com/user-attachments/assets/be44cc79-bdf1-4bff-b054-118d1b3c7382)

![image](https://github.com/user-attachments/assets/efb00a7b-4b92-4eaf-8aa4-6dcbc1b38a66)

Falls Sie einen Schieberegler den Schaltflächen vorziehen, drücken Sie `SHOW CODE EDITOR` und entfernen Sie `style: buttons` aus der Funktionsdefinition:

![image](https://github.com/user-attachments/assets/a47dfd30-d5b9-4387-b7a6-67e115ecf170)

Bitte beachten Sie, dass die in HA enthaltene Tile-Komponente keine Einstellung von Minimal- und Maximalwerten zulässt. Wenn Sie eigene Grenzwerte benötigen, sehen Sie sich [Service Call Tiles on HACS](https://github.com/Nerwyn/service-call-tile-feature) an.

5. Klicken Sie auf „Speichern“ und freuen Sie sich über Ihre von der Benutzeroberfläche generierte EMS-ESP-Steuerkachel:

![image](https://github.com/user-attachments/assets/f5a3ca3e-afa9-4f33-b004-254349b3806a)

## Automatisierungen

### Benachrichtigung beim Start von EMS-ESP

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

### Benachrichtigung, wenn EMS-ESP offline geht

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

Um eine Benachrichtigung zu erhalten, sobald es wieder verfügbar ist, verwenden Sie `to: 'on'` und `from: 'off'`.

### Benachrichtigung bei Änderung der eingestellten Temperatur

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

### Das heiße Wasser einmal erhitzen

Aktivieren Sie den Schalter, der durch die Erkennung ausgelöst wurde. Zum Beispiel als Skript in `scripts.yaml`:

```yaml
one_time_water:
  alias: Heat the hot water once
  sequence:
    - action: switch.turn_on
      target:
        entity_id: switch.boiler_dhw_onetime
```

Ohne Discovery `on` unter dem Thema `ems-esp/boiler/dhw/onetime` veröffentlichen.

Der Heizkessel heizt nur, wenn das Wasser kalt genug ist. Eine Alternative finden Sie unter [Controlling the boiler heating](tips-and-tricks#steuerung-der-heizkesselheizung).

## Dusche

Hier werden der aktuelle Duschstatus und die letzte Dusche angezeigt. Aktivieren Sie zunächst in EMS-ESP die Option **„Dusch-Timer aktivieren“**, siehe [Special Functions](Special-Functions).

![Home Assistant Shower](/media/screenshot/ha_shower.jpg)

![Home Assistant iPhone notify](/media/screenshot/ha_notify.jpg)

Stellen Sie sicher, dass Ihre `configuration.yaml`-Datei folgende Dateien einbindet:

```yaml
template: !include templates.yaml
automation: !include automations.yaml
script: !include scripts.yaml
```

Zu `templates.yaml` hinzufügen:

```yaml
- sensor:
    - name: Last shower duration
      state: "{{ states('sensor.ems_esp_shower_duration') | int | timestamp_custom('%-M min %-S sec', false) }}"
      availability: "{{ has_value('sensor.ems_esp_shower_duration') }}"

    - name: Last shower time
      state: "{{ states.sensor.ems_esp_shower_duration.last_updated | as_timestamp | timestamp_custom('%-I:%M %p on %a %-d %b') }}"
      availability: "{{ has_value('sensor.ems_esp_shower_duration') }}"
```

Sie können das Format in `timestamp_custom()` ändern.

Zu `automations.yaml` hinzufügen:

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

Füge `scripts.yaml` hinzu, um einen Schauer kalten Wassers zu senden. Dies funktioniert nur, solange EMS-ESP eine aktive Dusche erkennt:

```yaml
coldshot:
  alias: Cold shot of water
  sequence:
    - action: mqtt.publish
      data:
        topic: ems-esp/boiler/coldshot
        payload: 'on'
```

Fügen Sie anschließend eine Karte zu einem Dashboard hinzu. Hier kommen die `mushroom`-Karten zum Einsatz, die Sie mit HACS installieren können:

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

## Berechnete Sensoren

Füge diese zu `templates.yaml` hinzu, das du mit `template: !include templates.yaml` in `configuration.yaml` einbindest.

### Unterschied zwischen Vorlauf- und Rücklauftemperatur

_(by Glitterball)_

```yaml
- sensor:
    - name: Flow return difference
      unit_of_measurement: '°C'
      state: "{{ (states('sensor.boiler_curflowtemp') | float - states('sensor.boiler_rettemp') | float) | round(1) }}"
      availability: "{{ has_value('sensor.boiler_curflowtemp') and has_value('sensor.boiler_rettemp') }}"
```

### Betriebsstunden der Solarpumpe

_(by PhillyGilly)_

```yaml
- sensor:
    - name: Solar pump working hours
      unit_of_measurement: h
      state: "{{ states('sensor.solar_pumpworktime') | int // 60 }}"
      availability: "{{ has_value('sensor.solar_pumpworktime') }}"
```

### Kesselstatus anhand des Servicecodes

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

## Verwendung der API

Bei der Erkundung benötigen Sie die API nur selten. Sie kann nützlich sein, wenn Sie MQTT nicht verwenden oder wenn es sich um einen Wert handelt, der keine Entität ist. Erstellen Sie zunächst einen [API key](Commands#begriffsbestimmungen) in EMS-ESP. Ein „Read“-Schlüssel reicht aus, um Werte zu lesen; zum Ändern der Werte benötigen Sie einen „Read and Write“-Schlüssel.

### Einen Wert über die API auslesen

Hier steht, warum EMS-ESP neu gestartet wurde. Füge dies zu `configuration.yaml` hinzu:

```yaml
sensor:
  - platform: rest
    name: EMS-ESP reset reason
    resource: http://ems-esp.local/api/system
    headers:
      Authorization: 'Bearer <your "Read" API key>'
    value_template: '{{ value_json.system.resetReason }}'
```

### Einen Wert über die API ändern

Zu `configuration.yaml` hinzufügen:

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

Verwenden Sie es anschließend in einem Skript oder einer Automatisierung:

```yaml
- action: rest_command.emsesp
  data:
    device: boiler
    entity: dhw/seltemp
    value: 55
```
