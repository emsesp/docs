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
  <p className="home-kicker">Open firmware voor Bosch EMS-verwarming.</p>
  <h1 className="home-title">Eén scherm voor het <span>gehele</span> verwarmingssysteem.</h1>
  <p className="home-lead">EMS-ESP communiceert in Bosch EMS. Lees elk circuit uit, wijzig een instelwaarde, bewaar de geschiedenis op de gateway en publiceer dezelfde waarden naar Home Assistant, Modbus en de API.</p>
  <div className="home-actions">
    <Link className="home-btn home-btn--primary" to="https://demo.emsesp.org">Probeer de live demo</Link>
    <Link className="home-btn home-btn--quiet" to="/Getting-Started">Aan de slag</Link>
  </div>
  <p className="home-facts">Open source · Meer dan 150 apparaten · 14 talen · Bosch EMS</p>
  <p className="home-brands">Bosch, Buderus, Nefit, Junkers, Worcester, Sieger, elm.leblanc, iVT</p>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_home.png"
      alt="EMS-ESP Home, showing heating circuit temperatures, hot water, away dates and the boiler"
      width="1024"
      height="640"
    />
  </figure>
  <p className="home-cloud">Energieoverzicht · Wekelijks programma · Foutcodes · Home Assistant · Modbus · Planner · Waarschuwingen · Spotprijs · Ondertekende firmware · Rollback · Herstel</p>
  <p className="home-langs"><strong>Veertien talen.</strong> Engels, Bulgaars, Tsjechisch, Duits, Frans, Hongaars, Italiaans, Nederlands, Noors, Pools, Slowaaks, Zweeds, Turks en Chinees.</p>
</div>

<section className="home-sums" aria-label="Features">
  <div>
    <h2><Link to="/Energy-History">Energieoverzicht</Link></h2>
    <p>Dag, maand en jaar. Een warmtepomp toont elektriciteit, warmte en de dagelijkse COP. Een gasboiler toont de gasmeter of het berekende energieverbruik, en de CSV.</p>
  </div>
  <div>
    <h2><Link to="/Weekly-Program">Wekelijks programma</Link></h2>
    <p>Bewerk het programma van een UI800, RC300/RC310 of BC400, en overschrijf of stop het vervolgens via de verwarmingscircuitkaart.</p>
  </div>
  <div>
    <h2><Link to="/faultcode-lookup">Foutcodes</Link></h2>
    <p>In begrijpelijke taal, met de oorzaak en de oplossing, uit pakketten waarvoor geen internet nodig is.</p>
  </div>
  <div>
    <h2><Link to="/Home-Assistant">Home Assistant</Link></h2>
    <p>Discovery biedt de ketel, de thermostaat en de sensoren, inclusief een melding wanneer de firmware kan worden bijgewerkt. Domoticz en openHAB gebruiken dezelfde MQTT-onderwerpen.</p>
  </div>
  <div>
    <h2><Link to="/Modbus">Modbus</Link></h2>
    <p>Registratienummers die hetzelfde blijven, en de API.</p>
  </div>
  <div>
    <h2><Link to="/Scheduler">Planner</Link></h2>
    <p>Een actie volgens een schema.</p>
  </div>
  <div>
    <h2><Link to="/Alerts">Meldingen</Link></h2>
    <p>Via e-mail, MQTT of webhook.</p>
  </div>
  <div>
    <h2><Link to="/Spot-Price">Spotprijs</Link></h2>
    <p>Van de day-ahead-markt.</p>
  </div>
  <div>
    <h2><Link to="/Upgrading">Ondertekende firmware</Link></h2>
    <p>Ondertekend en geïnstalleerd vanuit de browser.</p>
  </div>
  <div>
    <h2><Link to="/Upgrading#firmware-rollback">Terugzetten</Link></h2>
    <p>Als een update niet blijft werken.</p>
  </div>
  <div>
    <h2><Link to="/Recovery-App">Herstel</Link></h2>
    <p>Een crashdump en herstel wanneer het apparaat niet opstart.</p>
  </div>
</section>

Energieoverzicht, Weekprogramma, Foutcodes, Waarschuwingen, Spotprijs, ondertekende firmware en de crashdump zijn nieuw in 3.10.0.

<ComingSoon version="3.10.0" />

<section className="home-block">
  <h2>Firmware</h2>
  <LatestReleases />
</section>
