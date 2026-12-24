---
id: Adding-Faultcodes
title: Adding Fault Codes
description: How the fault code explanations in the EMS-ESP WebUI work, and how to add, correct and translate them
---

# Foutcodes toevoegen

Wanneer een ketel of warmtepomp een foutcode weergeeft, kan de WebUI uitleg geven: wat de code betekent, wat de mogelijke oorzaak is en wat je moet doen. De uitleg maakt geen deel uit van de firmware. Deze staat in een aparte repository, [emsesp/faultcodes](https://github.com/emsesp/faultcodes), en iedereen kan een ontbrekende code toevoegen, een tekst corrigeren of vertalen. Je hoeft hiervoor niets te programmeren.

:::tip[Geeft je apparaat een code weer zonder uitleg, of is de uitleg onjuist?]
[Open the form "A code has no explanation"](https://github.com/emsesp/faultcodes/issues/new?template=missing-code.yml) op GitHub: vul de velden in en verstuur het. Dit is de snelste manier; je hebt alleen een gratis GitHub-account nodig, verder niets. Zie [Report a missing or wrong code](#een-ontbrekende-of-foutieve-code-melden) voor wat je moet invullen.
:::

:::caution
De uitleg is afkomstig uit de documentatie van de fabrikanten en wordt verstrekt zonder enige garantie dat deze juist of volledig is. Gebruik deze informatie op eigen risico en volg de documentatie van uw product.
:::

## De uitleg installeren

1. Download het pakket van je fabrikant en in je taal via de [latest release](https://github.com/emsesp/faultcodes/releases/latest), bijvoorbeeld `buderus.en.json`.
2. Ga in de WebUI naar **Instellingen > Download/Upload** en sleep het bestand naar het gedeelte met foutcodes. De gateway slaat het op zonder dat een herstart nodig is.
3. De uitleg wordt vervolgens weergegeven in het Dashboard-menu, op de Dashboard-tegels en onder **Onderhoud & storingen**, in elke browser en zonder internetverbinding.

Een pakket wordt alleen geaccepteerd als er een apparaat van dezelfde fabrikant op de gateway is aangesloten, omdat dezelfde code bij een ander merk iets anders kan betekenen. De taal van de uitleg volgt de taal van de WebUI, daarna Engels en vervolgens de taal van het document van de fabrikant.

## Een ontbrekende of foutieve code melden

Maak een ticket aan in [emsesp/faultcodes](https://github.com/emsesp/faultcodes) via het formulier [A code has no explanation](https://github.com/emsesp/faultcodes/issues/new?template=missing-code.yml). Je wordt gevraagd om:

- **Merk** en **Apparaat- en product-ID**, zoals EMS-ESP deze weergeeft op de pagina ‘Apparaten’. Dezelfde code kan voor een ander product iets anders betekenen, dus de beheerders moeten weten voor welk apparaat de tekst bedoeld is.
- **Code en aanvullende code**, zoals weergegeven in het Dashboard, bijvoorbeeld `H08` en `1018`.
- **Wat er op het scherm of in de handleiding staat**: de titel, de oorzaak en de oplossing, als tekst overgenomen in de taal van de handleiding.
- **Herkomst van de tekst**: de titel en uitgave van het document, en de pagina, of een link naar de pagina van de fabrikant.
- **Wat is het**: een code zonder uitleg, met een verkeerde uitleg of waarbij de uitleg in jouw taal ontbreekt.

Stuur alleen teksten die je mag delen: uit het scherm of de handleiding van je eigen apparaat, of uit een handleiding die openbaar beschikbaar is (een link is voldoende). Stuur alsjeblieft geen volledige PDF’s of foto’s van je huis. De beheerders controleren elke suggestie voordat deze wordt gebruikt.

## De foutcode-editor

Gebruik de [Fault Code Editor](/faultcode-editor) om de lijsten te verbeteren. Deze ziet eruit en werkt net als de [Entity Translation Editor](/entity-translation-editor) en de [WebUI Translation Editor](/webui-translation-editor).

- **De lijsten openen** laadt ze in vanuit GitHub. Je kunt ook een kloon van de repository op je computer openen, of afzonderlijke bestanden.
- **Foutcodes**: zoek een foutcode op of voeg een ontbrekende toe. Geef aan hoe ernstig de fout is, wat deze betekent, wat de mogelijke oorzaak en de oplossing zijn, en kies uit een lijst de apparaten waarvoor de foutcode geldt.
- **Vertalingen**: alle talen staan naast elkaar. Ontbrekende teksten zijn gemarkeerd, en teksten die door een machine zijn vertaald, krijgen het label *machine* totdat ze door een mens zijn gecontroleerd. Het wijzigen van een tekst geldt als controle.
- **Instellingen**: de fabrikant, de beschikbare talen en de groepen apparaten. Gebruik *Nieuwe fabrikant* of *Taal toevoegen* om een nieuwe lijst of taal aan te maken.
- **Verzenden**: toont alle wijzigingen die je hebt aangebracht. Met *Mijn wijzigingen op GitHub verzenden* wordt een issue in `emsesp/faultcodes` geopend waarin alles al is ingevuld; je hoeft nog maar op één knop te drukken. Je hebt een gratis GitHub-account nodig, of je kopieert de tekst en stuurt deze op een andere manier naar de beheerders.

Je werk blijft in je browser staan totdat je het verstuurt, ook als je de pagina sluit. De beheerders controleren een suggestie voordat deze wordt gebruikt. Voeg alleen teksten toe die je mag delen: uit het display of de handleiding van je eigen apparaat.

## Voor beheerders

De foutcodes staan in `entries/` (`codes.json` en `texts/<lang>.json`): elke foutcode staat daar maar één keer, een merk of een groep apparaten verwijst er alleen naar. Geldt een code ook voor een ander merk of apparaat, dan vult de editor dat item aan in plaats van het te kopiëren. De gegevens van een merk (`brand.json`, de klasseteksten en de opmerking in `texts/<lang>.json`) staan in `brands/<brand>/`; de pakketten in `packs/` zijn daarop gebaseerd. De indeling wordt beschreven in `FORMAT.md` van de repository.

- **Suggesties** worden aangemaakt als issues met de titel *Suggestion: ...*, voorzien van het label `suggestion` en een gegevensblok. Kopieer de tekst van de issue naar een bestand en voer `node tools/apply-suggestion.mjs <file> --dry-run` uit, en vervolgens `--dry-run`. Bekijk `git diff`, voer vervolgens `node tools/validate.mjs` en `node tools/build.mjs` uit en voer de wijzigingen door.
- **Probleemloos opslaan**: kies in de editor *De lijsten openen* met een kloon van de repository en gebruik *Opslaan in de map*, of download de gewijzigde bestanden.
- **Vertalingen** kunnen met DeepL worden ingevuld, net zoals bij de andere editors. Bestaande teksten worden nooit gewijzigd en gegenereerde teksten worden gemarkeerd als machinevertaling:

  ```
  DEEPL_API_KEY=xxx node scripts/translate-faultcodes.js --dir <clone of emsesp/faultcodes> [--brand buderus] [--locale nl] [--add-lang sv] [--dry-run]
  ```

- **Releases**: een tag zoals `v2026-11-28` in `emsesp/faultcodes` start een workflow waarmee elk pakket en `index.json` als bestanden van een release worden gepubliceerd. Voer `node tools/validate.mjs` en `node tools/build.mjs --check` uit voordat je de tags toevoegt.
