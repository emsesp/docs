---
id: openHAB
title: openHAB Integration
description: Integrate EMS-ESP with openHAB using MQTT Discovery or direct MQTT topics
---

# openHAB

![logo](/media/logo/openhab-logo.png)

EMS-ESP lässt sich auf zwei Arten in openHAB integrieren:

- Home Assistant-Bindung (basierend auf dem Home Assistant-Discovery-Protokoll)
- MQTT-Bindung (Generisches MQTT-Thing)

<figure>
  <img src="/media/screenshot/oh_dashboard.png" alt="Example Dashboard (items depend on heating system)" />
  <figcaption>Beispiel-Dashboard (Elemente hängen vom Heizsystem ab)</figcaption>
</figure>

:::note
Ob ein Element beschreibbar oder nur lesbar ist, hängt vom jeweiligen Element und vom Gerät ab. In der Liste der Elemente [Entities](All-Entities) finden Sie alle verfügbaren Elemente und die dazugehörigen Attribute.
:::

:::note
Die Screenshots stammen aus openHAB 3, daher sehen neuere Versionen anders aus.
:::

## Home Assistant-Bindung \{#homeassistant-mqtt-components-binding\}

### Installation

EMS-ESP erstellt für jedes Gerät und dessen Werte (sogenannte Entitäten) gespeicherte MQTT-Nachrichten mit dem Präfix `homeassistant/`, basierend auf dem Home Assistant (HA)-Discovery-Protokoll.

1. Aktivieren Sie in EMS-ESP unter **Einstellungen > MQTT** die Option **„MQTT-Erkennung aktivieren“** und wählen Sie als Erkennungstyp `Home Assistant` aus.
2. Installieren Sie in openHAB das [MQTT Binding](https://www.openhab.org/addons/bindings/mqtt/) und fügen Sie Ihren MQTT-Broker hinzu.
3. Ab openHAB 5.1 muss zusätzlich das [Home Assistant Binding](https://www.openhab.org/addons/bindings/homeassistant/) installiert werden. In älteren Versionen ist es Teil des MQTT-Bindings.

Objekte in HA werden auf `Things` abgebildet, „Component+Node“ auf `ChannelGroup` und „Component Features“ auf `Channels`. Weitere Informationen finden Sie in der Bindungsspezifikation.

### Entdeckung

Je nach Ihrer Heizungsanlage sollten Sie eine entsprechende `Things`-Nachricht in Ihrem Posteingang finden.

<figure>
  <img src="/media/screenshot/oh_inbox.png" alt="Inbox with EMS-ESP discovered Things" />
  <figcaption>Posteingang mit von EMS-ESP erkannten Elementen</figcaption>
</figure>

Nachdem Sie das `Things` hinzugefügt haben, sehen Sie alle `Channels`, die für das jeweilige Gerät verfügbar sind und die Sie in EMS-ESP für MQTT aktiviert haben.

<figure>
  <img src="/media/screenshot/oh_ex_thermostat.png" alt="Channels of a thermostat Thing" />
  <figcaption>Kanäle eines Thermostats</figcaption>
</figure>

Die Bindung unterstützt außerdem die Klimadaten Ihres Thermostats und verfügt über Kanäle für den Betriebsmodus, die aktuelle Temperatur und die Solltemperatur.

## MQTT-Bindung

EMS-ESP stellt alle Informationen über den Basis-Pfad [**MQTT**](Commands#mqtt) `ems-esp/` bereit und verwendet dabei Themen und Nutzdaten, die auf `Generic MQTT Things` und verwandte `Channels`-Formate abgebildet werden können.

openHAB bietet verschiedene Konfigurationsmodelle zum Hinzufügen neuer Geräte an

- Dateibasiert
- UI-gesteuert (kann kombiniert werden)
  - YAML-basiert (Code-Editor)
  - UI-gesteuerte Menüs

### Installation \{#installation-1\}

Sie müssen das [MQTT Binding](https://www.openhab.org/addons/bindings/mqtt/) als Client für einen MQTT-Broker installieren und das [JSONPath Transformation Service](https://www.openhab.org/addons/transformations/jsonpath/), um die spezifischen Kanäle in der bereitgestellten JSON-Struktur von EMS-ESP auszuwählen.

### Dateibasierter Ansatz

#### Allgemeines MQTT-Gerät

Es ist möglich, für jedes Gerät ein separates `Generic MQTT Thing`-Dokument zu erstellen oder alle in einem einzigen Dokument zusammenzufassen. Im Folgenden wird ein Beispiel vorgestellt, das an Ihre jeweilige Konfiguration und Ihre Anforderungen angepasst werden kann. Es ist üblich, ein separates „set“-Topic zu verwenden, über das Daten an den Broker zurückgesendet werden. „stateTopic“ repräsentiert den Zustand des Geräts, während „commandTopic“ zum Setzen eines Werts verwendet wird. Alle relevanten Informationen zu dem Topic, an das Sie einen Befehl senden müssen, finden Sie im [**Commands**](Commands#mqtt).

```python title="things/mqtt.things"
Bridge mqtt:broker:broker "MQTT Bridge" [ host="127.0.0.1", secure=false ]{
    Thing topic ems-esp "Buderus Heating Pump" "gBoilerRoom" [availabilityTopic="ems-esp/status", payloadAvailable="online", payloadNotAvailable="offline"]{
    Channels:
       Type switch : EMS_s_pvcooling "Cooling only with PV" [stateTopic="ems-esp/boiler_data", commandTopic="ems-esp/boiler/pvcooling", on="on", off="off", transformationPattern="JSONPATH:$.pvcooling"]
       Type number : EMS_n_pvraiseheat "Raise Heating with PV by" [stateTopic="ems-esp/thermostat_data", commandTopic="ems-esp/thermostat/pvraiseheat", transformationPattern="JSONPATH:$.pvraiseheat"]
       Type string : EMS_maxheatheat "Auxiliary Heater Limit Heating" [stateTopic="ems-esp/boiler_data", commandTopic="ems-esp/boiler/maxheatheat", transformationPattern="JSONPATH:$.maxheatheat"]
    }
}
```

:::note
In diesen Beispielen werden die Standardformate von EMS-ESP verwendet: `on` und `off` für on/off-Werte sowie Text wie `2 kW` für Listen. Wenn Sie unter **Einstellungen > Anwendung** das **Boolesche Format API/MQTT** oder das **Enum-Format API/MQTT** geändert haben, verwenden Sie stattdessen diese Werte. Die Optionen in einer Liste können je nach Gerät variieren. Schlagen Sie diese unter [All Entities](All-Entities) nach.
:::

#### Artikel

Es ist durchaus sinnvoll, die Funktion `autoupdate` zu verwenden. Anstatt den erwarteten Wert aus der Änderung des Elements zu verwenden, wartet openHAB auf eine Aktualisierung von EMS-ESP über MQTT.

```python title="items/ems-esp.items"
Switch           EMS_s_pvcooling
                 "Cooling only with PV"
                 <switch>
                 (gBoilerRoomHeatingHotWater)
                 ["Switch", "Water"]
                 {channel="mqtt:topic:broker:ems-esp:EMS_s_pvcooling", autoupdate="false"}

Number           EMS_n_pvraiseheat
                 "Raise Heating with PV by [%.1f K]"
                 <temperature>
                 (gBoilerRoomHeatingCircuit)
                 ["Setpoint","Temperature"]
                 {channel="mqtt:topic:broker:ems-esp:EMS_n_pvraiseheat", autoupdate="false", listWidget="oh-stepper-item"[min=0, max=5, step=1]}

String           EMS_maxheatheat
                 "Auxiliary Heater Limit Heating"
                 <heating>
                 (gBoilerRoomHeating)
                 ["Control", "Current"]
                 {channel="mqtt:topic:broker:ems-esp:EMS_maxheatheat", autoupdate="false", stateDescription=""[options="0 kW=0 kW,2 kW=2 kW,3 kW=3 kW,4 kW=4 kW,6 kW=6 kW,9 kW=9 kW"]}
```

#### Sitemap (optional)

```python title="sitemaps/home.sitemap"
Frame label="Heating" {
    Switch item=EMS_s_pvcooling
    Slider item=EMS_n_pvraiseheat
    Selection item=EMS_maxheatheat
}
```

<figure>
  <img src="/media/screenshot/oh_sitemap.png" alt="Example Sitemap (items depend on heating system)" />
  <figcaption>Beispiel-Sitemap (die Einträge hängen vom Heizsystem ab)</figcaption>
</figure>

### UI-basierter Ansatz

Es ist auch möglich, die Benutzeroberfläche von openHAB und den integrierten Code-Editor zu nutzen, um die Integration von EMS-ESP zu realisieren. Dazu müssen mehrere Schritte nacheinander durchgeführt werden.

1. Erstellen Sie einen MQTT-Broker (über „Things“ → (+)-Symbol → „MQTT-Bindung“ → „MQTT-Broker“)
2. Bearbeiten Sie den erstellten MQTT-Broker und fügen Sie den folgenden Code ein. Passen Sie die Attribute bei Bedarf an oder ändern Sie sie über die Benutzeroberfläche. (Things -> -Ihr erstellter MQTT-Broker- -> Registerkarte „Code“)

#### MQTT-Broker & generisches MQTT-Gerät

```yaml title="MQTT Broker"
UID: mqtt:broker:broker
label: MQTT Bridge
thingTypeUID: mqtt:broker
configuration:
  lwtQos: 0
  publickeypin: true
  keepAlive: 60
  clientid: d825330e-3c51-4818-a43d-62778d379c83
  qos: 0
  reconnectTime: 60000
  host: 127.0.0.1
  secure: false
  certificatepin: true
  lwtRetain: true
  enableDiscovery: true
```

1. Erstellen Sie ein `Generic MQTT Thing` (Dinge -> (+)-Symbol -> MQTT-Bindung -> Generisches MQTT-Ding)
2. Bearbeiten Sie die erstellte `Generic MQTT Thing`-Datei und fügen Sie den folgenden Code ein. Passen Sie die Attribute bei Bedarf an oder ändern Sie sie über die Benutzeroberfläche. (Things -> -Ihr erstelltes generisches MQTT-Thing- -> Registerkarte „Code“)

```yaml title="Generic MQTT Thing"
UID: mqtt:topic:broker:ems-esp
label: Buderus Heating Pump
thingTypeUID: mqtt:topic
configuration:
  payloadNotAvailable: offline
  availabilityTopic: ems-esp/status
  payloadAvailable: online
bridgeUID: mqtt:broker:broker
location: gBoilerRoom
channels:
  - id: EMS_s_pvcooling
    channelTypeUID: mqtt:switch
    label: Cooling only with PV
    description: null
    configuration:
      retained: false
      postCommand: false
      formatBeforePublish: '%s'
      commandTopic: ems-esp/boiler/pvcooling
      stateTopic: ems-esp/boiler_data
      transformationPattern: JSONPATH:$.pvcooling
      off: "off"
      on: "on"
  - id: EMS_n_pvraiseheat
    channelTypeUID: mqtt:number
    label: Raise Heating with PV by
    description: null
    configuration:
      retained: false
      postCommand: false
      formatBeforePublish: '%s'
      commandTopic: ems-esp/thermostat/pvraiseheat
      step: 1
      stateTopic: ems-esp/thermostat_data
      transformationPattern: JSONPATH:$.pvraiseheat
  - id: EMS_maxheatheat
    channelTypeUID: mqtt:string
    label: Auxiliary Heater Limit Heating
    description: null
    configuration:
      commandTopic: ems-esp/boiler/maxheatheat
      retained: false
      postCommand: false
      formatBeforePublish: '%s'
      stateTopic: ems-esp/boiler_data
      transformationPattern: JSONPATH:$.maxheatheat
```

#### Artikel

Wählen Sie in der „Things“-Übersicht Ihr erstelltes `Thing` aus und wählen Sie `Channels` aus. In der Liste der Kanäle können Sie auf „`Add Link to Item` verwenden“ klicken und einen Eintrag erstellen.

## Fehler

- Es kann vorkommen, dass MQTT immer den aktuellen Status als Wert übermittelt, anstatt den neuen. Eine mögliche Lösung wäre, den openHAB-Dienst neu zu starten und zu prüfen, ob eine Item-Dimension vorhanden ist. Falls ja, entfernen Sie diese Dimension.
- Derzeit gibt es keine Möglichkeit, den Status von `Thing` anzuzeigen, ohne eine Regel zu verwenden.
