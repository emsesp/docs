---
id: openHAB
title: openHAB Integration
description: Integrate EMS-ESP with openHAB using MQTT Discovery or direct MQTT topics
---

# openHAB

![logo](/media/logo/openhab-logo.png)

EMS-ESP kan op twee manieren in openHAB worden geïntegreerd:

- Home Assistant-koppeling (gebaseerd op het Home Assistant-detectieprotocol)
- MQTT-binding (Generic MQTT Thing)

<figure>
  <img src="/media/screenshot/oh_dashboard.png" alt="Example Dashboard (items depend on heating system)" />
  <figcaption>Voorbeelddashboard (items zijn afhankelijk van het verwarmingssysteem)</figcaption>
</figure>

:::note
Of een entiteit beschrijfbaar of alleen leesbaar is, hangt af van de entiteit en het apparaat. Bekijk de lijst met entiteiten [Entities](All-Entities) voor alle beschikbare entiteiten en bijbehorende attributen.
:::

:::note
De schermafbeeldingen zijn afkomstig uit openHAB 3; nieuwere versies zien er dus anders uit.
:::

## Home Assistant-koppeling \{#homeassistant-mqtt-components-binding\}

### Installatie

EMS-ESP maakt voor elk apparaat en de bijbehorende waarden (zogenaamde entiteiten) bewaarde MQTT-berichten aan, met het voorvoegsel `homeassistant/`, op basis van het Home Assistant (HA) Discovery-protocol.

1. Schakel in EMS-ESP de optie **MQTT-detectie inschakelen** in onder **Instellingen > MQTT** en kies het detectietype `Home Assistant`.
2. Installeer in openHAB de [MQTT Binding](https://www.openhab.org/addons/bindings/mqtt/) en voeg je MQTT-broker toe.
3. Vanaf openHAB 5.1 moet je ook de [Home Assistant Binding](https://www.openhab.org/addons/bindings/homeassistant/) installeren. In oudere versies maakt deze deel uit van de MQTT-binding.

Objecten in HA worden toegewezen aan `Things`, Component+Node aan `ChannelGroup` en Component Features aan `Channels`. Meer informatie is te vinden in de bindingsspecificatie.

### Ontdekking

Je zou, afhankelijk van je verwarmingsinstallatie, een bericht met de tag `Things` in je inbox moeten zien

<figure>
  <img src="/media/screenshot/oh_inbox.png" alt="Inbox with EMS-ESP discovered Things" />
  <figcaption>Inbox met door EMS-ESP ontdekte zaken</figcaption>
</figure>

Nadat je de `Things` hebt toegevoegd, kun je alle `Channels` zien die beschikbaar zijn voor het betreffende apparaat en die je in EMS-ESP voor MQTT hebt ingeschakeld.

<figure>
  <img src="/media/screenshot/oh_ex_thermostat.png" alt="Channels of a thermostat Thing" />
  <figcaption>Kanalen van een thermostaat Thing</figcaption>
</figure>

De binding ondersteunt ook de klimaatgegevens van je thermostaat, met kanalen voor de modus, de huidige temperatuur en de ingestelde temperatuur.

## MQTT-koppeling

EMS-ESP biedt alle informatie aan via het basispad [**MQTT**](Commands#mqtt) `ems-esp/` met behulp van onderwerpen en payloads die kunnen worden toegewezen aan `Generic MQTT Things` en aanverwante `Channels`.

openHAB biedt verschillende soorten configuratiemodellen om nieuwe apparaten toe te voegen

- Op bestanden gebaseerd
- UI-gestuurd (kan worden gecombineerd)
  - op YAML gebaseerd (code-editor)
  - Menus met gebruikersinterfacebegeleiding

### Installatie \{#installation-1\}

Je moet de [MQTT Binding](https://www.openhab.org/addons/bindings/mqtt/) installeren als client voor een MQTT-broker en de [JSONPath Transformation Service](https://www.openhab.org/addons/transformations/jsonpath/) om de specifieke kanalen te selecteren in de meegeleverde JSON-structuur van EMS-ESP.

### Op bestanden gebaseerde aanpak

#### Algemeen MQTT-apparaat

Het is mogelijk om voor elk apparaat een afzonderlijk `Generic MQTT Thing`-document aan te maken, of alles in één enkel document. Hieronder volgt een voorbeeld dat u kunt aanpassen aan uw specifieke opstelling en wensen. Het is gebruikelijk om een apart topic te hebben dat wordt gebruikt om gegevens terug te sturen naar de broker. `stateTopic` geeft de status van het apparaat weer en `commandTopic` wordt gebruikt om een waarde in te stellen. Alle relevante informatie over het topic waarnaar u een commando moet sturen, vindt u in de [**Commands**](Commands#mqtt).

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
In deze voorbeelden worden de standaardformaten van EMS-ESP gebruikt: `on` en `off` voor on/off-waarden, en tekst zoals `2 kW` voor lijsten. Als u **Booleaanse indeling API/MQTT** of **Enum-indeling API/MQTT** hebt gewijzigd in **Instellingen > Toepassing**, gebruik dan in plaats daarvan die waarden. De opties in een lijst kunnen per apparaat verschillen. Raadpleeg [All Entities](All-Entities) voor meer informatie.
:::

#### Artikelen

Het is inderdaad zinvol om de `autoupdate`-functie te gebruiken. In plaats van de verwachte waarde te gebruiken die voortvloeit uit de wijziging van het item, wacht openHAB op een update van EMS-ESP via MQTT.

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

#### Sitemap (optioneel)

```python title="sitemaps/home.sitemap"
Frame label="Heating" {
    Switch item=EMS_s_pvcooling
    Slider item=EMS_n_pvraiseheat
    Selection item=EMS_maxheatheat
}
```

<figure>
  <img src="/media/screenshot/oh_sitemap.png" alt="Example Sitemap (items depend on heating system)" />
  <figcaption>Voorbeeld van een sitemap (de items zijn afhankelijk van het verwarmingssysteem)</figcaption>
</figure>

### Op de gebruikersinterface gebaseerde aanpak

Het is ook mogelijk om de gebruikersinterface van openHAB en de ingebouwde code-editor te gebruiken om de integratie van EMS-ESP te realiseren. Hiervoor moeten verschillende stappen achtereenvolgens worden uitgevoerd.

1. Maak een MQTT-broker aan via (Things -> (+)-pictogram -> MQTT-koppeling -> MQTT-broker)
2. Bewerk de aangemaakte MQTT-broker en plak de onderstaande code. Pas de attributen waar nodig aan of wijzig ze in de gebruikersinterface. (Things -> -Je aangemaakte MQTT-broker- -> tabblad Code)

#### MQTT-broker & generiek MQTT-apparaat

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

1. Maak een `Generic MQTT Thing` aan (Things -> (+)-pictogram -> MQTT-koppeling -> Generieke MQTT-thing)
2. Bewerk het aangemaakte `Generic MQTT Thing`-bestand en plak de onderstaande code erin. Pas de attributen waar nodig aan of wijzig ze via de gebruikersinterface. (Things -> -Je aangemaakte generieke MQTT-thing- -> tabblad Code)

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

#### Artikelen

Selecteer in het overzicht ‘Dingen’ de door jou aangemaakte `Thing` en selecteer vervolgens `Channels`. In de lijst met kanalen kun je op ‘Gebruik de `Add Link to Item`’ klikken en een item aanmaken.

## Fouten

- Het kan voorkomen dat MQTT altijd de huidige status als waarde verstuurt in plaats van de nieuwe. Een mogelijke oplossing is om de openHAB-service opnieuw te starten en te controleren of je een itemdimensie hebt. Als dat het geval is, verwijder dan de dimensie.
- Er is momenteel geen manier om de status van de `Thing` weer te geven zonder een regel te gebruiken
