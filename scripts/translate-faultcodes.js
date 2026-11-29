#!/usr/bin/env node

/**
 * Fills in the missing translations of the fault code lists using DeepL.
 *
 * The lists live in their own repository (brands/<brand>/{brand.json,codes.json,texts/<lang>.json}, see FORMAT.md
 * there) and are edited with the Fault Code Editor (src/components/FaultCodeEditor). Like the entity and WebUI
 * translation scripts, this one never touches an existing translation.
 *
 * - The texts of the original language of the brand (brand.json "default") are the source.
 * - Every code that has no text in a target language is translated: title, cause and remedy.
 * - Generated texts get "machine": true, so the Web UI shows a hint and a person can check them later.
 *   The editor removes the mark when somebody changes the text or ticks "checked".
 * - Texts are translated line by line, so the line breaks of the lists stay.
 *
 * Usage:
 *   DEEPL_API_KEY=xxx node scripts/translate-faultcodes.js --dir <clone of the lists> [options]
 *
 * Options:
 *   --dir <path>        the repository with the lists (default: ../EMS-ESP-faultcodes)
 *   --brand <name>      only this manufacturer (can be repeated; default: all)
 *   --locale <code>     only this language (can be repeated; default: every language the brand has)
 *   --add-lang <code>   also create this language (a new file texts/<code>.json)
 *   --dry-run           show what would be translated, don't call DeepL and don't write files
 */

const fs = require('fs');
const path = require('path');

// our language code -> DeepL language code (the same languages as translate-locale.js, plus the editor's)
const DEEPL_LANG = {
  de: 'DE',
  en: 'EN-GB',
  nl: 'NL',
  sv: 'SV',
  pl: 'PL',
  no: 'NB',
  fr: 'FR',
  tr: 'TR',
  it: 'IT',
  sk: 'SK',
  cs: 'CS',
  hu: 'HU',
  es: 'ES',
  pt: 'PT-PT',
  da: 'DA',
  ru: 'RU',
  zh: 'ZH',
};
// DeepL wants the plain language for the source
const DEEPL_SOURCE = (code) => DEEPL_LANG[code].split('-')[0];

const BATCH_SIZE = 50;
const DELAY_MS = 250;

// ---------------------------------------------------------------------------
// command line

const args = process.argv.slice(2);
const options = {
  dir: path.join(__dirname, '..', '..', 'EMS-ESP-faultcodes'),
  brands: [],
  locales: [],
  addLangs: [],
  dryRun: false,
};
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--dir' && args[i + 1]) {
    options.dir = path.resolve(args[++i]);
  } else if (a === '--brand' && args[i + 1]) {
    options.brands.push(args[++i]);
  } else if (a === '--locale' && args[i + 1]) {
    options.locales.push(args[++i]);
  } else if (a === '--add-lang' && args[i + 1]) {
    options.addLangs.push(args[++i]);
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
// the files of the lists (the same format as the editor and tools/lib.mjs of the lists repository)

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function formatTexts(t, order) {
  const lines = [`  "lang": ${JSON.stringify(t.lang)}`];
  if (t.notice !== undefined) {
    lines.push(`  "notice": ${JSON.stringify(t.notice)}`);
  }
  const cls = Object.entries(t.classes ?? {}).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  lines.push(`  "classes": {\n${cls.join(',\n')}\n  }`);
  const ids = [...order.filter((id) => t.codes?.[id]), ...Object.keys(t.codes ?? {}).filter((id) => !order.includes(id))];
  const codes = ids.map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(t.codes[id])}`);
  lines.push(`  "codes": {\n${codes.join(',\n')}\n  }`);
  return `{\n${lines.join(',\n')}\n}\n`;
}

// ---------------------------------------------------------------------------
// DeepL

const apiUrl = () =>
  DEEPL_API_KEY.endsWith(':fx') ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const unescapeXml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

// things that must not be translated: product and part names, codes, units, placeholders
const PROTECT = /EMS-ESP|\b[A-Z]{2,}[0-9]*[A-Za-z0-9/-]*\b(?=\s|$|[.,;:)])|\{[^}]*\}|<[^>]*>|\d+(?:[.,]\d+)?\s?(?:°C|V AC|V|bar|Pa|A|µA|kΩ|Ω|K|%)/g;

function protect(text) {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(PROTECT)) {
    out += escapeXml(text.slice(last, m.index)) + '<x>' + escapeXml(m[0]) + '</x>';
    last = m.index + m[0].length;
  }
  return out + escapeXml(text.slice(last));
}

const unprotect = (text) => unescapeXml(text.replace(/<\/?x>/g, ''));

async function deeplTranslate(texts, source, target) {
  const body = new URLSearchParams();
  for (const t of texts) body.append('text', protect(t));
  body.set('source_lang', DEEPL_SOURCE(source));
  body.set('target_lang', DEEPL_LANG[target]);
  body.set('tag_handling', 'xml');
  body.set('ignore_tags', 'x');
  body.set('context', 'Fault codes and service messages of a heating boiler: short titles, possible causes and remedies for an installer.');

  for (let attempt = 1; ; attempt++) {
    const res = await fetch(apiUrl(), {
      method: 'POST',
      headers: {Authorization: `DeepL-Auth-Key ${DEEPL_API_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded'},
      body,
    });
    if (res.ok) {
      const data = await res.json();
      return data.translations.map((t) => unprotect(t.text));
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      await sleep(1000 * attempt * attempt);
      continue;
    }
    throw new Error(`DeepL API error: ${res.status} - ${await res.text()}`);
  }
}

// ---------------------------------------------------------------------------
// main

// the lines of a text: the unit that is sent to DeepL (so the line breaks stay)
const linesOf = (t) => String(t ?? '').split('\n');

async function translateBrand(name) {
  const dir = path.join(options.dir, 'brands', name);
  const brand = readJson(path.join(dir, 'brand.json'));
  const codes = readJson(path.join(dir, 'codes.json'));
  const order = codes.map((r) => r[0]);
  const source = brand.default;
  const original = readJson(path.join(dir, 'texts', `${source}.json`));
  if (!DEEPL_LANG[source]) throw new Error(`No DeepL language mapping for "${source}"`);

  const have = fs
    .readdirSync(path.join(dir, 'texts'))
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.slice(0, -5));
  const wanted = [...new Set([...have, ...options.addLangs])].filter(
    (l) => l !== source && (options.locales.length === 0 || options.locales.includes(l) || options.addLangs.includes(l)),
  );
  for (const l of wanted) {
    if (!DEEPL_LANG[l]) throw new Error(`No DeepL language mapping for "${l}", add it to DEEPL_LANG`);
  }
  if (!wanted.length) {
    console.log(`${name}: no target language`);
    return;
  }

  for (const lang of wanted) {
    const file = path.join(dir, 'texts', `${lang}.json`);
    const t = fs.existsSync(file) ? readJson(file) : {lang, classes: {}, codes: {}};
    // what is missing: the class texts and the codes that have no text in this language
    const classTodo = Object.keys(original.classes ?? {}).filter((id) => !t.classes?.[id]);
    const codeTodo = order.filter((id) => original.codes?.[id] && !t.codes?.[id]);
    const noticeTodo = t.notice === undefined && original.notice !== undefined;

    const units = new Set();
    const add = (s) => linesOf(s).forEach((l) => /\p{L}/u.test(l) && units.add(l));
    classTodo.forEach((id) => {
      add(original.classes[id].title);
      add(original.classes[id].meaning);
    });
    codeTodo.forEach((id) => {
      add(original.codes[id].title);
      add(original.codes[id].cause);
      add(original.codes[id].fix);
    });
    if (noticeTodo) add(original.notice);

    console.log(`${name} ${lang}: ${codeTodo.length} codes, ${classTodo.length} types, ${units.size} different lines to translate`);
    if (options.dryRun || units.size === 0) continue;

    const list = [...units];
    const result = new Map();
    for (let i = 0; i < list.length; i += BATCH_SIZE) {
      const batch = list.slice(i, i + BATCH_SIZE);
      const out = await deeplTranslate(batch, source, lang);
      batch.forEach((s, k) => result.set(s, out[k]));
      process.stdout.write(`\r  ${Math.min(i + BATCH_SIZE, list.length)} / ${list.length}`);
      await sleep(DELAY_MS);
    }
    process.stdout.write('\n');

    const tr = (s) =>
      linesOf(s)
        .map((l) => (result.has(l) ? result.get(l) : l))
        .join('\n');
    const next = {...t, lang, classes: {...(t.classes ?? {})}, codes: {...(t.codes ?? {})}};
    if (noticeTodo) next.notice = tr(original.notice);
    classTodo.forEach((id) => {
      next.classes[id] = {title: tr(original.classes[id].title), meaning: tr(original.classes[id].meaning)};
    });
    codeTodo.forEach((id) => {
      const o = original.codes[id];
      next.codes[id] = {title: tr(o.title), cause: tr(o.cause), fix: tr(o.fix), machine: true};
    });
    fs.writeFileSync(file, formatTexts(next, order), 'utf8');
    console.log(`  wrote ${path.relative(options.dir, file)}`);
  }
}

async function main() {
  const brandsDir = path.join(options.dir, 'brands');
  if (!fs.existsSync(brandsDir)) {
    throw new Error(`No brands folder in ${options.dir}. Use --dir <path to the repository with the fault code lists>`);
  }
  const all = fs.readdirSync(brandsDir, {withFileTypes: true}).filter((d) => d.isDirectory()).map((d) => d.name);
  const brands = options.brands.length ? options.brands : all;
  for (const b of brands) {
    if (!all.includes(b)) throw new Error(`Unknown brand "${b}" (available: ${all.join(', ')})`);
  }
  for (const b of brands) {
    await translateBrand(b);
  }
  if (options.dryRun) console.log('\nDry run: nothing was translated or written.');
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
