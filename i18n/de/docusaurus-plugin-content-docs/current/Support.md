---
id: Support
title: Getting Support
description: Find help and support for EMS-ESP through Discord, GitHub, and community resources
---

# Unterstützung erhalten

Wenn Sie Unterstützung für EMS-ESP benötigen, eine Frage oder einen Vorschlag haben, stehen Ihnen folgende Möglichkeiten zur Verfügung:

- Wenn Sie eine BBQKees-Gateway-Platine verwenden und Probleme bei der Verbindung haben, gehen Sie zunächst zu [BBQKees' EMS Gateway Documentation](https://bbqkees-electronics.nl/wiki/).
- Sehen Sie sich den Abschnitt [Troubleshooting](Troubleshooting.md) an, um Lösungen für häufig auftretende Probleme zu finden.
- Versuchen Sie doch einmal, Kontakt zur **EMS-ESP-Community** auf [Discord](https://discord.gg/GP9DPSgeJq) aufzunehmen. Dort können Sie allgemeine Fragen stellen und sich mit anderen Nutzern austauschen. Hier haben Sie bessere Chancen, schnelle Antworten zu erhalten.
- Durchsuchen Sie die vorhandenen **[GitHub issues](https://github.com/emsesp/EMS-ESP32/issues)**, sowohl offene als auch geschlossene, da Ihr Problem möglicherweise bereits gelöst wurde.
- **Durchsuchen** Sie [GitHub discussions](https://github.com/emsesp/EMS-ESP32/discussions) – vielleicht finden Sie dort eine Antwort auf Ihre Frage.
- Als letzte Möglichkeit **erstelle** du auf GitHub einen [Problem Report](https://github.com/emsesp/EMS-ESP32/issues/new?template=bug_report.md) gemäß den folgenden Richtlinien.

:::tip[Wichtig!]

    Bevor Sie ein neues GitHub-Issue erstellen, vergewissern Sie sich bitte, dass Sie entweder die aktuellste stabile oder die Entwicklungsversion der Firmware verwenden. Ältere Versionen werden nicht mehr unterstützt, da wir einfach nicht über die Ressourcen verfügen, um jede einzelne Version zu betreuen.

    Nutzer, die zertifizierte BBQKees-Gateway-Boards verwenden, erhalten vorrangigen Support. Der Grund dafür ist, dass für diese Boards eine Garantie besteht und wir sicherstellen möchten, dass sie den bestmöglichen Support erhalten. Nutzer, die ihre eigenen EMS-Gateway-Boards gebaut haben oder eine inoffizielle Nachbau-Schaltung verwenden, erhalten nur eingeschränkten Support, da es sich in den meisten Fällen um hardwarebezogene Probleme handelt.

    Achten Sie beim Erstellen eines neuen GitHub-Issues darauf, die folgenden Informationen anzugeben:

    1. Fügen Sie die EMS-ESP-Support-Informationen bei. Daraus geht hervor, welche EMS-Geräte Sie angeschlossen haben und welche Firmware-Version Sie verwenden. Sie können die Informationen über die URL [http://&lt;hostname&gt;/api/system/info](http://ems-esp.local/api/system/info) abrufen oder durch Klicken auf die Schaltfläche `Support Information` auf der Hilfeseite in der WebUI herunterladen. Probleme, bei denen diese Informationen fehlen, werden ohne weitere Untersuchung geschlossen.
    2. Beschreiben Sie das Problem, das bei Ihnen auftritt.
    3. Beschreiben Sie die Schritte, mit denen sich das Problem reproduzieren lässt.
    4. Beschreiben Sie das erwartete Verhalten.
    5. Beschreiben Sie das tatsächliche Verhalten.
:::
