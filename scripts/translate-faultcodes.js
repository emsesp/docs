#!/usr/bin/env node

/**
 * Fills in the missing translations of the fault code lists using DeepL.
 *
 * The lists live in their own repository (entries/{codes.json,texts/<lang>.json} for the fault codes, which exist once,
 * and brands/<brand>/{brand.json,texts/<lang>.json} for the notice and the class texts, see FORMAT.md there; the older
 * layout with brands/<brand>/codes.json is still understood) and are edited with the Fault Code Editor (src/components/FaultCodeEditor). Like the entity and WebUI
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
 *   --dir <path>        the repository with the lists (default: ../faultcodes)
 *   --brand <name>      only this manufacturer (can be repeated; default: all)
 *   --locale <code>     only this language (can be repeated; default: every language the brand has)
 *   --add-lang <code>   also create this language (a new file texts/<code>.json)
 *   --dry-run           show what would be translated, don't call DeepL and don't write files
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const {DEEPL_LANG, deepl, sleep} = require('./deepl');

// DeepL wants the plain language for the source
const DEEPL_SOURCE = (code) => DEEPL_LANG[code].split('-')[0];

const BATCH_SIZE = 50;
const DELAY_MS = 250;

// ---------------------------------------------------------------------------
// command line

const args = process.argv.slice(2);
const options = {
  dir: path.join(__dirname, '..', '..', 'faultcodes'),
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

// the entries layout: every fault code exists once in entries/, a brand only points to it
const ENTRIES = () => path.join(options.dir, 'entries');
const hasEntries = () => fs.existsSync(path.join(ENTRIES(), 'codes.json'));

// where an entry is used by a brand: null = not at all
const scopeIn = (applies, brand) => {
  for (const t of applies) {
    if (t === brand || t.startsWith(`${brand}:`)) return t;
  }
  return null;
};

function formatEntryTexts(lang, rows, codes) {
  const ids = rows.map((r) => r[0]).filter((id) => codes[id]);
  const lines = ids.map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(codes[id])}`);
  return `{\n  "lang": ${JSON.stringify(lang)},\n  "codes": {\n${lines.join(',\n')}\n  }\n}\n`;
}

function formatBrandTexts(t) {
  const lines = [`  "lang": ${JSON.stringify(t.lang)}`];
  if (t.notice !== undefined) lines.push(`  "notice": ${JSON.stringify(t.notice)}`);
  const cls = Object.entries(t.classes ?? {}).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
  lines.push(`  "classes": {\n${cls.join(',\n')}\n  }`);
  return `{\n${lines.join(',\n')}\n}\n`;
}

// "from" on a machine translation: six characters of a hash of the original text it was made from (same as srcHash() in
// tools/lib.mjs of the lists). A translation whose original was corrected since is translated again.
const srcHash = (x) =>
  crypto.createHash('sha1').update(`${x?.title ?? ''}\n${x?.cause ?? ''}\n${x?.fix ?? ''}`).digest('hex').slice(0, 6);
const isStale = (own, src) => Boolean(own && own.machine && own.from && src && own.from !== srcHash(src));

// ---------------------------------------------------------------------------
// DeepL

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
  return (await deepl(body)).map(unprotect);
}

// ---------------------------------------------------------------------------
// main

// the lines of a text: the unit that is sent to DeepL (so the line breaks stay)
const linesOf = (t) => String(t ?? '').split('\n');

async function translateBrand(name) {
  const dir = path.join(options.dir, 'brands', name);
  const brand = readJson(path.join(dir, 'brand.json'));
  const entries = hasEntries();
  const rows = entries ? readJson(path.join(ENTRIES(), 'codes.json')) : [];
  const codes = entries ? rows.filter((r) => scopeIn(r[4], name) !== null) : readJson(path.join(dir, 'codes.json'));
  const order = codes.map((r) => r[0]);
  const source = brand.default;
  // the texts of one language: brand part (notice, classes) and the texts of the codes of this brand
  const entryFile = (l) => path.join(ENTRIES(), 'texts', `${l}.json`);
  const loadLang = (l) => {
    const bf = path.join(dir, 'texts', `${l}.json`);
    if (!entries) return fs.existsSync(bf) ? readJson(bf) : null;
    const b = fs.existsSync(bf) ? readJson(bf) : null;
    const ef = fs.existsSync(entryFile(l)) ? readJson(entryFile(l)) : null;
    if (!b && !ef) return null;
    const mine = {};
    for (const id of order) if (ef?.codes?.[id]) mine[id] = ef.codes[id];
    return {...(b ?? {lang: l, classes: {}}), lang: l, codes: mine};
  };
  const original = loadLang(source);
  if (!DEEPL_LANG[source]) throw new Error(`No DeepL language mapping for "${source}"`);

  const have = [
    ...new Set(
      [path.join(dir, 'texts'), ...(entries ? [path.join(ENTRIES(), 'texts')] : [])]
        .filter((d) => fs.existsSync(d))
        .flatMap((d) => fs.readdirSync(d))
        .filter((f) => f.endsWith('.json'))
        .map((f) => f.slice(0, -5)),
    ),
  ];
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
    const t = loadLang(lang) ?? {lang, classes: {}, codes: {}};
    // what is missing: the class texts and the codes that have no text in this language
    const classTodo = Object.keys(original.classes ?? {}).filter((id) => !t.classes?.[id]);
    const codeTodo = order.filter(
      (id) => original.codes?.[id] && (!t.codes?.[id] || isStale(t.codes[id], original.codes[id]))
    );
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
      next.codes[id] = {title: tr(o.title), cause: tr(o.cause), fix: tr(o.fix), machine: true, from: srcHash(o)};
    });
    if (entries) {
      // the translations of shared entries are written once, for every brand that uses them
      const ef = fs.existsSync(entryFile(lang)) ? readJson(entryFile(lang)) : {lang, codes: {}};
      fs.mkdirSync(path.dirname(entryFile(lang)), {recursive: true});
      fs.mkdirSync(path.dirname(file), {recursive: true});
      fs.writeFileSync(entryFile(lang), formatEntryTexts(lang, rows, {...ef.codes, ...next.codes}), 'utf8');
      fs.writeFileSync(file, formatBrandTexts(next), 'utf8');
      console.log(`  wrote ${path.relative(options.dir, entryFile(lang))} and ${path.relative(options.dir, file)}`);
    } else {
      fs.writeFileSync(file, formatTexts(next, order), 'utf8');
      console.log(`  wrote ${path.relative(options.dir, file)}`);
    }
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
