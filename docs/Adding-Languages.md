---
id: Adding-Languages
title: Adding Languages
description: Guide to adding new language translations to EMS-ESP WebUI and documentation
---
# Adding Languages

Use the [Entity Translation Editor](/entity-translation-editor) to add or edit language translations for entities used in MQTT, API and system operations. It shows every entity and its translations in a table, highlights missing translations, and lets you save your changes straight back to the file. Commit back to the GitHub repository when done.

Use the [WebUI Translation Editor](/webui-translation-editor) to edit the translations of the WebUI itself. Download the `i18n` folder from [here](https://github.com/emsesp/EMS-ESP32/tree/dev/interface/src/i18n). All languages are shown side by side in one table, with checks for empty translations. Make the changes, save and commit back to the GitHub repository.

Use the [Fault Code Editor](/faultcode-editor) to add or correct the explanations of the fault codes of a manufacturer (what a code means, the possible cause and what to do), and to translate them. The lists are in their own repository and are installed in the WebUI as *fault code packs* on the Download/Upload page. The editor opens the lists from GitHub, shows the codes of every language in one table like the other editors, and sends your changes as a suggestion (a GitHub issue with everything filled in) that the maintainers check. A maintainer can also open the folder of the lists, save straight into it, and fill in missing translations with `node scripts/translate-faultcodes.js` (DeepL, marked as machine translated).

## Adding Manually

### How to add language XY to the WebUI

- Download the SVG flag from [here](https://gitlab.com/catamphetamine/country-flag-icons/-/tree/master/3x2) and place in `interface/src/i18n`
- Create the folder XY in `interface/src/i18n`
- Copy `interface/src/i18n/en/index.ts` to `interface/src/i18n/XY/index.ts`
- Change in the first and last line `en` to your language and in the first lines `BaseTranslation` to `Translation`
- Edit `interface/src/i18n/XY/index.ts` and replace the English texts by your language
- Edit `interface/src/components/layout/LanguageSelector.tsx` and add the following:

```
import { ReactComponent as XYflag } from 'i18n/XY.svg';
...
        <MenuItem key="xy" value="xy">
          <XYflag style={{ width: 16, verticalAlign: 'middle' }} />
          &nbsp;XY
        </MenuItem>
```

- Navigate to the `interface` folder and type `pnpm standalone` and test the WebUI

### How to add language XY to device entities

- Edit `interface/src/project/SettingsApplication.tsx` and insert in selection box (~ line 345):

  ```ts
  <MenuItem value="xy">NewLanguage (XY)</MenuItem>
  ```

- Edit `src/system.cpp` line 45 and append `EMSESP_LOCALE_XY` to the `languages[]` array
- Edit `src/local_translations.h` and append the defines by adding  
  `#define EMSESP_LOCALE_XY "xy"`
- add your translation as `, "your text"` at the end of each `MAKE_PSTR_LIST()` inside the bracket it should look something like this:
  `MAKE_PSTR_LIST(tag, "en", "de", "nl", "se", "pl", "xy")`
- Compile, flash, test
