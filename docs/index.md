---
id: index
title: EMS-ESP - ESP32 Firmware for EMS Heating Systems
description: Open-source firmware for the Espressif ESP32 microcontroller that communicates with EMS (Energy Management System) based heating equipment from Bosch, Buderus, Nefit, Junkers, Worcester and more. Control your heating system with Home Assistant, MQTT, and Modbus.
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
    <p className="home-kicker">Open source firmware for the ESP32</p>
    <h1 className="home-title">One screen for the whole heating system.</h1>
    <p>EMS-ESP is the firmware that speaks to a Bosch EMS heating system and puts the whole of it in your hands. Read every circuit, change a target, schedule the week, and publish the same values to Home Assistant, MQTT and Modbus.</p>
    <div className="home-actions">
      <Link className="home-btn home-btn--primary" to="https://demo.emsesp.org">Try the live demo</Link>
      <Link className="home-btn home-btn--quiet" to="/Getting-Started">Get started</Link>
    </div>
    <p className="home-brands">Bosch, Buderus, Nefit, Junkers, Worcester, Sieger, elm.leblanc, iVT</p>
  </div>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_dashboard.png"
      alt="EMS-ESP Home, showing heating circuit temperatures, hot water, away dates and the boiler"
      width="1280"
      height="800"
    />
    <figcaption>Home. Move a card, hide one, or open the same value from the menu.</figcaption>
  </figure>
</div>

<section className="home-stages" aria-label="From the bus to the house">
  <div>
    <span className="home-num">01</span>
    <h2>A gateway</h2>
    <p>EMS, EMS+, EMS2 and Heatronic 3 and 4, on one ESP32. BBQKees Electronics sells the gateway that joins the bus to the board, ready to flash.</p>
  </div>
  <div>
    <span className="home-num">02</span>
    <h2>The devices</h2>
    <p>Over 130 boilers, thermostats, heat pumps, mixers, solar modules and ventilation units. Every entity has a name and a value you can read, and most of them you can write.</p>
  </div>
  <div>
    <span className="home-num">03</span>
    <h2>The house</h2>
    <p>Home Assistant discovers them on its own. MQTT, Modbus, Prometheus and the API carry the same values into anything else you run.</p>
  </div>
</section>

<section className="home-split">
  <div>
    <h2>Every entity the device will give you.</h2>
    <p>Search it, favorite it, export it, or rename it. A Buderus boiler and a Nefit thermostat sit in one list, each value ready to read or set.</p>
  </div>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_devices.png"
      alt="EMS-ESP Devices, with a Buderus GB125 selected and its entities listed"
      width="1280"
      height="800"
    />
    <figcaption>Devices. Product, version, and the entities you chose to watch.</figcaption>
  </figure>
</section>

<section className="home-split home-split--flip">
  <div>
    <h2>Home Assistant already knows the names.</h2>
    <p>Turn on discovery and the boiler, the thermostat and the sensors arrive as entities you can put on a dashboard. openHAB, Domoticz, IOBroker, Loxone and openWB use the same MQTT topics.</p>
  </div>
  <figure className="home-shot">
    <div className="home-shot__frame">
      <img
        src="/media/screenshot/ha.png"
        alt="A Home Assistant dashboard fed by EMS-ESP, with boiler, thermostat and shower cards"
        width="1033"
        height="1097"
      />
    </div>
    <figcaption>Home Assistant, fed by EMS-ESP.</figcaption>
  </figure>
</section>

<section className="home-block">
  <h2>What you can do with it</h2>
  <div className="home-index">
    <div>
      <strong>See the whole system.</strong> Outdoor temperature, every heating circuit, hot water, the heat pump, solar, ventilation and the week ahead. Arrange the cards, or hide the ones you never look at.
    </div>
    <div>
      <strong>Change it from the browser.</strong> Room target, operating mode, flow temperature, a one-time charge, away dates and holidays.
    </div>
    <div>
      <strong>Automate it on the device.</strong> The scheduler fires when a value changes or when the clock says so. Alerts watch a threshold. Profiles write a whole set of settings in one step. Spot price follows the day-ahead market.
    </div>
    <div>
      <strong>Extend it.</strong> Temperature and analog sensors on the ESP32 pins sit beside the EMS devices. Add your own entities, rename anything, and drive it from the web interface, the console, or the API.
    </div>
    <div className="home-langs">
      <strong>Fourteen languages.</strong> English, Bulgarian, Czech, German, French, Hungarian, Italian, Dutch, Norwegian, Polish, Slovak, Swedish, Turkish and Chinese.
    </div>
  </div>
</section>

<section className="home-block">
  <h2>Firmware</h2>
  <LatestReleases />
  <h2>Live demo</h2>
  <p>The live demo is at <a href="https://demo.emsesp.org">demo.emsesp.org</a>. Choose a language on the sign-in page and sign in with any username and password. The values there are an example.</p>
  <p>Installing is covered in the <Link to="/Getting-Started">getting started guide</Link>. Questions go to the <Link to="/Support">support page</Link>, and the community is on <a href="https://discord.gg/GP9DPSgeJq">Discord</a>.</p>
</section>
