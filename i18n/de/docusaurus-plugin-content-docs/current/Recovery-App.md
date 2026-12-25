---
id: Recovery-App
title: Recovery App
description: What the EMS-ESP Recovery App can do, how to install it, and how to connect to it when the gateway does not start
---

# Wiederherstellungs-App

Ab 3.9.0 kann auf Boards mit 16 MB oder 32 MB Flash die EMS-ESP Recovery App installiert werden. Es handelt sich um eine kleine, separate Firmware, die in einem eigenen Bereich des Flash-Speichers (der `boot`-Partition) gespeichert ist, neben den beiden Partitionen, auf denen EMS-ESP liegt (`app0` und `app1`). Falls EMS-ESP nicht mehr startet oder ein Firmware-Update fehlgeschlagen ist, können Sie mit der Recovery-App das Gateway über einen Browser wieder in Betrieb nehmen, ohne es über USB anzuschließen. Die 4-MB-Boards verfügen nicht über genügend Speicherplatz dafür, siehe [Limitations on 4MB boards](Installing#limitations-on-4mb-boards).

EMS-ESP 3.9.0 wird mit der Wiederherstellungs-App 1.0.0 geliefert, und 3.10.0 mit der Wiederherstellungs-App 1.1.0. Für die mit **[3.10.0]** gekennzeichneten Funktionen ist die Recovery-App 1.1.0 erforderlich, siehe [What's new in 3.10.0](#whats-new-in-3100).

## Was es kann

Nach der Anmeldung zeigt die Recovery-App ein Dashboard an, auf dem Sie folgende Möglichkeiten haben:

- **Firmware hochladen**: Installieren Sie eine EMS-ESP-Firmware-Datei `.bin` in einer der EMS-ESP-Partitionen. Standardmäßig wird zunächst eine leere Partition ausgewählt, dann eine, auf der die Firmware nicht gestartet werden konnte, und andernfalls die mit der ältesten Firmware, sodass eine funktionierende Firmware als Ausweichlösung erhalten bleibt. Sie können die Partition auch selbst auswählen. Sie können die `.md5`-Datei auch zunächst hochladen, um die Firmware zu überprüfen.
  - **[3.10.0]** Wie in der Web-Benutzeroberfläche wird ein offizieller Build sofort installiert, während bei einem benutzerdefinierten Build zunächst eine Bestätigung abgefragt wird, siehe [Official and custom builds](Upgrading.md#official-and-custom-builds).
- **Firmware starten**: Neustart mit einer der installierten EMS-ESP-Firmware-Versionen. Die Tabelle zeigt die jeweilige Version und das Installationsdatum an und gibt eine Warnung aus, wenn der Start einer Firmware zuvor fehlgeschlagen ist.
- **Werkseinstellungen wiederherstellen**: Alle EMS-ESP-Einstellungen werden gelöscht. Diese Option wird nicht angezeigt, wenn die Wiederherstellung der Werkseinstellungen in den EMS-ESP-Einstellungen deaktiviert ist.
  - **[3.10.0]** Die gesamte Dateisystempartition und der Absturz-Dump werden ebenfalls gelöscht, sodass alte Passwörter und Schlüssel nicht mehr aus dem Flash-Speicher ausgelesen werden können.
- **[3.10.0] Absturz-Dump**: Laden Sie den Dump des letzten Absturzes herunter oder löschen Sie ihn; siehe [Reporting a crash](Crashes.md#reporting-a-crash). Dieser Abschnitt wird nur angezeigt, wenn ein Dump vorliegt.

Außerdem werden der Grund für die Inbetriebnahme, der Chip, das Netzwerk, mit dem er verbunden ist, sowie die installierten Firmware-Versionen angezeigt.

Die Recovery-App liest lediglich die EMS-ESP-Einstellungen aus, ändert diese jedoch niemals – außer bei einem Werksreset. Sie kann weder ein Dateisystem-Image installieren noch ein Backup wiederherstellen.

## Installation und Aktualisierung

Öffnen Sie **Einstellungen > EMS-ESP-Firmware** (vor der Version 3.10.0: **Einstellungen > Version**) in der EMS-ESP-Weboberfläche. Auf Boards, die dies unterstützen, gibt es eine Zeile **Recovery App** mit der installierten Version oder dem Hinweis „Nicht installiert“. Klicken Sie auf die Schaltfläche „Installieren“, um die neueste Version von GitHub herunterzuladen. **[3.10.0]** Wenn eine neuere Version verfügbar ist, wird diese über dieselbe Schaltfläche aktualisiert, und in der Zeile wird angezeigt, ob es sich bei der installierten Recovery-App um einen offiziellen Build handelt. Sie können die `EMS-ESP-Recovery-<version>-<chip>-16MB[+].bin`-Datei auch über den [release page](https://github.com/emsesp/EMS-ESP32/releases) herunterladen und wie eine normale Firmware hochladen. Die Installation der Recovery-App führt keinen Neustart von EMS-ESP durch und hat keinerlei Auswirkungen auf Ihre Einstellungen oder die installierte EMS-ESP-Firmware.

Die Recovery-App kann nur über EMS-ESP installiert werden, nicht über die Recovery-App selbst.

## Wenn es mit \{#when-it-starts\} beginnt

Die Recovery-App wird gestartet:

- wenn Sie unter **Einstellungen > EMS-ESP-Firmware** auf **„Neustart in die Recovery-App“** klicken
- Nur unter 3.9.x: Wenn Sie die GPIO-Taste etwa 10 Sekunden lang gedrückt halten, sofern der Werksreset in den EMS-ESP-Einstellungen nicht deaktiviert ist. Ab 3.10.0 wird dadurch sofort ein Werksreset durchgeführt.
- automatisch, wenn EMS-ESP nach einem Neustart fünfmal hintereinander abstürzt
- automatisch, wenn eine neu installierte Firmware innerhalb der ersten 2 Minuten abstürzt oder neu startet und keine vorherige Firmware vorhanden ist, auf die zurückgegriffen werden kann; siehe [Firmware rollback](Upgrading.md#firmware-rollback)

## Verbindung herstellen

Die Recovery-App verwendet die von EMS-ESP gespeicherten Netzwerkeinstellungen:

- Die Verbindung erfolgt über Ethernet, sofern dies auf Ihrer Platine eingerichtet ist, andernfalls über WLAN, wobei die statische IP-Adresse verwendet wird, sofern Sie eine festgelegt haben. Rufen Sie die Seite in einem Browser über die übliche IP-Adresse oder `http://<hostname>.local` auf.
- Es wird immer auch ein Zugangspunkt gestartet, der nach Ihrem EMS-ESP-Zugangspunkt benannt ist, wobei `-recovery` hinzugefügt wird, zum Beispiel `ems-esp-recovery`, mit demselben Zugangspunkt-Passwort. Stellen Sie eine Verbindung dazu her und öffnen Sie `http://192.168.4.1` oder die IP-Adresse des Zugangspunkts, die Sie in EMS-ESP festgelegt haben.

Melden Sie sich mit einem bestehenden EMS-ESP-Administrator-Benutzernamen und -Passwort an. Gastbenutzer können sich nicht anmelden. Wenn die Einstellungen nicht gelesen werden können, beispielsweise nach einem Werksreset, verwenden Sie die Werksanmeldung `admin`. In diesem Fall ist ein Werksreset nicht möglich.

**[3.10.0]** Nach mehreren fehlgeschlagenen Anmeldeversuchen fordert die Recovery-App Sie auf, einige Minuten zu warten, bevor Sie es erneut versuchen.

## Zurück zu EMS-ESP

Durch einen Neustart des Gateways oder durch Aus- und Einschalten bleibt es in der Recovery-App. Um den Modus zu verlassen, klicken Sie neben einer funktionierenden EMS-ESP-Firmware auf **Firmware starten** oder laden Sie eine neue Firmware hoch, die nach dem Hochladen gestartet wird.

## Was ist neu in 3.10.0 \{#whats-new-in-3100\}

Die mit EMS-ESP 3.10.0 veröffentlichte Wiederherstellungs-App 1.1.0 bietet folgende zusätzliche Funktionen:

- eine Überprüfung, ob es sich bei der hochgeladenen Firmware um eine offizielle EMS-ESP-Version handelt, mit der Option „Trotzdem installieren“ für eine benutzerdefinierte Version
- der Abschnitt **Crash-Dump** mit der Zusammenfassung des Absturzes und Schaltflächen zum Herunterladen oder Löschen des Dumps
- Unterstützung für die gehashte Passwörter von 3.10.0
- eine Begrenzung der fehlgeschlagenen Anmeldeversuche
- ein Werksreset, bei dem auch die gesamte Dateisystempartition und der Absturz-Dump gelöscht werden
- Firmware-Uploads, die bei einer fehlgeschlagenen Überprüfung niemals bootfähig bleiben

:::warning[Aktualisieren Sie die Wiederherstellungs-App nach dem Upgrade auf 3.10.0]

Ab 3.10.0 speichert EMS-ESP Passwörter in gehashter Form. Die Wiederherstellungs-App 1.0.0 aus 3.9.0 kann diese nicht lesen, sodass Ihr übliches Administratorpasswort dort nicht mehr funktioniert. Nach dem Upgrade von EMS-ESP auf 3.10.0 aktualisieren Sie die Wiederherstellungs-App unter **Einstellungen > EMS-ESP-Firmware**.

Wenn Sie sich nicht bei der Recovery-App 1.0.0 anmelden können, verwenden Sie den gesamten gespeicherten Hash, beginnend mit `$pbkdf2-sha256$`, als Passwort. Der Konsolenbefehl `show users` in EMS-ESP zeigt dies an, siehe [Going back to an older version](Upgrading.md#going-back-to-an-older-version). Falls EMS-ESP überhaupt nicht startet, flashen Sie es über USB mit dem Befehl [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher).

:::
