---
id: Support
title: Getting Support
description: Find help and support for EMS-ESP through Discord, GitHub, and community resources
---

# Unterstützung erhalten

Wenn Sie Unterstützung für EMS-ESP benötigen oder eine Frage oder einen Vorschlag haben, stehen Ihnen folgende Möglichkeiten zur Verfügung:

- Wenn Sie eine BBQKees-Gateway-Platine verwenden und Probleme bei der Verbindung haben, gehen Sie zunächst zu [BBQKees' EMS Gateway Documentation](https://bbqkees-electronics.nl/wiki/).
- Sehen Sie sich den Abschnitt [Troubleshooting](Troubleshooting.md) an, um Lösungen für häufig auftretende Probleme zu finden.
- Versuchen Sie doch einmal, Kontakt zur **EMS-ESP-Community** auf [Discord](https://discord.gg/GP9DPSgeJq) aufzunehmen. Dort können Sie allgemeine Fragen stellen und sich mit anderen Nutzern austauschen. Hier haben Sie bessere Chancen, schnell Antworten zu erhalten.
- Durchsuchen Sie die vorhandenen **[GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)**, sowohl offene als auch geschlossene, da Ihr Problem möglicherweise bereits gelöst wurde.
- **Durchsuchen** Sie [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions), vielleicht finden Sie dort eine Antwort auf Ihre Frage.
- Als letzte Möglichkeit **erstelle** einen [Problem Report](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) auf GitHub gemäß den nachstehenden Richtlinien.

## Bevor Sie ein GitHub-Issue erstellen

Stellen Sie sicher, dass Sie entweder die aktuellste stabile oder die Entwicklungsversion der Firmware verwenden. Ältere Versionen werden nicht mehr unterstützt, da wir einfach nicht über die Ressourcen verfügen, um jede einzelne Version zu betreuen.

Nutzer, die zertifizierte BBQKees-Gateway-Boards verwenden, erhalten vorrangigen Support. Der Grund dafür ist, dass für diese Boards eine Garantie besteht und wir sicherstellen möchten, dass sie den bestmöglichen Support erhalten. Nutzer, die ihre eigenen EMS-Gateway-Boards gebaut haben oder eine inoffizielle Nachbau-Schaltung verwenden, erhalten nur eingeschränkten Support, da es sich in den meisten Fällen um hardwarebezogene Probleme handelt.

## Was soll enthalten sein \{#what-to-include\}

:::warning

Meldungen ohne Systeminformationen werden ohne weitere Prüfung geschlossen.

:::

1. **Systeminformationen.** Hier werden Ihre Firmware-Version, Ihre Einstellungen (ohne Passwörter) sowie die bei Ihnen vorhandenen EMS-Geräte angezeigt. Öffnen Sie in der WebUI den Menüpunkt **Hilfe**, klicken Sie unter „Problem melden“ auf **Systeminformationen** und fügen Sie die `system_info.json`-Datei als Anhang hinzu.
2. **Das Systemprotokoll**, sofern möglich. Melden Sie sich als Administrator an, öffnen Sie **Status > Systemprotokoll** und laden Sie das Protokoll herunter. Wenn das Problem bei einem EMS-Gerät auftritt, stellen Sie die Protokollstufe zunächst auf „TRACE“ ein und warten Sie, bis das Problem erneut auftritt.
3. Das Problem, das bei Ihnen auftritt.
4. Die Schritte zur Reproduktion des Problems.
5. Das erwartete Verhalten.
6. Das tatsächliche Verhalten.

Unter 3.10.0 zeigt die Hilfeseite außerdem eine **kurze Zusammenfassung** deines Systems an. Verwende die Funktion **Kopieren**, um sie in einen Chat auf Discord einzufügen.

Falls die Hilfeseite nicht funktioniert, öffnen Sie `http://ems-esp.local/api/system/info` in Ihrem Browser und speichern Sie die angezeigten Inhalte. Verwenden Sie Ihren eigenen Hostnamen oder Ihre IP-Adresse, falls Sie diese geändert haben. Ab 3.10.0 fordert der Browser Sie zur Eingabe Ihres EMS-ESP-Benutzernamens und -Passworts auf.
