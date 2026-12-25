---
id: Upgrading
title: Upgrading the firmware
description: How to upgrade EMS-ESP to a new version, go back to an older one, use custom builds, and what firmware rollback does
---

# Firmware-Update

Bei einem Upgrade oder Downgrade zwischen verschiedenen EMS-ESP-Versionen übernimmt EMS-ESP die Migration der Einstellungen, um die Kompatibilität mit der neu installierten Version zu gewährleisten. Eine Rückkehr von 3.10.0 zu einer älteren Version bildet hier eine Ausnahme; siehe [Going back to an older version](#going-back-to-an-older-version).

Lesen Sie vor dem Upgrade stets den [ChangeLog](Version-Release-History.md), um sich über die Versionshinweise und etwaige Änderungen, die Kompatibilitätsprobleme verursachen könnten, zu informieren.

## Upgrade auf 3.10.x

import { ComingSoon } from '@site/src/components/LatestReleases';

<ComingSoon version="3.10.0" />

:::warning[Kein Zurücksetzen auf die Werkseinstellungen erforderlich]

Wenn Sie einen Entwicklungs-Build 3.9.0 oder höher über die Web-Benutzeroberfläche einer 3.8.x-Version installieren, wird im Dialogfeld angezeigt, dass für das Upgrade ein Zurücksetzen auf die Werkseinstellungen erforderlich ist. Dies ist jedoch nicht der Fall, ignorieren Sie diesen Teil der Meldung daher bitte. Ihre Einstellungen bleiben erhalten und werden übernommen. Beim Upgrade auf 3.10.0 wird diese Meldung nicht angezeigt.

Beachten Sie außerdem, dass sich die MAC-Adresse ändert und sich wahrscheinlich auch die vom DHCP zugewiesene IP-Adresse ändert. Verwenden Sie mDNS (`name.local`) oder Ihren Router, um die neue Adresse zu ermitteln.

:::

Bevor Sie das Upgrade durchführen:

1. **Erstellen Sie eine Systemsicherung** unter „Einstellungen“ > Download/Upload. Nach dem Upgrade werden Passwörter in gehashter Form gespeichert und können von älteren Versionen nicht gelesen werden. Für einen Rückfall auf 3.8.x oder 3.9.x ist diese Sicherung daher erforderlich.
2. **Beachten Sie, welche Integrationen die API nutzen**, wie beispielsweise Home Assistant-REST-Sensoren, Prometheus, Node-RED, Dashboards oder Skripte, einschließlich solcher, die Werte nur ohne Token auslesen. Nach dem Upgrade ist für jeden Aufruf von `/api` ein API-Schlüssel erforderlich, und Zugriffstoken funktionieren nicht mehr.

Nach dem Upgrade:

1. **Legen Sie neue Passwörter fest, falls Sie noch die werkseitigen Passwörter verwenden.** Ein Administrator, der sich mit einem werkseitigen Passwort anmeldet, muss ein neues Administratorpasswort festlegen, bevor die Web-Benutzeroberfläche genutzt werden kann, sowie ein neues Passwort für den Zugangspunkt, falls noch kein WLAN-Netzwerk eingerichtet ist.
2. **Erstellen Sie für jede Integration einen API-Schlüssel** unter „Sicherheit > API-Schlüssel“ und senden Sie diesen als `Authorization: Bearer <key>`. Wählen Sie „Lesen“ für Integrationen, die nur Werte auslesen, und „Lesen und Schreiben“ für solche, die Einstellungen oder Werte ändern. Um einen Wert in einem Browser auszulesen, öffnen Sie die `/api`-Adresse und melden Sie sich an, wenn der Browser Sie dazu auffordert.
3. **Überprüfen Sie, welche Aktionen Gastbenutzer ausführen können.** Nur Administratoren können den Scheduler, Befehle, Profile, Warnmeldungen, den Spotpreis, benutzerdefinierte Entitäten und Module ändern. Befehle und Profile, die bereits vor dem Upgrade vorhanden waren (oder bei denen das Kontrollkästchen „Gäste dürfen ausführen“ aktiviert ist), können weiterhin von Gastbenutzern ausgeführt werden; bei neuen Elementen aktivieren Sie diese Option, falls dies gewünscht ist.
4. **Überprüfen Sie den Scheduler und die Befehle auf Einträge, die Sie nicht erstellt haben.** Vor 3.10.0 konnten Gastbenutzer und Aufrufe ohne Token solche Einträge hinzufügen, und diese werden beim Upgrade beibehalten. Planer-Einträge werden mit Administratorrechten ausgeführt. Löschen Sie alle Einträge, die Sie nicht erkennen, und deaktivieren Sie bei Befehlen, die Gäste nicht benötigen, die Option „Gäste dürfen diesen Befehl ausführen“.

### Home Assistant

Geräte, die Home Assistant über MQTT Discovery erkennt, funktionieren weiterhin wie bisher; an deren Konfiguration muss nichts geändert werden. Lediglich die Teile Ihrer Konfiguration, die `/api` direkt aufrufen, wie beispielsweise `rest`-Sensoren und `rest_command`, benötigen einen API-Schlüssel:

1. Erstellen Sie unter „Sicherheit > API-Schlüssel“ einen Schlüssel für Home Assistant. Wählen Sie „Lesen“, wenn Sie nur `rest`-Sensoren verwenden, und „Lesen und Schreiben“, wenn Sie auch `rest_command` zum Ändern von Werten nutzen.
2. Fügen Sie den Schlüssel als Header zu jedem `rest`-Sensor und jedem `rest_command` hinzu, der EMS-ESP aufruft, auch zu denen, die nur lesen:

   ```yaml
   headers:
     authorization: 'Bearer emsesp_...'
   ```

3. Entfernen Sie alle `?access_token=...`-Angaben aus den URLs, da ein solches Token in der URL nicht mehr funktioniert.
4. Starten Sie Home Assistant neu oder laden Sie die REST-Entitäten neu.

Vollständige Beispiele finden Sie unter [Home Assistant](Home-Assistant#einen-wert-über-die-api-auslesen).

### ioBroker

Verwenden Sie die Version 7.0.10 oder eine neuere Version von [ioBroker ems-esp adapter](https://github.com/tp1de/ioBroker.ems-esp). Der Autor rät davon ab, diese Version zu installieren, bevor EMS-ESP selbst auf 3.10.0 läuft.

1. Erstellen Sie unter **Einstellungen > Sicherheit > API-Schlüssel** einen Schlüssel mit „Lese- und Schreibzugriff“ für ioBroker.
2. Aktualisieren Sie den Adapter.
3. Fügen Sie den Schlüssel in das Feld **EMS-ESP-Zugriffstoken** in den Adapter-Einstellungen ein und ersetzen Sie damit das alte Zugriffstoken.
4. Speichern Sie die Änderungen und starten Sie die Adapterinstanz neu.

Wenn Sie bei der Version 7.0.8 oder einer älteren Version bleiben, sendet der Adapter den Schlüssel beim Auslesen von Werten nicht mit. Ändern Sie in diesem Fall auch die EMS-ESP-Adresse in den Adaptereinstellungen so, dass sie den Schlüssel enthält, zum Beispiel `http://iobroker:emsesp_...@192.168.1.10`. Der Name vor dem `:` kann beliebig sein.

Sie müssen Ihr Backup nach dem Upgrade nicht hochladen. Bewahren Sie es auf, falls Sie wieder auf 3.8.x oder 3.9.x zurückwechseln möchten. Die vollständige Liste der kompatibilitätsbrechenden Änderungen finden Sie unter [ChangeLog](Version-Release-History.md).

## Zurück zu einer älteren Version \{#going-back-to-an-older-version\}

Ab 3.10.0 werden Passwörter in gehashteter Form gespeichert. Ältere Versionen interpretieren den gespeicherten Hash so, als wäre er das Passwort selbst. Daher funktioniert Ihr übliches Passwort nach einem Downgrade auf 3.8.x oder 3.9.x nicht mehr.

### 1. Installieren Sie die ältere Version

Laden Sie die `.bin`-Datei für Ihr Board über den [release page](https://github.com/emsesp/EMS-ESP32/releases) herunter und laden Sie sie unter **Einstellungen > EMS-ESP-Firmware** oder über den [Recovery App](Recovery-App.md) hoch. Versionen vor 3.10.0 sind nicht signiert, daher zeigt EMS-ESP die Meldung „Dies ist kein offizieller EMS-ESP-Build“ an: Klicken Sie auf „Trotzdem installieren“, siehe [Official and custom builds](#official-and-custom-builds). Sie können die Firmware auch über USB mit dem [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher) flashen.

### 2. Melden Sie sich erneut an

**Mit der Systemsicherung, die Sie vor dem Upgrade erstellt haben.** Es muss sich um eine Sicherung handeln, die unter 3.8.x oder 3.9.x erstellt wurde. Eine unter 3.10.0 erstellte Sicherung hilft nicht weiter, da sie keine Passwörter enthält oder nur die gehashte Version davon.

1. Führen Sie einen Werksreset durch. Da Sie sich noch nicht bei der Web-Benutzeroberfläche anmelden können, nutzen Sie eine der folgenden Möglichkeiten:
   - Unter 3.9.x mit dem [Recovery App](Recovery-App.md) (16-MB-Platinen): Die Recovery-App 1.1.0 bleibt installiert, wenn Sie zurückkehren, und akzeptiert weiterhin Ihr übliches Administratorpasswort. Halten Sie die GPIO-Taste etwa 10 Sekunden lang gedrückt, um die App zu starten, melden Sie sich an und klicken Sie auf **Factory Reset**.
   - Bei Version 3.8.x: Halten Sie die GPIO-Taste etwa 10 Sekunden lang gedrückt, wodurch sofort ein Werksreset durchgeführt wird.
   - die serielle Konsole: `su` mit dem Passwort `ems-esp-neo` (siehe unten), dann `call system format`.
2. Stellen Sie eine Verbindung zum EMS-ESP-Zugangspunkt her, melden Sie sich mit dem werkseitig voreingestellten Benutzernamen `admin` und dem Passwort `admin` an und laden Sie das Backup unter „Einstellungen“ > Download/Upload hoch.

**Wenn Sie keine solche Sicherung haben oder Ihre Einstellungen ohne Zurücksetzen auf die Werkseinstellungen beibehalten möchten**, melden Sie sich über USB bei der seriellen Konsole an, siehe [Console](Console.md):

1. Stellen Sie eine Verbindung zur seriellen Konsole mit 115.200 Baud her, drücken Sie STRG-D und geben Sie `su` ein. Das Passwort lautet `ems-esp-neo`, da 3.10.0 das Superuser-Passwort aus den Einstellungen entfernt hat.
2. Geben Sie `show users` ein. Das Passwort jedes Benutzers wird als langer Text angezeigt, der mit `$pbkdf2-sha256$` beginnt.
3. Melden Sie sich mit diesem Benutzernamen und dem gesamten Text als Passwort – von `$pbkdf2-sha256$` bis zum Ende – bei der Web-Benutzeroberfläche an. Kopieren Sie den Text und fügen Sie ihn ein; er umfasst etwa 120 Zeichen.
4. Legen Sie unter „Sicherheit > Benutzer“ für jeden Benutzer ein neues Passwort fest und ändern Sie unter „Sicherheit > Einstellungen“ das Superuser-Passwort, da `ems-esp-neo` öffentlich bekannt ist.

Andernfalls können Sie durch ein Zurücksetzen auf die Werkseinstellungen wieder Zugriff erhalten, allerdings werden dabei alle Einstellungen gelöscht.

### 3. Stellen Sie die Verbindung zu Ihren Integrationen wieder her

Ältere Versionen verfügen nicht über API-Schlüssel. Für Integrationen wie Home Assistant REST-Sensoren, Node-RED oder Skripte wird wieder ein Zugriffstoken benötigt: Klicken Sie unter „Sicherheit > Benutzer“ auf das Schlüsselsymbol neben einem Benutzer und verwenden Sie dieses Token anstelle des API-Schlüssels. Erstellen Sie die Token erst, nachdem Sie das Superuser-Passwort geändert haben, da die bestehenden Token nach einer Passwortänderung nicht mehr funktionieren.

:::warning[Ältere Versionen weisen bekannte Sicherheitslücken auf]

In den Versionen vor 3.10.0 wurden die in 3.10.0 behobenen Sicherheitsprobleme bereits behoben. Wechseln Sie nur dann zu einer älteren Version zurück, wenn es unbedingt notwendig ist, deaktivieren Sie Telnet und führen Sie so bald wie möglich wieder ein Upgrade durch.

:::

## Offizielle und benutzerdefinierte Builds \{#official-and-custom-builds\}

Ab 3.10.0 prüft EMS-ESP, ob es sich bei der Firmware um einen offiziellen Build handelt, wenn Sie eine Firmware-Datei über die Web-Benutzeroberfläche hochladen, eine Version aus der Versionsliste der Web-Benutzeroberfläche installieren oder diese über die Recovery-App hochladen. Offizielle Releases und Entwicklungsversionen von [GitHub](https://github.com/emsesp/EMS-ESP32/releases) werden von EMS-ESP signiert und sofort installiert. Auf der EMS-ESP-Firmware-Seite wird neben der Version „Offizielle Version“ angezeigt.

Alles andere ist ein benutzerdefinierter Build, zum Beispiel einer, den Sie selbst erstellt haben, ein Community-Build, eine Version, die älter ist als 3.10.0, oder ein Dateisystem-Image. Die Web-Benutzeroberfläche zeigt dann vor der Installation die Meldung „Dies ist kein offizieller EMS-ESP-Build“ an. Klicken Sie auf „Trotzdem installieren“, um die Installation fortzusetzen, oder lassen Sie es sein, wenn Sie dies nicht erwartet haben. Auf der EMS-ESP-Firmware-Seite wird dann „Benutzerdefinierte Version“ angezeigt.

Installieren Sie eine benutzerdefinierte Version nur, wenn Sie der Quelle vertrauen. Falls Sie eine offizielle Version erwartet haben, wurde die Datei möglicherweise verändert oder beschädigt, beispielsweise durch einen Browser oder einen Download-Manager. Laden Sie sie erneut von der Release-Seite herunter.

Die Option „Flashen über USB mit [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher) oder esptool“ ist nicht aktiviert.

Wenn Sie Ihre eigene Firmware erstellen, lesen Sie bitte [Installing your own build](https://github.com/emsesp/EMS-ESP32/blob/dev/CONTRIBUTING.md#installing-your-own-build).

## Warum werde ich erneut nach meinem Passwort gefragt? \{#why-am-i-asked-for-my-password-again\}

Bei 3.10.0 fordert die Web-Benutzeroberfläche Sie erneut zur Eingabe Ihres Passworts auf, bevor Änderungen vorgenommen werden, die zu einer Übernahme der Kontrolle über das Gerät oder zu einer Sperrung Ihres Zugriffs führen könnten:

- das Hochladen oder Installieren von Firmware, einschließlich der Recovery-App, sowie das Wechseln zur anderen Firmware-Partition
- ein Backup wiederherstellen oder eines mit Passwörtern und Schlüsseln herunterladen
- ein Zurücksetzen auf die Werkseinstellungen
- Hinzufügen, Ändern oder Entfernen von Benutzern und Passwörtern sowie Erstellen oder Widerrufen von API-Schlüsseln
- CORS aktivieren, zulässige Hostnamen hinzufügen oder Telnet aktivieren

Nach der Eingabe werden Sie in diesem Browser 5 Minuten lang nicht erneut dazu aufgefordert. Eine erneute Anmeldung oder ein Neustart von EMS-ESP beendet diesen Vorgang.

Skripte, die diese Änderungen nach der Anmeldung über die Web-Benutzeroberfläche vornehmen, erhalten den HTTP-Status 428. Sie müssen das Passwort zunächst mit `POST /rest/confirmPassword` und den Hauptteil mit `{"password":"..."}` senden, wobei dasselbe Token verwendet werden muss. Integrationen mit API-Schlüsseln und MQTT sind davon nicht betroffen.

## Firmware über eine URL installieren

Ab 3.10.0 kann die Firmware nur noch über eine URL einer EMS-ESP-Version auf GitHub installiert werden, die mit `https://github.com/emsesp/EMS-ESP32/releases/` beginnt. Die Versionsliste der Web-Benutzeroberfläche verwendet stets diese URLs. Alle anderen Dateien sollten stattdessen heruntergeladen und über die Web-Benutzeroberfläche hochgeladen werden.

## Firmware-Rollback \{#firmware-rollback\}

Ab 3.9.1 wird eine neu installierte Firmware erst dann beibehalten, wenn sie 2 Minuten lang gelaufen ist. Sollte sie vorher abstürzen oder neu starten, kehrt das Gateway zur zuvor ausgeführten Firmware zurück. Ist keine vorhanden, starten Boards mit dem [Recovery App](Recovery-App.md) stattdessen die Recovery-App. Dies funktioniert auf allen Boards, auch auf den 4-MB-Modellen, da EMS-ESP immer über zwei Firmware-Partitionen verfügt (`app0` und `app1`).

Dies gilt für Firmware, die installiert wird, während EMS-ESP oder die Recovery-App ausgeführt wird: beim Hochladen einer Datei über die Web-Benutzeroberfläche, beim Installieren einer Version aus der Versionsliste der Web-Benutzeroberfläche oder beim Hochladen in der Recovery-App. Das Flashen über USB mit [EMS-ESP Flasher](https://github.com/emsesp/EMS-ESP-Flasher) oder esptool wird nicht überprüft; diese Firmware wird sofort beibehalten.

Jeder Neustart in den ersten 2 Minuten zählt, auch wenn Sie selbst auf „Neustart“ klicken. Warten Sie daher, bis die Firmware bestätigt wurde. Es gibt zwei Ausnahmen:

- Wenn EMS-ESP die Einstellungen aus einer älteren Version übernimmt und neu startet, um sie zu übernehmen, behält es zunächst die neue Firmware bei
- Wenn Sie innerhalb der ersten 2 Minuten eine andere Firmware installieren, bleibt die aktuell ausgeführte Firmware zunächst erhalten.

Das Systemprotokoll zeigt, was passiert:

| Botschaft | Bedeutung |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `New firmware, it will be confirmed after running for 120 seconds` | wird beim Start angezeigt; die neue Firmware befindet sich in der Testphase |
| `New firmware confirmed as working` | Die 2 Minuten sind abgelaufen, die Firmware bleibt erhalten |
| `Firmware in partition app1 failed to start and was rolled back`   | Die Firmware in `app1` (oder `app0`) hielt nicht einmal zwei Minuten durch, das Gateway wechselte wieder zur anderen zurück |

Die Überprüfung erfolgt durch den Bootloader, das kleine Programm am Anfang des Flash-Speichers, das auswählt, welche Firmware gestartet werden soll. Bei der Installation der Firmware über die Web-Benutzeroberfläche wird der Bootloader niemals ersetzt; dies geschieht nur beim Flashen über USB. Gateways, die über USB mit 3.9.0 geflasht wurden, verfügen über einen Bootloader ohne Rollback-Funktion. Sie funktionieren weiterhin normal, aber ein fehlgeschlagenes Update wird nicht rückgängig gemacht. Wenn nach der Installation einer neuen Firmware über die Web-Benutzeroberfläche die erste Meldung nicht angezeigt wird, flashen Sie 3.9.1 oder eine neuere Version einmal über USB, um einen Bootloader mit Rollback zu erhalten.

Nachdem die Firmware bestätigt wurde, überwacht EMS-ESP Systemabstürze: Auf Boards mit der Recovery-App startet es diese, nachdem es fünfmal hintereinander zu einem Systemabsturz gekommen ist (siehe [When it starts](Recovery-App#wenn-es-mit-when-it-starts-beginnt)).
