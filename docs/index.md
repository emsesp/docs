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
image: /media/screenshot/web_home.png
---

import Link from '@docusaurus/Link';
import LatestReleases, { ComingSoon, StablePill } from '@site/src/components/LatestReleases';

<div className="home-hero">
  <StablePill label="Stable" />
  <p className="home-kicker">Open firmware for Bosch EMS heating.</p>
  <h1 className="home-title">One screen for the <span>whole</span> heating system.</h1>
  <p className="home-lead">EMS-ESP speaks Bosch EMS. Read every circuit, change a target, keep the history on the gateway, and publish the same values to Home Assistant, Modbus and the API.</p>
  <div className="home-actions">
    <Link className="home-btn home-btn--primary" to="https://demo.emsesp.org">Try the live demo</Link>
    <Link className="home-btn home-btn--quiet" to="/Getting-Started">Getting Started</Link>
  </div>
  <p className="home-facts">Open source · Over 150 devices · 14 languages · Bosch EMS</p>
  <p className="home-brands">Bosch, Buderus, Nefit, Junkers, Worcester, Sieger, elm.leblanc, iVT</p>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_home.png"
      alt="EMS-ESP Home, showing heating circuit temperatures, hot water, away dates and the boiler"
      width="1024"
      height="640"
    />
  </figure>
  <p className="home-cloud">Energy history · Weekly program · Fault codes · Home Assistant · Modbus · Scheduler · Alerts · Spot price · Signed firmware · Rollback · Recovery</p>
  <p className="home-langs"><strong>Fourteen languages.</strong> English, Bulgarian, Czech, German, French, Hungarian, Italian, Dutch, Norwegian, Polish, Slovak, Swedish, Turkish and Chinese.</p>
</div>

<section className="home-sums" aria-label="Features">
  <div>
    <h2><Link to="/Energy-History">Energy history</Link></h2>
    <p>Day, month and year. A heat pump shows electricity, heat and daily COP. A gas boiler shows the gas meter or calculated energy, and the CSV.</p>
  </div>
  <div>
    <h2><Link to="/Weekly-Program">Weekly program</Link></h2>
    <p>Edit the program of a UI800, RC300/RC310 or BC400, then override it or stop it from the heating circuit card.</p>
  </div>
  <div>
    <h2><Link to="/faultcode-lookup">Fault codes</Link></h2>
    <p>In plain words, with the cause and the remedy, from packs that need no internet.</p>
  </div>
  <div>
    <h2><Link to="/Home-Assistant">Home Assistant</Link></h2>
    <p>Discovery brings the boiler, the thermostat and the sensors, including a notice when firmware can be updated. Domoticz and openHAB use the same MQTT topics.</p>
  </div>
  <div>
    <h2><Link to="/Modbus">Modbus</Link></h2>
    <p>Register numbers that stay the same, and the API.</p>
  </div>
  <div>
    <h2><Link to="/Scheduler">Scheduler</Link></h2>
    <p>An action on a schedule.</p>
  </div>
  <div>
    <h2><Link to="/Alerts">Alerts</Link></h2>
    <p>By email, MQTT or webhook.</p>
  </div>
  <div>
    <h2><Link to="/Spot-Price">Spot price</Link></h2>
    <p>From the day-ahead market.</p>
  </div>
  <div>
    <h2><Link to="/Upgrading">Signed firmware</Link></h2>
    <p>Signed, and installed from the browser.</p>
  </div>
  <div>
    <h2><Link to="/Upgrading#firmware-rollback">Rollback</Link></h2>
    <p>If an update does not stay up.</p>
  </div>
  <div>
    <h2><Link to="/Recovery-App">Recovery</Link></h2>
    <p>A crash dump, and Recovery when the device will not start.</p>
  </div>
</section>

Energy history, Weekly program, Fault codes, Alerts, Spot price, Signed firmware and the crash dump are new in 3.10.0.

<ComingSoon version="3.10.0" />

<section className="home-block">
  <h2>Firmware</h2>
  <LatestReleases />
</section>
