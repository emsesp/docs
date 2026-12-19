#!/usr/bin/env node

/**
 * Fills in the missing translations in translations/locale_translations.h using DeepL.
 *
 * - The English text is the source. Every language slot that is empty (or missing at the
 *   end of the line) is translated.
 * - Generated translations get a "*" appended so they can be recognized as machine
 *   generated (and reviewed later). Existing translations are never touched.
 * - Like the translation editor, only entries in "// * <section>" blocks are processed.
 *   Entries following a plain comment (until the next "// * <section>") are skipped,
 *   unless --include-ignored is given.
 *
 * Usage:
 *   DEEPL_API_KEY=xxx node scripts/translate-locale.js [options]
 *
 * Options:
 *   --file <path>        locale file (default: translations/locale_translations.h)
 *   --locale <code>      only translate this language (e.g. de). Can be repeated.
 *   --include-ignored    also process entries the translation editor ignores
 *   --dry-run            show what would be translated, don't write the file
 */

const fs = require('fs');
const path = require('path');
const {DEEPL_LANG, deepl, sleep} = require('./deepl');
const {parseLocaleFile, serializeLocaleFile} = require('../src/components/TranslationEditor/parser.js');

const MARKER = '*';

const BATCH_SIZE = 50;
const DELAY_MS = 250;

// ---------------------------------------------------------------------------
// command line

const args = process.argv.slice(2);
const options = {
  file: path.join(__dirname, '..', 'translations', 'locale_translations.h'),
  locales: [],
  includeIgnored: false,
  dryRun: false,
};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--file' && args[i + 1]) {
    options.file = path.resolve(args[++i]);
  } else if (a === '--locale' && args[i + 1]) {
    options.locales.push(args[++i]);
  } else if (a === '--include-ignored') {
    options.includeIgnored = true;
  } else if (a === '--dry-run') {
    options.dryRun = true;
  } else {
    console.error(`Unknown option: ${a}`);
    process.exit(1);
  }
}

const DEEPL_API_KEY = process.env.DEEPL_API_KEY;
if (!DEEPL_API_KEY && !options.dryRun) {
  console.error('Error: DEEPL_API_KEY environment variable not set');
  console.error('Get your free API key at: https://www.deepl.com/pro-api');
  process.exit(1);
}


// ---------------------------------------------------------------------------
// DeepL

const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unescapeXml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

// things that must not be translated: product name, printf style and {} / <> placeholders
const PROTECT = /EMS-ESP|%[-+ #0]*\d*(?:\.\d+)?[a-zA-Z]|\{[^}]*\}|<[^>]*>/g;

function protect(text) {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(PROTECT)) {
    out += escapeXml(text.slice(last, m.index)) + '<x>' + escapeXml(m[0]) + '</x>';
    last = m.index + m[0].length;
  }
  return out + escapeXml(text.slice(last));
}

function unprotect(text) {
  return unescapeXml(text.replace(/<\/?x>/g, ''));
}

async function deeplTranslate(texts, lang) {
  const body = new URLSearchParams();
  for (const t of texts) body.append('text', protect(t));
  body.set('source_lang', 'EN');
  body.set('target_lang', DEEPL_LANG[lang]);
  body.set('tag_handling', 'xml');
  body.set('ignore_tags', 'x');
  body.set('context', 'Short labels, commands and descriptions of a heating system controller (EMS-ESP).');
  return (await deepl(body)).map(unprotect);
}

// ---------------------------------------------------------------------------
// main

async function main() {
  const text = fs.readFileSync(options.file, 'utf8');
  const bom = text.startsWith('\uFEFF') ? '\uFEFF' : '';
  const doc = parseLocaleFile(text.slice(bom.length), {includeIgnored: options.includeIgnored});
  const {languages} = doc;
  if (languages[0] !== 'en') {
    throw new Error(`First language must be "en", found "${languages[0]}"`);
  }

  const targets = languages
    .map((code, index) => ({code, index}))
    .filter((l) => l.index > 0 && (options.locales.length === 0 || options.locales.includes(l.code)));
  for (const t of targets) {
    if (!DEEPL_LANG[t.code]) throw new Error(`No DeepL language mapping for "${t.code}", add it to DEEPL_LANG`);
  }
  for (const code of options.locales) {
    if (!languages.includes(code)) throw new Error(`Unknown locale "${code}" (available: ${languages.join(', ')})`);
  }

  // find the entries with missing translations
  const work = []; // {entry, missing: [language index]}
  for (const entry of doc.lines) {
    // skip ignored blocks (parsed as raw lines) and entries with nothing to translate (e.g. "%", "°C", "1")
    if (entry.kind !== 'entry' || !/\p{L}/u.test(entry.values[0])) continue;
    const missing = targets.filter((t) => entry.values[t.index] === '').map((t) => t.index);
    if (missing.length) work.push({entry, missing});
  }

  const total = work.reduce((n, w) => n + w.missing.length, 0);
  console.log(`${work.length} entries with ${total} missing translations (${targets.map((t) => t.code).join(', ')})`);
  if (total === 0) return;

  let done = 0;
  let failed = 0;
  let fatal = null;
  for (const t of targets) {
    if (fatal) break;
    const items = work.filter((w) => w.missing.includes(t.index));
    if (!items.length) continue;

    // translate each distinct English text only once
    const unique = [...new Set(items.map((w) => w.entry.values[0]))];
    const result = new Map();
    console.log(`\n${t.code}: translating ${unique.length} texts...`);

    if (options.dryRun) {
      unique.forEach((u) => console.log(`  [${t.code}] ${u}`));
      continue;
    }

    for (let i = 0; i < unique.length; i += BATCH_SIZE) {
      const batch = unique.slice(i, i + BATCH_SIZE);
      try {
        const translated = await deeplTranslate(batch, t.code);
        batch.forEach((src, n) => result.set(src, translated[n]));
      } catch (err) {
        console.error(`  ${t.code}: ${err.message}`);
        failed += batch.length;
        if (/ 456 /.test(err.message) || / 403 /.test(err.message)) {
          // quota exceeded / bad key: stop, but still write what was already translated (and paid for)
          fatal = err;
          break;
        }
      }
      await sleep(DELAY_MS);
    }

    for (const w of items) {
      const tr = result.get(w.entry.values[0]);
      if (tr && tr.trim() !== '') {
        w.entry.values[t.index] = tr.trim() + MARKER;
        w.entry.edited = true; // only edited entries are re-formatted, the rest is written back as read
        done++;
      }
    }
  }

  if (options.dryRun) {
    console.log('\nDry run, nothing written.');
    return;
  }

  fs.writeFileSync(options.file, bom + serializeLocaleFile(doc), 'utf8');
  console.log(`\nAdded ${done} translations (marked with "${MARKER}")${failed ? `, ${failed} failed` : ''}.`);
  console.log(`Updated ${options.file}`);
  if (fatal) throw fatal;
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
