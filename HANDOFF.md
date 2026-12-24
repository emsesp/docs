# EMS-ESP docs: navigation work, handoff

Written 23 December 2026 from a Claude chat. It replaces the chat history: read it before starting.

## Goal

Make the EMS-ESP documentation better and easier to navigate. The site is https://docs.emsesp.org/, the repo https://github.com/proddy/docs (fork of `emsesp/docs`; both were at commit `30dd02d` when this work started).

## State

Round 1 is finished: one commit on the local branch `better-navigation`, on top of `30dd02d` (`main`). It has not been pushed.

Tested: `docusaurus build` succeeds for en, de and nl without broken-link warnings, the 14 parser tests pass, and the sidebar links to FAQ sections land on the right heading in all three languages.

### What round 1 changed

- `sidebars.js` is the only list of pages. The navbar tabs are `docSidebar` items, not dropdowns.
- Sidebars are grouped. The separate Modbus sidebar is gone; its pages are nested under Integrations.
- New sidebar links: Upgrading the firmware, Recovery App, After a crash, Fault code lookup, and the three editors.
- Nine of the 11 homepage features link to their page. Energy history and Weekly program have no page to link to.
- Footer links, and an "Edit this page" link to `emsesp/docs` (always the English source).
- Three FAQ headings have the same explicit anchor in every language: `upgrading-the-firmware`, `recovery-app`, `what-to-do-when-ems-esp-crashes`.
- Dutch and German labels were written by Claude and still need Paul's check.

No page URLs changed. Old Dutch and German links to those three FAQ headings now open the top of the FAQ.

## Next steps, in suggested order

Paul has not yet confirmed this list or its order.

### 1. Split the FAQ

About 3,600 of its 5,400 words are not FAQ. Move these `##` sections from `docs/FAQ.md` to their own pages:

| Section | Suggested page | Includes |
|---|---|---|
| Upgrading the firmware | `Upgrading` | Upgrading to 3.10.x, going back, official and custom builds, password prompts, install from URL, rollback |
| Recovery App | `Recovery-App` | everything under it |
| What to do when EMS-ESP crashes | `Crashes` | reporting and decoding a crash dump |

- Do the same in `i18n/de` and `i18n/nl` (`docusaurus-plugin-content-docs/current/`) by moving the existing translations, not by translating again.
- Replace the three FAQ `link` items in `sidebars.js` with `doc` items, and update the label keys in both `current.json` files.
- Update links to the moved anchors in: `docs/index.md` (3), `docs/Securing.md`, `docs/Building.md`, `docs/Version-Release-History.md`, and their translations.
- The moved sections link to each other with bare `#anchor` links. Those that now cross pages need the page name.
- Leave a short pointer under each old FAQ heading, with its anchor, so existing links still help. Check whether the firmware WebUI links to any FAQ anchor before removing one.

### 2. Missing pages

Write pages for Energy history and Weekly program, then link them from the homepage and add them to Features in `sidebars.js`. Take the facts from the firmware source or from Paul; do not guess.

### 3. Long pages

- `docs/Configuring.md` is 4,500 words. Application Settings, MQTT Setup, sensors and Scheduling Actions are candidates for their own pages.
- `docs/tips-and-tricks.md` has a 3,200-word Home Assistant template for the GB192. Collapse it in `<details>`.

### 4. Thin device pages

Extension, Switches and Alert list one module each. Consider merging the small module pages into one, with redirects from the old URLs.

### 5. Version accuracy

- The docs describe 3.10.0 features as available, but the newest release tag found on `emsesp/EMS-ESP32` was v3.9.1. Decide with Paul whether to mark them as "coming soon".
- `FALLBACK` in `src/components/LatestReleases.js` still says stable 3.8.1 and dev 3.9.0-dev. It is shown when https://emsesp.org/versions.json fails to load.

## Working in this repo

- Node 26 or newer and pnpm 12.
- `pnpm start` runs the English site. `pnpm build` builds all three languages (about a minute). `pnpm test` runs the parser tests.
- Edit English in `docs/`. `scripts/translate.js` generates de and nl with DeepL; use `--file` and `--dry-run`, because `--force` overwrites existing translations.
- After changing a sidebar, navbar or footer label, run `pnpm write-translations --locale de` and `--locale nl`, then translate the new keys.
- Heading anchors are written as `\{#anchor\}`. Give a heading one if it is linked from elsewhere, because translated headings otherwise get different anchors.
- `onBrokenLinks` is only `warn`, so read the build output.

## Reference sites

React Native, Ionic, Jest and WebdriverIO are Docusaurus sites with public source. Suggested approach: Jest for structure, Ionic for visual ideas.
