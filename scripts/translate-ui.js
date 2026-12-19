#!/usr/bin/env node

/**
 * Translate Docusaurus UI elements (navbar, footer, sidebars)
 * 
 * This script translates the UI element labels in the i18n JSON files
 * using the DeepL API.
 * 
 * Usage:
 *   node scripts/translate-ui.js [options]
 * 
 * Options:
 *   --locale <de|nl>           Translate specific locale only
 *   --dry-run                  Preview without writing files
 *   --force                    Re-translate labels that are already translated
 *
 * The English text is read from i18n/en/...; by default only labels that are
 * missing or still in English are translated, so hand-made fixes are kept.
 */

const fs = require('fs').promises;
const path = require('path');
const { deepl, deeplLang } = require('./deepl');

// Parse command line arguments
const args = process.argv.slice(2);
const options = {
  locale: null,
  dryRun: false,
  force: false,
};

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--locale' && args[i + 1]) {
    options.locale = args[++i];
  } else if (args[i] === '--dry-run') {
    options.dryRun = true;
  } else if (args[i] === '--force') {
    options.force = true;
  }
}

const DEEPL_API_KEY = process.env.DEEPL_API_KEY;

const localeNames = {
  de: 'German',
  nl: 'Dutch',
};

/**
 * Translate using DeepL
 */
async function translate(text, targetLang) {
  const [translated] = await deepl(new URLSearchParams({
    text: text,
    target_lang: deeplLang(targetLang),
    source_lang: 'EN',
  }));
  return translated;
}

const readJson = async (file) => {
  try {
    return JSON.parse(await fs.readFile(file, 'utf-8'));
  } catch (e) {
    if (e.code === 'ENOENT') return {};
    throw e;
  }
};

/**
 * Translate the English labels of enPath into the locale file at filePath.
 * Only labels that are missing or still equal the English text are sent,
 * unless --force is given. Returns the merged JSON.
 */
async function translateJsonFile(enPath, filePath, targetLang) {
  const en = JSON.parse(await fs.readFile(enPath, 'utf-8'));
  const result = await readJson(filePath);

  for (const [key, value] of Object.entries(en)) {
    if (!value || typeof value !== 'object' || !value.message) continue;
    const current = result[key];
    if (!options.force && current?.message && current.message !== value.message) continue;

    console.log(`  Translating: "${value.message}"`);
    const translated = await translate(value.message, targetLang);
    console.log(`  → "${translated}"`);
    result[key] = { ...value, ...current, message: translated };

    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  return result;
}

const FILES = [
  ['docusaurus-theme-classic', 'navbar.json'],
  ['docusaurus-theme-classic', 'footer.json'],
  ['docusaurus-plugin-content-docs', 'current.json'],
];

/**
 * Main function
 */
async function main() {
  console.log('🎨 EMS-ESP UI Translation Tool\n');
  console.log(`Mode: ${options.dryRun ? 'DRY RUN' : 'LIVE'}\n`);

  // Validate API key
  if (!DEEPL_API_KEY) {
    console.error('❌ Error: DEEPL_API_KEY environment variable not set');
    process.exit(1);
  }

  if (options.locale && !localeNames[options.locale]) {
    console.error(`❌ Error: unknown locale "${options.locale}" (available: ${Object.keys(localeNames).join(', ')})`);
    process.exit(1);
  }

  const locales = options.locale ? [options.locale] : Object.keys(localeNames);
  const i18nDir = path.join(__dirname, '..', 'i18n');

  for (const locale of locales) {
    console.log(`\n🌍 Translating to ${localeNames[locale]} (${locale})\n`);

    for (const [dir, name] of FILES) {
      const filePath = path.join(i18nDir, locale, dir, name);
      console.log(`📝 ${name}:`);
      const translations = await translateJsonFile(path.join(i18nDir, 'en', dir, name), filePath, locale);

      if (!options.dryRun) {
        await fs.writeFile(filePath, JSON.stringify(translations, null, 2) + '\n', 'utf-8');
        console.log(`✅ Saved ${name}\n`);
      }
    }
  }

  console.log('\n✨ UI translation complete!');
  
  if (options.dryRun) {
    console.log('💡 This was a dry run. Use without --dry-run to save files.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

