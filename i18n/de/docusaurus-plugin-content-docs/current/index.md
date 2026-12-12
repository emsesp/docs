---
id: index
title: EMS-ESP - ESP32 Firmware for EMS Heating Systems
description: Open-Source-Firmware für den Espressif ESP32, die mit EMS-Heizungen von Bosch, Buderus, Nefit, Junkers, Worcester und weiteren Herstellern spricht. Steuern Sie die Heizung mit Home Assistant, MQTT und Modbus.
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
    <p className="home-kicker">Open-Source-Firmware für den ESP32</p>
    <h1 className="home-title">Ein Bildschirm für die ganze Heizung.</h1>
    <p>EMS-ESP ist die Firmware, die mit einer Bosch-EMS-Heizung spricht und sie Ihnen in die Hand gibt. Jeden Heizkreis lesen, einen Sollwert ändern, die Woche planen und dieselben Werte an Home Assistant, MQTT und Modbus geben.</p>
    <div className="home-actions">
      <Link className="home-btn home-btn--primary" to="https://demo.emsesp.org">Live-Demo öffnen</Link>
      <Link className="home-btn home-btn--quiet" to="/Getting-Started">Loslegen</Link>
    </div>
    <p className="home-brands">Bosch, Buderus, Nefit, Junkers, Worcester, Sieger, elm.leblanc, iVT</p>
  </div>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_dashboard.png"
      alt="EMS-ESP Home mit Heizkreisen, Warmwasser, Abwesenheit und dem Kessel"
      width="1280"
      height="800"
    />
    <figcaption>Home. Eine Karte verschieben, eine ausblenden oder denselben Wert über das Menü öffnen.</figcaption>
  </figure>
</div>

<section className="home-stages" aria-label="Vom Bus ins Haus">
  <div>
    <span className="home-num">01</span>
    <h2>Ein Gateway</h2>
    <p>EMS, EMS+, EMS2 und Heatronic 3 und 4, auf einem ESP32. BBQKees Electronics liefert das Gateway, das den Bus mit dem Board verbindet, fertig zum Flashen.</p>
  </div>
  <div>
    <span className="home-num">02</span>
    <h2>Die Geräte</h2>
    <p>Über 130 Kessel, Thermostate, Wärmepumpen, Mischer, Solarmodule und Lüftungsgeräte. Jede Entität hat einen Namen und einen Wert zum Lesen, und die meisten lassen sich auch schreiben.</p>
  </div>
  <div>
    <span className="home-num">03</span>
    <h2>Das Haus</h2>
    <p>Home Assistant findet sie von selbst. MQTT, Modbus, Prometheus und die API tragen dieselben Werte in alles andere, was Sie betreiben.</p>
  </div>
</section>

<section className="home-split">
  <div>
    <h2>Jede Entität, die das Gerät hergibt.</h2>
    <p>Suchen, als Favorit markieren, exportieren oder umbenennen. Ein Buderus-Kessel und ein Nefit-Thermostat stehen in einer Liste, jeder Wert bereit zum Lesen oder Setzen.</p>
  </div>
  <figure className="home-shot">
    <img
      src="/media/screenshot/web_devices.png"
      alt="EMS-ESP Geräte, mit einem ausgewählten Buderus GB125 und seinen Entitäten"
      width="1280"
      height="800"
    />
    <figcaption>Geräte. Produkt, Version und die Entitäten, die Sie beobachten.</figcaption>
  </figure>
</section>

<section className="home-split home-split--flip">
  <div>
    <h2>Home Assistant kennt die Namen schon.</h2>
    <p>Discovery einschalten, und Kessel, Thermostat und Sensoren erscheinen als Entitäten für Ihr Dashboard. openHAB, Domoticz, IOBroker, Loxone und openWB nutzen dieselben MQTT-Topics.</p>
  </div>
  <figure className="home-shot">
    <div className="home-shot__frame">
      <img
        src="/media/screenshot/ha.png"
        alt="Ein Home-Assistant-Dashboard, gespeist von EMS-ESP, mit Kessel, Thermostat und Dusche"
        width="1033"
        height="1097"
      />
    </div>
    <figcaption>Home Assistant, gespeist von EMS-ESP.</figcaption>
  </figure>
</section>

<section className="home-block">
  <h2>Was Sie damit machen können</h2>
  <div className="home-index">
    <div>
      <strong>Das ganze System sehen.</strong> Außentemperatur, jeder Heizkreis, Warmwasser, die Wärmepumpe, Solar, Lüftung und die Woche. Die Karten anordnen oder ausblenden, was Sie nie ansehen.
    </div>
    <div>
      <strong>Im Browser ändern.</strong> Raum-Sollwert, Betriebsart, Vorlauftemperatur, eine Einmalladung, Abwesenheit und Ferien.
    </div>
    <div>
      <strong>Auf dem Gerät automatisieren.</strong> Der Scheduler startet, wenn sich ein Wert ändert oder die Uhr es sagt. Alerts beobachten einen Schwellwert. Profile schreiben einen ganzen Satz Einstellungen auf einmal. Spot Price folgt dem Day-Ahead-Markt.
    </div>
    <div>
      <strong>Erweitern.</strong> Temperatur- und Analogfühler an den ESP32-Pins stehen neben den EMS-Geräten. Eigene Entitäten anlegen, alles umbenennen und über die Weboberfläche, die Konsole oder die API steuern.
    </div>
    <div className="home-langs">
      <strong>Vierzehn Sprachen.</strong> Englisch, Bulgarisch, Tschechisch, Deutsch, Französisch, Ungarisch, Italienisch, Niederländisch, Norwegisch, Polnisch, Slowakisch, Schwedisch, Türkisch und Chinesisch.
    </div>
  </div>
</section>

<section className="home-block">
  <h2>Firmware</h2>
  <LatestReleases />
  <h2>Live-Demo</h2>
  <p>Die Live-Demo liegt auf <a href="https://demo.emsesp.org">demo.emsesp.org</a>. Wählen Sie auf der Anmeldeseite eine Sprache und melden Sie sich mit einem beliebigen Benutzernamen und Passwort an. Die Werte dort sind ein Beispiel.</p>
  <p>Die Installation steht in der <Link to="/Getting-Started">Anleitung zum Start</Link>. Fragen gehen an die <Link to="/Support">Support-Seite</Link>, die Community ist auf <a href="https://discord.gg/GP9DPSgeJq">Discord</a>.</p>
</section>
