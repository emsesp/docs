---
id: Adding-Faultcodes
title: Adding Fault Codes
description: How the fault code explanations in the EMS-ESP WebUI work, and how to add, correct and translate them
---

# Fehlercodes hinzufügen

Wenn ein Heizkessel oder eine Wärmepumpe einen Fehlercode anzeigt, kann die WebUI diesen erläutern: Was der Code bedeutet, was die mögliche Ursache ist und was zu tun ist. Die Erläuterungen sind nicht Teil der Firmware. Sie befinden sich in einem eigenen Repository, [emsesp/faultcodes](https://github.com/emsesp/faultcodes), und jeder kann einen fehlenden Code hinzufügen, einen Text korrigieren oder übersetzen. Sie müssen nichts programmieren.

:::tip[Ihr Gerät zeigt einen Code an, zu dem es keine Erklärung gibt, oder die Erklärung ist falsch?]
[Open the form "A code has no explanation"](https://github.com/emsesp/faultcodes/issues/new?template=missing-code.yml) auf GitHub: Füllen Sie die Felder aus und senden Sie das Formular ab. Das ist der schnellste Weg – Sie benötigen lediglich ein kostenloses GitHub-Konto, sonst nichts. Unter [Report a missing or wrong code](#einen-fehlenden-oder-falschen-code-melden) erfahren Sie, was Sie eingeben müssen.
:::

:::caution
Die Erläuterungen stammen aus den Unterlagen der Hersteller und werden ohne jegliche Gewähr für ihre Richtigkeit oder Vollständigkeit bereitgestellt. Die Nutzung erfolgt auf eigene Gefahr; befolgen Sie bitte die Dokumentation Ihres Produkts.
:::

## Installation der Erläuterungen

1. Laden Sie das Paket Ihres Herstellers und in Ihrer Sprache von [latest release](https://github.com/emsesp/faultcodes/releases/latest) herunter, zum Beispiel `buderus.en.json`.
2. Gehen Sie in der WebUI zu **Einstellungen > Download/Upload** und ziehen Sie die Datei in den Bereich „Fehlercodes“. Das Gateway speichert sie ohne Neustart.
3. Die Erläuterungen werden dann im Dashboard-Menü, auf den Dashboard-Kacheln und unter **Wartung & Störungen** angezeigt – in jedem Browser und auch ohne Internetverbindung.

Ein Paket wird nur akzeptiert, wenn ein Gerät desselben Herstellers am Gateway angeschlossen ist, da derselbe Code bei einer anderen Marke eine andere Bedeutung haben kann. Die Sprache der Erläuterung richtet sich nach der Sprache der WebUI, gefolgt von Englisch und schließlich der Sprache des Herstellerdokuments.

## Einen fehlenden oder falschen Code melden

Eröffnen Sie ein Ticket in [emsesp/faultcodes](https://github.com/emsesp/faultcodes) über das Formular [A code has no explanation](https://github.com/emsesp/faultcodes/issues/new?template=missing-code.yml). Dort werden folgende Angaben abgefragt:

- **Marke** sowie **Geräte- und Produkt-ID**, wie sie von EMS-ESP auf der Seite „Geräte“ angezeigt werden. Derselbe Code kann bei einem anderen Produkt eine andere Bedeutung haben, daher müssen die Betreuer wissen, für welches Gerät der Text bestimmt ist.
- **Code und zusätzlicher Code**, wie im Dashboard angezeigt, zum Beispiel `H08` und `1018`.
- **Was auf dem Display oder in der Bedienungsanleitung steht**: Titel, Ursache und Abhilfe, als Text übernommen, in der Sprache der Bedienungsanleitung.
- **Herkunft des Textes**: Titel und Ausgabe des Dokuments sowie die Seite oder ein Link zur Seite des Herstellers.
- **Was ist das**: ein Code ohne Erklärung, mit einer falschen Erklärung oder mit einer Erklärung, die in Ihrer Sprache fehlt.

Bitte senden Sie nur Texte, die Sie weitergeben dürfen: aus dem Display oder dem Handbuch Ihres eigenen Geräts oder aus einem öffentlich zugänglichen Handbuch (ein Link reicht aus). Bitte senden Sie keine vollständigen PDF-Dateien oder Fotos von Ihrem Zuhause. Die Betreuer prüfen jeden Vorschlag, bevor er verwendet wird.

## Der Fehlercode-Editor

Verwenden Sie das [Fault Code Editor](/faultcode-editor)-Element, um die Listen zu verbessern. Es sieht genauso aus und funktioniert genauso wie das [Entity Translation Editor](/entity-translation-editor)- und das [WebUI Translation Editor](/webui-translation-editor)-Element.

- Mit **„Listen öffnen“** werden diese von GitHub geladen. Sie können auch einen Klon des Repositorys auf Ihrem Computer oder einzelne Dateien öffnen.
- **Codes**: Suchen Sie einen Code oder fügen Sie einen fehlenden hinzu. Geben Sie an, wie schwerwiegend der Fehler ist, was er bedeutet, was die mögliche Ursache und die Abhilfe ist, und wählen Sie aus einer Liste die Geräte aus, für die der Code gilt.
- **Übersetzungen**: alle Sprachen nebeneinander. Fehlende Texte sind gekennzeichnet, und Texte, die maschinell übersetzt wurden, sind mit dem Vermerk *Maschine* versehen, bis sie von einer Person überprüft wurden. Das Ändern eines Textes gilt als Überprüfung.
- **Einstellungen**: Der Hersteller, die verfügbaren Sprachen und die Gerätegruppen. Verwenden Sie *Neuer Hersteller* oder *Sprache hinzufügen*, um eine neue Liste oder Sprache anzulegen.
- **Senden**: Zeigt alle von Ihnen vorgenommenen Änderungen an. Mit *Meine Änderungen auf GitHub senden* wird ein Issue in `emsesp/faultcodes` geöffnet, in dem bereits alle Felder ausgefüllt sind; Sie müssen nur noch auf eine Schaltfläche klicken. Sie benötigen ein kostenloses GitHub-Konto oder kopieren den Text und senden ihn auf andere Weise an die Betreuer.

Ihre Arbeit bleibt in Ihrem Browser gespeichert, bis Sie sie absenden – auch wenn Sie die Seite schließen. Die Betreuer prüfen einen Vorschlag, bevor er verwendet wird. Fügen Sie bitte nur Texte hinzu, die Sie weitergeben dürfen: aus dem Display oder dem Handbuch Ihres eigenen Geräts.

## Für Betreuer

Die Fehlercodes befinden sich in `entries/` (`codes.json` und `texts/<lang>.json`): Jeder Fehlercode steht dort nur einmal, eine Marke oder eine Gerätegruppe verweist nur darauf. Gilt ein Code auch für eine andere Marke oder ein anderes Gerät, ergänzt der Editor diesen Eintrag, statt ihn zu kopieren. Die Daten einer Marke (`brand.json`, die Klassentexte und der Hinweis in `texts/<lang>.json`) liegen in `brands/<brand>/`; die Pakete in `packs/` werden daraus zusammengestellt. Das Format ist in `FORMAT.md` des Repositorys beschrieben.

- **Vorschläge** werden als Issues mit dem Titel *Vorschlag: ...* und dem Label `suggestion` sowie einem Datenblock eingereicht. Kopieren Sie den Text des Issues in eine Datei und führen Sie `node tools/apply-suggestion.mjs <file> --dry-run` aus, anschließend `--dry-run`. Sehen Sie sich `git diff` an, führen Sie anschließend `node tools/validate.mjs` und `node tools/build.mjs` aus und führen Sie einen Commit durch.
- **Problemloses Speichern**: Wählen Sie im Editor bei einem Klon des Repositorys die Option *Listen öffnen* und verwenden Sie *In Ordner speichern* oder laden Sie die geänderten Dateien herunter.
- **Übersetzungen** können mit DeepL eingefügt werden, genau wie bei den anderen Editoren. Vorhandene Texte werden dabei niemals verändert, und generierte Texte werden als maschinell übersetzt gekennzeichnet:

  ```
  DEEPL_API_KEY=xxx node scripts/translate-faultcodes.js --dir <clone of emsesp/faultcodes> [--brand buderus] [--locale nl] [--add-lang sv] [--dry-run]
  ```

- **Veröffentlichungen**: Ein Tag wie `v2026-11-28` in `emsesp/faultcodes` löst einen Workflow aus, der alle Pakete und `index.json` als Dateien einer Veröffentlichung veröffentlicht. Führen Sie `node tools/validate.mjs` und `node tools/build.mjs --check` vor dem Taggen aus.
