---
id: Custom-Entities
title: Custom Entities
description: Add your own entities that read or write values in a specific EMS telegram, or that store your own values
---

# Benutzerdefinierte Entitäten

Mit „Custom Entities“ können Sie EMS-ESP um eigene Entitäten erweitern. Es gibt zwei Arten:

- **Ein Wert aus einem EMS-Telegramm.** Verwenden Sie diese Option, wenn EMS-ESP eine Entität noch nicht unterstützt, oder um zu beobachten, wie sich ein Wert ändert, wenn Sie eine Einstellung an Ihrem EMS-Gerät vornehmen.
- **Ihre eigene Variable.** EMS-ESP speichert den Wert, und Sie können ihn in [Scheduler](Scheduler), [Profile](Profiles) oder einem anderen System verwenden.

Sie finden sie unter **Module > Benutzerdefinierte Entitäten**. Ab 3.10.0 können nur Administratoren sie öffnen und bearbeiten.

## Eine Entität hinzufügen

Klicken Sie auf **Hinzufügen**, füllen Sie die Felder aus und speichern Sie Ihre Änderungen auf der Seite, wenn Sie fertig sind. Um eine ähnliche Entität zu erstellen, öffnen Sie eine bereits vorhandene und klicken Sie auf **Duplizieren**.

Diese Felder sind für jede Entität identisch:

| Feld | Anmerkungen |
| --- | --- |
| Name | Erforderlich. Maximal 19 Buchstaben, Ziffern oder `_`. Jeder Name darf nur einmal verwendet werden |
| Speicher | Woher der Wert stammt, siehe [below](#lagerung) |
| Aus MQTT und API ausschließen | Blendet die Entität in MQTT, Home Assistant, Prometheus, im Dashboard und in der Werteliste in `/api/custom` aus |

### Lagerung

| Speicher | Der Wert | Nach einem Neustart |
| --- | --- | --- |
| **EMS** | Wird aus einem EMS-Telegramm gelesen | Wird erneut gelesen |
| **RAM** | Ist eine eigene Variable | Wird auf den Standardwert zurückgesetzt |
| **NVS** | Ist eine eigene Variable | Wird beibehalten |

`RAM`- und `NVS`-Entitäten verfügen über einen **Standardwert** und eine **Einheit** und können jederzeit geändert werden. Der Wert kann eine Zahl oder ein Text sein. Wenn Sie Änderungen auf dieser Seite speichern, wird der aktuelle Wert einer `RAM`-Entität zum neuen Standardwert. Verwenden Sie `RAM` für Werte, die sich häufig ändern, da der Speicher hinter `NVS` nur eine begrenzte Anzahl von Schreibvorgängen zulässt.

### Felder für EMS-Werte \{#ems\}

| Feld | Anmerkungen |
| --- | --- |
| Geräte-ID | Das Gerät, das das Telegramm sendet, in Hexadezimalzahlen, z. B. `0x08` für den Heizkessel |
| Typ-ID | Der Typ des Telegramms in Hexadezimal, z. B. `0x18` |
| Offset | Die Position des Werts im Telegramm, von 0 bis 255. Das erste Datenbyte ist 0 |
| Wertetyp | Informationen zum Auslesen der Bytes finden Sie unter [below](#types) |
| Faktor | EMS-ESP multipliziert den Wert im Telegramm mit diesem Faktor. Verwenden Sie `0.1`, wenn 215 für 21,5 steht |
| Einheit | Die Einheit der Zahl, z. B. °C |
| Bitmaske | Nur für `BOOL`, in Hexadezimal: Welche Bits des Bytes sollen berücksichtigt werden? Beispielsweise ist `0x01` das niedrigste Bit und `0x80` das höchste |
| Bytes | Nur für `RAW`: die Anzahl der zu lesenden Bytes, von 1 bis 255 |
| Schreibbar | Aktivieren Sie diese Option, um den Wert ändern zu können. Lesen Sie zuerst [Changing a value](#writing) |

### Werttypen \{#types\}

| Typ | Bytes | Werte |
| --- | --- | --- |
| `BOOL` | 1 | Ist gesetzt, wenn mindestens ein Bit der Bitmaske gesetzt ist |
| `INT8` | 1 | -128 bis 127 |
| `UINT8` | 1 | 0 bis 255 |
| `INT16` | 2 | -32768 bis 32767 |
| `UINT16` | 2 | 0 bis 65535 |
| `UINT24` | 3 | 0 bis 16777215 |
| `TIME` | 3 | Entspricht `UINT24` für Zeitangaben und Zeiträume |
| `UINT32` | 4 | Positive Zahlen. Man kann bis zu 16777215 eingeben |
| `RAW` | 1 bis 255 | Die Bytes als Hexadezimaltext, z. B. `01 2A FF` |

Bei Werten, die aus mehr als einem Byte bestehen, steht das höchstwertige Byte an erster Stelle.

## Beispiel: Temperatur ablesen

Dieses Gerät liest die aktuelle Vorlauftemperatur von einem Heizkessel ab, der das Telegramm `0x18` sendet. EMS-ESP kennt diesen Wert bereits als `boiler/curflowtemp`, sodass Sie überprüfen können, ob beide Werte übereinstimmen.

| Feld | Wert |
| --- | --- |
| Name | `my_flowtemp` |
| Speicher | `EMS` |
| Geräte-ID | `0x08` |
| Typ-ID | `0x18` |
| Versatz | `1` |
| Wertetyp | `UINT16` |
| Faktor | `0.1` |
| Einheit | °C |
| Beschreibbar | aus |

EMS-ESP fordert das Telegramm etwa einmal pro Minute selbst an, sofern es dieses nicht bereits liest. Es kann einen Moment dauern, bis der erste Wert angezeigt wird.

## Einen unbekannten Wert ermitteln

Eine neue Wärmepumpe kann beispielsweise Funktionen haben, die EMS-ESP noch nicht kennt. So ermitteln Sie einen solchen Wert:

1. Öffnen Sie die Datei [Console](Console#überwachung-des-ems-datenverkehrs) und verwenden Sie `watch`, um die EMS-Telegramme anzuzeigen.
2. Ändern Sie die Einstellung am Gerät oder dessen Thermostat und achten Sie auf das Telegramm und das Byte, die sich dadurch ändern.
3. Erstellen Sie eine benutzerdefinierte Entität mit dieser Geräte-ID, Typ-ID und diesem Offset. Probieren Sie verschiedene Werte für „Wert“ und „Faktor“ aus, bis der Wert mit dem Gerät übereinstimmt.
4. Bitten Sie darum, dass es zu EMS-ESP hinzugefügt wird, damit es jeder nutzen kann. Unter [Troubleshooting](Troubleshooting#viele-rx-fehler) wird erklärt, was dabei zu beachten ist.

## Verwendung einer Entität

| Wo | Wie |
| --- | --- |
| WebUI | Auf dem Dashboard |
| [API](Commands#abrufen-und-schreiben-von-benutzerdefinierten-entitäten) | `/api/custom` für alle Werte, `/api/custom/<name>` für eine Entität |
| [MQTT](MQTT) | Die Werte werden im Thema `custom_data` veröffentlicht. Senden Sie einen neuen Wert an `custom/<name>` |
| [Console](Console) | `call custom <name> <value>` |
| [Scheduler](Scheduler) | `custom/<name>` als Befehl, in einer Formel oder Bedingung oder als Entität eines „On Change“-Zeitplans |
| [Home Assistant](Home-Assistant) | Bei der MQTT-Erkennung werden die Entitäten dem Gerät „ems-esp Custom Entities“ hinzugefügt |
| [Prometheus](Prometheus) | `/api/custom/metrics` |

Die MQTT-Themen beginnen mit Ihrem Basisthema, das standardmäßig `ems-esp` lautet.

## Einen Wert ändern \{#writing\}

:::warning
Das Schreiben in ein Telegramm, das Sie nicht vollständig verstehen, kann die Funktionsweise Ihres Heizkessels oder Ihrer Wärmepumpe verändern oder zu einer Störung führen. Sie tun dies auf eigene Gefahr. Erstellen Sie die Entität zunächst ohne **Writeable** und überprüfen Sie, ob der Wert korrekt ist.
:::

- **Zahlen:** Geben Sie den Wert so ein, wie Sie ihn sehen. EMS-ESP dividiert ihn durch den Faktor und lehnt Werte ab, die nicht dem Werttyp entsprechen.
- **`BOOL`:** EMS-ESP schreibt das gesamte Byte: die Bitmaske für „Ein“ und `0` für „Aus“. **Die übrigen Bits in diesem Byte werden gelöscht**; verwenden Sie diese Option daher nur, wenn diese Bits nicht anderweitig genutzt werden.
- **`RAW`:** Geben Sie hexadezimale Bytes ein, die durch Leerzeichen oder Kommas getrennt sind, z. B. `01 2A FF`. Es werden mehr Bytes als unter **Bytes** festgelegt abgelehnt.

Nach dem Schreiben liest EMS-ESP den Wert wieder vom Gerät aus. Wird der alte Wert zurückgegeben, hat das Gerät die Änderung nicht akzeptiert.

Viele Geräte speichern Einstellungen in einem Speicher, der nur eine begrenzte Anzahl von Schreibvorgängen zulässt. Lassen Sie nicht zu, dass eine Automatisierung einen solchen Wert ständig ändert.
