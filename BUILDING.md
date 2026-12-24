# Build instructions for EMS-ESP Documentation

Built on [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Editing Articles

Edit only files in `/docs` folder.

Use strict markdown syntax. See [Markdown Cheatsheet](https://www.markdownguide.org/cheat-sheet/) for a quick reference.

### Markdown Enhancements

#### Admonitions

Docusaurus supports admonitions using the `:::` syntax:

```markdown
:::info
This is an info box
:::

:::tip
This is a tip
:::

:::warning
This is a warning
:::

:::danger
This is a danger alert
:::

:::note
This is a note
:::
```

#### Definition Lists

Standard markdown definition lists are supported:

```markdown
Term 1
: Definition 1

Term 2
: Definition 2
```

#### Code Blocks

Use standard markdown code fences with optional language specification:

````markdown
```javascript
const example = 'code'
```
````

## Installing

### Prerequisites

- Node.js 26+ (pinned in `.nvmrc`) and pnpm

### Setup

Install dependencies:

```bash
pnpm install
```

### Updating dependencies

```bash
pnpm update --latest
```

## Development

### Testing locally - one locale only

```bash
pnpm fast
```

You can also use `pnpn start` but it will build slower.

This starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

Visit [http://localhost:3000](http://localhost:3000)

## Building

To create a production build and test all languages:

```bash
pnpm build && pnpm serve
```

This generates static content into the `build` directory for all languages and can be served using any static contents hosting service.

### Serving production build

To test the production build locally:

```bash
pnpm serve
```

### Production

Fix spellings:

```sh
npx cspell "**"
```

After checking in your changes, Cloudflare Pages will automatically build and deploy the changes to [https://emsesp.org](https://emsesp.org).

## Translations

We now have automated translation scripts that use AI (DeepL) to translate.

Add a secret key to your local environment called `DEEPL_API_KEY` with the value of your DeepL API key. You can get one from [DeepL](https://www.deepl.com/pro-api).

```bash
export DEEPL_API_KEY=your-deepl-api-key
```

Use `--force` to overwrite existing translations.

```sh
# Test with one file first (dry run)
pnpm translate -- --force --file About.md --dry-run

# If it looks good, translate for real
pnpm translate -- --force --file About.md

# Translate all documentation files
pnpm translate --force

# Translate UI elements - navbar, footer, sidebar and button labels only
pnpm translate-ui --force

# Test your translations with the specific language (not fast and start will not work for translations)
pnpm build && pnpm serve
```

### Updating outdated translations

Finds the pages that changed after their German or Dutch translation did:

```sh
# List them, without calling DeepL
pnpm translate-changed --list

# Translate them again. This overwrites the whole file, so check the result with git diff
pnpm translate-changed --write

# Only some pages or one language
pnpm translate-changed --write --file Support.md --file EMS-bus.md --locale de
```

If a listed page needs no new translation, edit and commit its translation to take it off the list.

### Handling specific languages

Use `--locale [de|nl]` to translate to a specific language only.

```sh
# Translate using node directly, example: translate Commands.md to German
node scripts/translate.js --force --file docs/Commands.md --locale de

# Test German translations only
pnpm build && pnpm serve --locale de
```

### 📊 What Gets Translated

#### Documentation Files (translate.js)

- ✅ All markdown content
- ✅ Headers and paragraphs
- ✅ Lists and tables
- ❌ Code blocks (preserved as-is)
- ❌ URLs and links (preserved as-is)
- ❌ Frontmatter (preserved as-is)
- ❌ Technical terms (preserved: EMS-ESP, MQTT, etc.)

#### UI Elements (translate-ui.js)

- ✅ Navbar labels (Home, Devices, etc.)
- ✅ Footer text
- ✅ Sidebar labels
- ✅ Button labels

### Filling in missing firmware translations

`translations/locale_translations.h` holds the translations used by the EMS-ESP firmware. Any language that is empty is filled in with DeepL, using the English text as the source:

```sh
# List what would be translated, without calling DeepL or writing anything
pnpm translate-locale -- --dry-run

# Translate all missing entries, for all languages
pnpm translate-locale

# Only one language (can be repeated)
pnpm translate-locale -- --locale nl
```

- Existing translations are never changed.
- Every generated translation has a `*` added to the end (e.g. `"fabrieksinstelling*"`) so it is clear it was machine translated and should be reviewed. Remove the `*` once checked.
- Like the Translation Editor, only entries under a `// * <section>` header are processed. Use `--include-ignored` to also process entries after a plain comment.
- `EMS-ESP`, `%d`-style codes and `{...}`/`<...>` placeholders are not translated.
- Use `--file <path>` to work on a different locale file.

## Searching

### Algolia

Algolia is used for searching the documentation. The configuration is in the `docusaurus.config.js` file, the Algolia API key is in the `ALGOLIA_API_KEY` environment variable.

The search is updated automatically every week on a Sunday.