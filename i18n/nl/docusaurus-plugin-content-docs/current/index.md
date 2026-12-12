---
id: index
title: EMS-ESP - ESP32 Firmware for EMS Heating Systems
description: Open-sourcefirmware voor de Espressif ESP32 die praat met EMS-verwarming van Bosch, Buderus, Nefit, Junkers, Worcester en meer. Bedien de verwarming met Home Assistant, MQTT en Modbus.
keywords:
  - EMS-ESP
  - ESP32 heating control
  - Bosch EMS
  - Buderus integration
  - Nefit thermostat
  - Junkers heating
  - Worcester boiler
  - Home Assistant heating
  - MQTT thermostat
  - smart heating
  - home automation
  - IoT heating
hide_table_of_contents: true
hide_title: true
sidebar_class_name: hidden
pagination_prev: null
pagination_next: null
image: /media/screenshot/web_dashboard.png
---

import Link from '@docusaurus/Link';
import LatestReleases from '@site/src/components/LatestReleases';

<div className="home-hero">
  <div className="home-hero__copy">
    <p className="home-kicker">Open-sourcefirmware voor de ESP32</p>
    <h1 className="home-title">Eén scherm voor de hele verwarming.</h1>
    <p>EMS-ESP is de firmware die met een Bosch EMS-verwarming praat en die helemaal in uw handen legt. Elke kring lezen, een streefwaarde wijzigen, de week plannen, en dezelfde waarden publiceren naar Home Assistant, MQTT en Modbus.</p>
    <div className="home-actions">
      <Link className="home-btn home-btn--primary" to="https://demo.emsesp.org">Probeer de live demo</Link>
      <Link className="home-btn home-btn--quiet" to="/Getting-Started">Aan de slag</Link>
    </div>
    <p className="home-brands">Bosch, Buderus, Nefit, Junkers, Worcester, Sieger, elm.leblanc, iVT</p>
  </div>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_dashboard.png"
      alt="EMS-ESP Home met verwarmingskringen, warm water, afwezigheid en de ketel"
      width="1280"
      height="800"
    />
    <figcaption>Home. Verplaats een kaart, verberg er een, of open dezelfde waarde via het menu.</figcaption>
  </figure>
</div>

<section className="home-stages" aria-label="Van de bus naar het huis">
  <div>
    <span className="home-num">01</span>
    <h2>Een gateway</h2>
    <p>EMS, EMS+, EMS2 en Heatronic 3 en 4, op één ESP32. BBQKees Electronics levert de gateway die de bus met het board verbindt, klaar om te flashen.</p>
  </div>
  <div>
    <span className="home-num">02</span>
    <h2>De apparaten</h2>
    <p>Meer dan 130 ketels, thermostaten, warmtepompen, mengmodules, zonnecollectoren en ventilatie-units. Elke entiteit heeft een naam en een waarde die u kunt lezen, en de meeste kunt u ook schrijven.</p>
  </div>
  <div>
    <span className="home-num">03</span>
    <h2>Het huis</h2>
    <p>Home Assistant ontdekt ze vanzelf. MQTT, Modbus, Prometheus en de API brengen dezelfde waarden naar al het andere dat u draait.</p>
  </div>
</section>

<section className="home-split">
  <div>
    <h2>Elke entiteit die het apparaat prijsgeeft.</h2>
    <p>Zoeken, als favoriet markeren, exporteren of hernoemen. Een Buderus-ketel en een Nefit-thermostaat staan in één lijst, elke waarde klaar om te lezen of te zetten.</p>
  </div>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_devices.png"
      alt="EMS-ESP Apparaten, met een geselecteerde Buderus GB125 en zijn entiteiten"
      width="1280"
      height="800"
    />
    <figcaption>Apparaten. Product, versie en de entiteiten die u volgt.</figcaption>
  </figure>
</section>

<section className="home-split home-split--flip">
  <div>
    <h2>Home Assistant kent de namen al.</h2>
    <p>Zet discovery aan en de ketel, de thermostaat en de sensoren verschijnen als entiteiten voor uw dashboard. openHAB, Domoticz, IOBroker, Loxone en openWB gebruiken dezelfde MQTT-topics.</p>
  </div>
  <figure className="home-shot">
    <div className="home-shot__frame">
      <img
        src="/media/screenshot/ha.png"
        alt="Een Home Assistant-dashboard gevoed door EMS-ESP, met ketel, thermostaat en douche"
        width="1033"
        height="1097"
      />
    </div>
    <figcaption>Home Assistant, gevoed door EMS-ESP.</figcaption>
  </figure>
</section>

<section className="home-block">
  <h2>Wat u ermee kunt</h2>
  <div className="home-index">
    <div>
      <strong>Het hele systeem zien.</strong> Buitentemperatuur, elke verwarmingskring, warm water, de warmtepomp, zon, ventilatie en de week vooruit. Schik de kaarten, of verberg wat u nooit bekijkt.
    </div>
    <div>
      <strong>Wijzigen vanuit de browser.</strong> Kamertemperatuur, bedrijfstoestand, aanvoertemperatuur, een eenmalige lading, afwezigheid en vakantie.
    </div>
    <div>
      <strong>Automatiseren op het apparaat.</strong> De scheduler start als een waarde verandert of als de klok het zegt. Alerts bewaken een drempel. Profiles schrijven een hele set instellingen in één keer. Spot price volgt de day-aheadmarkt.
    </div>
    <div>
      <strong>Uitbreiden.</strong> Temperatuur- en analoge sensoren op de ESP32-pinnen staan naast de EMS-apparaten. Eigen entiteiten toevoegen, alles hernoemen, en aansturen vanuit de webinterface, de console of de API.
    </div>
    <div className="home-langs">
      <strong>Veertien talen.</strong> Engels, Bulgaars, Tsjechisch, Duits, Frans, Hongaars, Italiaans, Nederlands, Noors, Pools, Slowaaks, Zweeds, Turks en Chinees.
    </div>
  </div>
</section>

<section className="home-block">
  <h2>Firmware</h2>
  <LatestReleases />
  <h2>Live demo</h2>
  <p>De live demo staat op <a href="https://demo.emsesp.org">demo.emsesp.org</a>. Kies een taal op de aanmeldpagina en meld u aan met een willekeurige gebruikersnaam en wachtwoord. De waarden daar zijn een voorbeeld.</p>
  <p>Installeren staat in de <Link to="/Getting-Started">handleiding om te beginnen</Link>. Vragen gaan naar de <Link to="/Support">supportpagina</Link>, en de gemeenschap zit op <a href="https://discord.gg/GP9DPSgeJq">Discord</a>.</p>
</section>
