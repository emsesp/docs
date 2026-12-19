// Round-trip test: the translation editors must write every real file back unchanged.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parseLocaleFile, serializeLocaleFile, formatEntry} from '../src/components/TranslationEditor/parser.js';
import {parseI18nFile, serializeI18nFile} from '../src/components/WebUITranslationEditor/parser.js';

const root = new URL('../translations/', import.meta.url);

test('locale_translations.h round-trips', () => {
  const text = fs.readFileSync(new URL('locale_translations.h', root), 'utf8').replace(/^\uFEFF/, '');
  const doc = parseLocaleFile(text);
  assert.equal(doc.unparsed, 0);
  assert.equal(serializeLocaleFile(doc), text);
  // re-formatting an unedited entry must not change it (minimal diffs)
  for (const l of doc.lines) if (l.kind === 'entry') assert.equal(formatEntry(l), l.raw);
});

for (const lang of fs.readdirSync(new URL('i18n/', root))) {
  test(`i18n/${lang}/index.ts round-trips`, () => {
    const text = fs.readFileSync(new URL(`i18n/${lang}/index.ts`, root), 'utf8');
    const file = parseI18nFile(text);
    assert.equal(file.unparsed, 0);
    // writing every entry back with its own value must give the same file
    const same = new Map(file.lines.filter((l) => l.kind === 'entry').map((l) => [l.id, l.value]));
    assert.equal(serializeI18nFile(file, same), text);
  });
}

// The fault code editor writes the files of the faultcodes repository: they must come back unchanged
// (the format of tools/lib.mjs there), or every save would show up as a change to every file.
import {newState, serialize, dirtyFiles, setTextField} from '../src/components/FaultCodeEditor/model.js';

test('fault code lists round-trip', () => {
  const dir = new URL('fixtures/faultcodes/', import.meta.url);
  const read = (f) => fs.readFileSync(new URL(f, dir), 'utf8');
  const files = {'brand.json': read('brand.json'), 'codes.json': read('codes.json')};
  const texts = {};
  for (const l of ['en', 'de']) {
    files[`texts/${l}.json`] = read(`texts/${l}.json`);
    texts[l] = JSON.parse(files[`texts/${l}.json`]);
  }
  const st = newState('testbrand', JSON.parse(files['brand.json']), JSON.parse(files['codes.json']), texts);
  assert.deepEqual(serialize(st), files);
  assert.deepEqual(dirtyFiles(st), []);
  // one changed text changes only its own file
  assert.deepEqual(dirtyFiles(setTextField(st, 'de', 't-0002', 'title', 'Fühler')), ['texts/de.json']);
});
