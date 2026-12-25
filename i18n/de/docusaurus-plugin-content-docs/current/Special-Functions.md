---
id: Special-Functions
title: Special Functions
description: Learn about EMS-ESP special features including shower timer, energy measurement, and calculated entities
---

# Sonderfunktionen

Einige Größen werden von EMS-ESP berechnet und nicht vom EMS-Bus ausgelesen.

`boiler/heatingactive` und `boiler/tapwateractive` werden anhand der Einstellungen für den Brenner und valve/pump berechnet. Der Dusch-Timer und die Energiemessung nutzen diese Werte. EMS-ESP veröffentlicht sie außerdem in den MQTT-Themen `heating_active` und `tapwater_active`.

:::tip[Hinweis]
Beide Entitäten können nur auf Systemen ohne Pufferspeicher verwendet werden.
Wenn Sie zu Hause ein System mit Pufferspeicher haben, werden sie höchstwahrscheinlich nicht wie erwartet funktionieren.
:::

## Dusch-Timer

Misst, wie lange das Warmwasser läuft, wenn der Brenner eingeschaltet ist. Dies funktioniert nur bei Systemen, die das Wasser während des Durchflusses erwärmen. Bei Systemen mit Warmwasserspeicher entspricht die Zeit immer der Aufheizzeit des Speichers.

Aktivieren Sie **Dusch-Timer aktivieren** unter **Einstellungen > Anwendung**. Wenn das Wasser länger als die **Wartezeit** (standardmäßig 180 Sekunden) läuft, wird dies als Dusche gewertet. Eine Pause von bis zu 15 Sekunden beendet die Dusche nicht. EMS-ESP veröffentlicht:

- `shower_active`: ob jemand gerade duscht
- `shower_data`: das `duration` in wenigen Sekunden, nach dem Duschen

**„Enable Shower Alert“** fügt eine Warnung hinzu, wenn das Duschen zu lange dauert: einen kalten Wasserstrahl, standardmäßig 10 Sekunden lang, der standardmäßig nach 7 Minuten einsetzt. Sie können diesen Alarm auch selbst während des Duschens mit dem Befehl `boiler/coldshot` auslösen. Dazu versetzt EMS-ESP den Warmwasserbereiter mithilfe der Entität `boiler/dhw/tapactivated` in den Testmodus, wobei der Brenner ausgeschaltet ist. Da dies möglicherweise nicht bei allen Warmwasserbereitern funktioniert, sollten Sie diese Funktion mit Vorsicht verwenden.

## Zwangsweise Ausschaltung der Heizung \{#force-heating-off\}

Manche Nutzer steuern den Heizkessel ohne Thermostat und möchten ihn ausschalten, sobald eine gewünschte Temperatur erreicht ist. Das Senden von `boiler/selflowtemp 0` an den Heizkessel muss jede Minute wiederholt werden, da der Heizkessel sonst auf die am Bedienfeld gewählte Temperatur zurückfällt.

Die Funktion `boiler/heatingoff` wiederholt diesen Befehl jede Minute, sodass die Heizung ausgeschaltet bleibt. Um sie bei jedem Start von EMS-ESP einzuschalten, verwenden Sie die Option **„Heizkessel starten, Zwangsheizung ausgeschaltet“** unter **„Einstellungen > Anwendung“**.

## Einstellung der Vorlauftemperatur ohne Thermostat

`boiler/selflowtemp` wird als normaler Thermostat-Sollwert an den Heizkessel gesendet. Wie der Heizkessel darauf reagiert, hängt von seiner Firmware ab und davon, ob die integrierte Wetterkompensation (`boiler/curveon`) aktiviert ist. Ein Buderus GB172i (EMS 1.0, Außensensor am Heizkessel, kein Thermostat) verhält sich beispielsweise wie folgt ([#3447](https://github.com/emsesp/EMS-ESP32/discussions/3447)):

| `curveon` | `selflowtemp` | Ergebnis |
| --------- | ------------- | ------ |
| aus | beliebiger Wert | Wird ignoriert. Der Heizkessel läuft bei `heatingtemp` |
| auf | oberhalb des Kurvenwerts | Akzeptiert, bis zu `heatingtemp` |
| bei | unterhalb des Kurvenwerts | Wird ignoriert. Der Kessel behält seinen Kurvenwert bei |

Wenn die Kurve aktiviert ist, verwendet der Heizkessel den höheren Wert aus seiner eigenen Kurve und `selflowtemp`. Sie können dies nutzen, um die Kurve als Untergrenze einige Grad unter Ihrem Zielwert festzulegen und den tatsächlichen Zielwert über `selflowtemp` zu übermitteln, beispielsweise von Home Assistant. Dazu sind während des Normalbetriebs keine Schreibzugriffe auf die Einstellungen des Heizkessels erforderlich.

:::warning[Kein Timeout]
Bei diesem Heizkessel tritt kein Timeout auf. Der letzte Wert bleibt aktiv, bis der Heizkessel seine Kurve neu berechnet, beispielsweise wenn sich ein Kurvenparameter oder die Außentemperatur ändert. Wenn EMS-ESP oder Ihre Hausautomation keine Signale mehr senden, kann der Heizkessel noch lange Zeit mit dem letzten Wert weiterheizen. Andere Heizkessel greifen nach etwa einer Minute auf die Einstellung am Bedienfeld zurück (siehe „Heizung zwangsweise ausschalten“ oben). Prüfen Sie daher, wie sich Ihr Heizkessel verhält, bevor Sie sich auf eine der beiden Möglichkeiten verlassen.
:::

## Energiemessung

Bei Gas- und Ölbrennern misst Bosch den Energieverbrauch nicht. EMS-ESP berechnet den Verbrauch jedes Kessels anhand der Brennermodulation und der Nennleistung des Kessels. Bei einigen Gaskesseln ist die Nennleistung gespeichert, bei anderen nicht.
Zudem ist die gespeicherte Leistung nicht immer korrekt, da ein Kessel desselben Typs mit unterschiedlichen Brennern ausgestattet sein oder dessen Brenner um air/nozzle angepasst sein können.
In diesen Fällen kann die Nennleistung `boiler/nompower` geändert und in EMS-ESP gespeichert werden. Überprüfen Sie die Einstellung, bevor Sie die Energiewerte verwenden. Wenn `nompower` 0 ist, bleibt die berechnete Energie bei 0.

Diese Berechnung wird bei Wärmepumpen nicht angewendet.

## Fernbedienbare Thermostate \{#remote-thermostats\}

Moderne Thermostate können anhand der Außentemperatur die geeignete Vorlauftemperatur des Heizkessels berechnen. Ein einzelner Thermostat, der im Heizkessel angebracht ist, kann dies für verschiedene Heizkreise leisten, allerdings ist dieses Verfahren langsam und ungenau. Wenn ein Raumthermostat misst, dass die tatsächliche Temperatur deutlich niedriger ist, sollte er die Vorlauftemperatur auf einen deutlich höheren Wert anheben, bis die richtige Temperatur erreicht ist. Dies wird als „außentemperaturgesteuert“ mit „Raumeinfluss“ bezeichnet und erfordert in der Regel einen physischen Fernthermostat im Raum. EMS-ESP kann einen solchen Fernthermostaten simulieren. Dies geschieht durch die Einstellung des Steuergeräts (`thermostat/hc<x>/control`) des Master-Thermostats und die Übertragung der gemessenen Raumtemperatur sowie optional der Luftfeuchtigkeit über `thermostat/hc<x>/remotetemp` und `thermostat/hc<x>/remotehum`. Die Werte werden dann an den Master-Thermostat weitergeleitet.

Der Hauptthermostat legt fest, welche Fernbedienungen der EMS-ESP simulieren kann:

| Hauptthermostat | Werte für `control` | Luftfeuchtigkeit |
| --- | --- | --- |
| RC30, RC35 | `RC20` | - |
| RC100, RC200, RC300, RC310 | `RC100`, `RC200`, `RC100H` | `RC100H` |
| BC400 | `RC100`, `RC100H`, `RC120RF`, `RC220` (als RT800 simuliert) | `RC100H`, `RC120RF`, `RC220` |
| UI800 | `CR10`, `CR10H`, `CR20RF`, `RT800` | `CR10H`, `CR20RF`, `RT800` |
| Junkers/Bosch FW120 und ähnliche | `FB10`, `FB100` | - |

Dies gilt für die Heizkreise 1 bis 4, jedoch nicht, wenn die Option **„Nur-Lese-Modus aktivieren“** aktiviert ist.

Um die Funktion „Fernbedienung für den Thermostat“ zu aktivieren, gehen Sie wie folgt vor:

1. Stellen Sie `thermostat/hc<x>/control` (Steuergerät in der WebUI) auf den Fernthermostat ein, den Sie simulieren möchten.
2. Senden Sie die gemessene Raumtemperatur an `thermostat/hc<x>/remotetemp`. Falls das Fernbedienungsgerät dies unterstützt, können Sie auch die Luftfeuchtigkeit an `thermostat/hc<x>/remotehum` senden.
3. Senden Sie die Temperatur weiterhin, damit der Hauptthermostat stets den aktuellen Wert erhält.

EMS-ESP sucht nach dem Hauptthermostat und legt einen neuen Thermostat mit Entitäten für die Raumtemperatur und optional für die Luftfeuchtigkeit an. Diese Werte werden automatisch aktualisiert und mit dem Hauptthermostat synchronisiert.

Um die Funktion zu beenden, gehen Sie wie folgt vor:

- `thermostat/hc<x>/remotetemp` mit dem Wert `-1` senden
- `thermostat/hc<x>/control` wieder auf den vorherigen Wert zurücksetzen

Der Fernthermostat bleibt im Dashboard des EMS-ESP-Geräts erhalten, weist jedoch keine Entitäten auf. Von 3.10.0 `remotetemp` wird `-1` angezeigt, wenn der Fernthermostat ausgeschaltet ist.

### Wenn keine neuen Temperaturwerte eingehen

Standardmäßig verwendet EMS-ESP weiterhin die letzte Temperatur, auch wenn Ihr Sensor oder Ihre Hausautomation bereits vor Stunden aufgehört hat, Daten zu senden. Um dies zu verhindern, aktivieren Sie die Option **„Fernsteuerung bei fehlender Raumtemperatur deaktivieren“** unter **Einstellungen > Anwendung**. EMS-ESP stoppt dann die Fernsteuerung, wenn innerhalb des **Zeitlimits für die Fernsteuerung** kein neuer `remotetemp`-Befehl eintrifft. Ab 3.10.0 wird das Zeitlimit in Minuten angegeben, standardmäßig beträgt es 5.

Ab 3.10.0 nimmt die Fernbedienung nach einem Neustart von EMS-ESP den Betrieb mit den zuletzt eingestellten Werten wieder auf. Wenn innerhalb von 5 Minuten kein neues `remotetemp` eintrifft, wird der Betrieb beendet, unabhängig davon, ob die oben genannte Einstellung aktiviert oder deaktiviert ist. Nach einem Stromausfall oder einem Werksreset gehen die zuletzt eingestellten Werte verloren.

Wenn die Fernbedienung auf diese Weise stoppt, ändert sich `remotetemp` zu `-1`. Das kannst du im [Scheduler](Scheduler) verwenden, zum Beispiel mit der Bedingung `thermostat/hc1/remotetemp < 0`.

:::tip[Anmerkungen]

- Wenn `control` auf einen Fernthermostat eingestellt ist und der erste Temperaturwert für `remotetemp` nicht innerhalb einer Minute gesendet wird, zeigt der Hauptthermostat wahrscheinlich eine Fehlermeldung an.
- Die Fernbedienungsfunktion des Thermostats funktioniert nur, wenn ein Hauptthermostat vorhanden ist, das die Fernbedienung unterstützt, und keine anderen Fernbedienungen für diesen Heizkreis aktiv sind.
- Alle EMS-Geräte verfügen über eindeutige Geräte-IDs. Ist also ein Fernthermostat vorhanden, kann diese Geräte-ID nicht zur Emulation verwendet werden.
- Außerdem können Sie nicht zwei physische Fernbedienungen an einen Heizkreis anschließen.
- Zur Emulation eines Fernbedienungsthermostats wird ein Protokoll eines echten Thermostats benötigt, um die richtigen Befehle zu kopieren. Falls dies nicht funktioniert, probieren Sie eine andere Fernbedienungsoption aus. Sollte keine davon funktionieren, können Sie diese Funktion leider nicht nutzen.
  :::

:::warning[Haftungsausschluss]
Durch die Fernsteuerung der Luftfeuchtigkeit können Sie eine Wärmepumpe so einstellen, dass sie auch dann mit dem Kühlen beginnt, wenn die Temperatur unter dem tatsächlichen Taupunkt liegt. Dies kann zu Kondenswasserbildung an Rohrleitungen und auf dem Boden führen und in der Folge Schäden am System verursachen. Die Nutzung erfolgt auf eigene Gefahr!
:::

### Temperatureinstellungen für die Zeitplanung

Der [Scheduler](Scheduler) kann die Werte für Sie an den Fernthermostat senden. Um beispielsweise einen an EMS-ESP angeschlossenen Temperatursensor zu verwenden, fügen Sie zunächst unter **Module > Befehle** einen Befehl hinzu:

| Feld | Wert | Anmerkungen |
| --- | --- | --- |
| Name | `room_temp` | Sie wählen diesen Befehl im Zeitplan aus |
| Befehl | `thermostat/hc1/remotetemp` | Für Heizkreis 1 |
| Wert | `temperaturesensor/<id or name>` | Der Sensor, der die Raumtemperatur misst |

Fügen Sie anschließend unter **Module > Zeitplaner** einen Zeitplan hinzu:

| Feld | Wert | Anmerkungen |
| --- | --- | --- |
| Typ | **Timer** | |
| Timer | `00:01` | Sendet den Wert jede Minute |
| Befehl | `room_temp` | Der soeben von Ihnen erstellte Befehl |
| Name | `room_temp` | Mit diesem Namen können Sie den Zeitplan aktivieren und deaktivieren; sein Status wird über MQTT veröffentlicht |
| Aktiv | ein | |

Für die Luftfeuchtigkeit fügen Sie einen zweiten „Command“ für `thermostat/hc1/remotehum` sowie einen Zeitplan hinzu, nach dem dieser ausgeführt wird.

:::warning[Nicht 00:00 verwenden]
Ein Timer von `00:00` läuft nur einmal, etwa eine Minute nach dem Start von EMS-ESP. Der Fernthermostat hält dann diese eine Temperatur aufrecht und passt sich nicht an die Raumtemperatur an.
:::

## Verwendung der Message-API für erweiterte Logikfunktionen

Sie können den System-API-Endpunkt `message` verwenden, um eine Nachricht an das Protokoll und an MQTT zu senden; die Nachricht kann jedoch auch komplexe Logik enthalten, ähnlich wie im Scheduler. Beispielsweise das Senden von

```sh
curl -X POST \
    -H "Authorization: Bearer ${emsesp_token}" \
    -H "Content-Type: application/json" \
    -d '{"value":"system/settings/locale"}' \
    ${emsesp_url}/api/system/message
```

Und Beispiele, bei denen der Wert durch Folgendes ersetzt wird:

- `(custom/test_seltemp - boiler/flowtempoffset) * 2.8 + 5`
- `"boiler/storagetemp2 == null ? 'no' : 'yes'"`
