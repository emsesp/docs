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
  <p className="home-kicker">Offene Firmware für Bosch EMS-Heizungen.</p>
  <h1 className="home-title">Ein Bildschirm für das <span>gesamte</span> Heizsystem.</h1>
  <p className="home-lead">EMS-ESP versteht Bosch EMS. Liest jeden Stromkreis aus, ändert einen Sollwert, speichert den Verlauf auf dem Gateway und übermittelt dieselben Werte an Home Assistant, Modbus und die API.</p>
  <div className="home-actions">
    <Link className="home-btn home-btn--primary" to="https://demo.emsesp.org">Probieren Sie die Live-Demo aus</Link>
    <Link className="home-btn home-btn--quiet" to="/Getting-Started">Erste Schritte</Link>
  </div>
  <p className="home-facts">Open Source · Über 150 Geräte · 14 Sprachen · Bosch EMS</p>
  <p className="home-brands">Bosch, Buderus, Nefit, Junkers, Worcester, Sieger, elm.leblanc, iVT</p>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_home.png"
      alt="EMS-ESP Home, showing heating circuit temperatures, hot water, away dates and the boiler"
      width="1024"
      height="640"
    />
  </figure>
  <p className="home-cloud">Energieverlauf · Wochenprogramm · Fehlercodes · Home Assistant · Modbus · Zeitplaner · Benachrichtigungen · Spotpreis · Signierte Firmware · Rollback · Wiederherstellung</p>
  <p className="home-langs"><strong>Vierzehn Sprachen.</strong> Englisch, Bulgarisch, Tschechisch, Deutsch, Französisch, Ungarisch, Italienisch, Niederländisch, Norwegisch, Polnisch, Slowakisch, Schwedisch, Türkisch und Chinesisch.</p>
</div>

<section className="home-sums" aria-label="Features">
  <div>
    <h2><Link to="/Energy-History">Energieverlauf</Link></h2>
    <p>Tag, Monat und Jahr. Bei einer Wärmepumpe werden Strom, Wärme und der tägliche COP angezeigt. Bei einem Gaskessel werden der Gaszähler oder der berechnete Energieverbrauch sowie die CSV-Datei angezeigt.</p>
  </div>
  <div>
    <h2><Link to="/Weekly-Program">Wochenprogramm</Link></h2>
    <p>Bearbeiten Sie das Programm eines UI800, RC300/RC310 oder BC400 und überschreiben oder stoppen Sie es anschließend über die Heizkreiskarte.</p>
  </div>
  <div>
    <h2><Link to="/faultcode-lookup">Fehlercodes</Link></h2>
    <p>In verständlicher Sprache, mit Ursache und Abhilfe, aus Paketen, die kein Internet benötigen.</p>
  </div>
  <div>
    <h2><Link to="/Home-Assistant">Home Assistant</Link></h2>
    <p>Discovery erfasst den Heizkessel, den Thermostat und die Sensoren und gibt eine Benachrichtigung aus, wenn die Firmware aktualisiert werden kann. Domoticz und openHAB verwenden dieselben MQTT-Themen.</p>
  </div>
  <div>
    <h2><Link to="/Modbus">Modbus</Link></h2>
    <p>Konstante Registernummern und die API.</p>
  </div>
  <div>
    <h2><Link to="/Scheduler">Scheduler</Link></h2>
    <p>Eine Aktion nach Zeitplan.</p>
  </div>
  <div>
    <h2><Link to="/Alerts">Benachrichtigungen</Link></h2>
    <p>Per E-Mail, MQTT oder Webhook.</p>
  </div>
  <div>
    <h2><Link to="/Spot-Price">Spotpreis</Link></h2>
    <p>Aus dem Day-Ahead-Markt.</p>
  </div>
  <div>
    <h2><Link to="/Upgrading">Signierte Firmware</Link></h2>
    <p>Signiert und über den Browser installiert.</p>
  </div>
  <div>
    <h2><Link to="/Upgrading#firmware-rollback">Rollback</Link></h2>
    <p>Falls ein Update nicht beständig ist.</p>
  </div>
  <div>
    <h2><Link to="/Recovery-App">Wiederherstellung</Link></h2>
    <p>Ein Absturzbericht und die Wiederherstellung, wenn das Gerät nicht startet.</p>
  </div>
</section>

Energieverlauf, Wochenprogramm, Fehlercodes, Benachrichtigungen, Spotpreis, signierte Firmware und der Absturz-Dump sind neu in 3.10.0.

<ComingSoon version="3.10.0" />

<section className="home-block">
  <h2>Firmware</h2>
  <LatestReleases />
</section>
