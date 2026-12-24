---
id: Spot-Price
title: Spot Price
description: Day-ahead electricity prices that pick a Profile from ordered scenarios
---

# Kassakurs

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

„Spot Price“ ruft die Day-Ahead-Strompreise für eine Gebotszone ab, wählt dann bei jedem lokalen Stundenwechsel das erste passende **Szenario** aus und wendet ein [Profile](Profiles) an. Es schreibt niemals ad hoc Entitäten. Im optionalen **Shadow-Modus** wird nur das siegreiche Szenario protokolliert.

Eingeführt in **3.10.0**. Nützlich für Wärmepumpen und andere elektrische Heizungen; bei reinen Gasinstallationen kann dieser Punkt weggelassen werden.

## Verfügbarkeit

- **Standardmäßig deaktiviert** — unter „Module“ → „Spotpreis“ aktivieren
- Bei den meisten **4 MB**-Firmware-Versionen fehlt diese Funktion (`NO_EMSESP_FEATURE_PRICE`); bei 16-MB-/PSRAM-Boards ist sie enthalten
- Benötigt Netzwerkzugang zum Kursanbieter und eine funktionierende Uhr (NTP)

## Einstellungen

Öffnen Sie **Module → Spotpreis** (nur für Administratoren).

| Einstellung | Bedeutung |
| ------- | ------- |
| Spotpreis aktivieren | Hauptschalter |
| Region | Gebotszone, zum Beispiel `NL`, `SE3`, `DE-LU` |
| Mehrwertsteuersatz (in %) | Wird zum Anbieterpreis hinzugerechnet |
| Aufschlag (pro kWh) | Aufschlag nach Mehrwertsteuer |
| Anbieter | `energy-charts` ([energy-charts API](https://api.energy-charts.info)) |
| Schattenmodus | Das erfolgreiche Szenario protokollieren, ohne ein Profil anzuwenden |

Die Preise werden als **EUR/kWh** angezeigt (MWh des Anbieters ÷ 1000, zzgl. Mehrwertsteuer und Aufschlag). Zonen, die **15-Minuten-**Preise (bis zu 96 Punkte) veröffentlichen, werden automatisch **auf 24 Stunden gemittelt**.

Ältere Einstellungen, die noch die Bezeichnung `energy_charts` tragen, werden beim Laden in `energy-charts` umbenannt.

## Szenarien

Geordnete Regeln (bis zu **10**). Zum Stundenwechsel gewinnt das erste passende aktive Szenario, und dessen Profil wird angewendet. Der gleiche Gewinner wie in der letzten Stunde wird nicht erneut angewendet.

Jedes Szenario kann Folgendes nutzen:

- Preis unter / über (EUR/kWh inkl. MwSt. und Aufschlag)
- % über bzw. unter dem Tagesdurchschnitt
- Zu den Zeiten mit den wenigsten bzw. den meisten N Stunden des Tages
- Tagesmaske (immer / werktags / am Wochenende) und Stundenmaske
- Bis zu **4** Komfortbedingungen (Einheit + Operator + Wert), zum Beispiel Raumtemperatur ≥ 18 °C

Behalten Sie ein abschließendes **Basis**-Szenario als Auffanglösung bei, damit für jede Stunde ein Profil vorhanden ist.

**„Preview Today“** zeigt an, welches Szenario in jeder Stunde gewinnen würde, ohne dass Schreibvorgänge stattfinden. **„Run“** führt die Auswertung sofort durch; im Schattenmodus werden Schreibvorgänge weiterhin blockiert, es sei denn, Sie erzwingen die Anwendung über die Benutzeroberfläche, sofern dies dort angeboten wird.

## MQTT

Veröffentlicht ein kompaktes `price_data`-Thema (aktuell, durchschnittlich, min/max, Rang, Status, letztes Szenario und zugehörige Felder).

:::info[Home Assistant]
Die Sensorerkennung für Spot Price ist **noch nicht** implementiert. Sie können MQTT-Sensoren weiterhin manuell über `price_data` erstellen.
:::

## Typische Konfiguration

1. Erstellen Sie [Profiles](Profiles) für den teuren, günstigen und normalen Betrieb (z. B. niedrigere Raum-Sollwerte bei hohen Preisen)
2. Fügen Sie Szenarien hinzu, beginnend mit den spezifischsten bis hin zu den am wenigsten spezifischen, und schließen Sie mit einem Basisprofil ab.
3. Aktivieren Sie „Spotpreis“, legen Sie Ihre Region fest, lassen Sie den Schattenmodus einen Tag lang aktiviert und überprüfen Sie das Protokoll bzw. die Vorschau.
4. Deaktivieren Sie den Schattenmodus, wenn Sie der Zuordnung vertrauen

## Tipps

- Sie sind für den Komfort verantwortlich; bei einem fehlgeschlagenen Abruf bleiben die Einstellungen unverändert
- Der Spotpreis ist nur bei stündlich schwankenden Stromkosten sinnvoll
- Kombinieren Sie diese Funktion mit Benachrichtigungen, wenn Sie benachrichtigt werden möchten, wenn ein preisgesteuertes Profil das Haus zu kalt lässt
