// The entries layout of the fault code lists: a brand is a view on entries/, and saving a brand must keep what other
// brands use (see FORMAT.md of the faultcodes repository).
import test from 'node:test';
import assert from 'node:assert/strict';
import {buildView, mergeStore, serialize, dirtyFiles, entryKey} from '../src/components/FaultCodeEditor/model.js';

const store = () => ({
  rows: [
    ['b-1', 'A1', 1, 'x', ['buderus', 'bosch:hp']],
    ['b-2', 'A2', null, 'x', ['buderus']],
    ['c-1', 'C1', 5, 'x', ['bosch']],
  ],
  texts: {
    de: {lang: 'de', codes: {'b-1': {title: 'eins', cause: '', fix: ''}, 'b-2': {title: 'zwei', cause: '', fix: ''}, 'c-1': {title: 'c', cause: '', fix: ''}}},
  },
});
const brandTexts = {de: {lang: 'de', notice: 'n', classes: {x: {title: 'X', meaning: ''}}}};
const brand = {brand: 'bosch', version: '2026-01-01', default: 'de', classes: {x: {severity: 'warn'}}, scopes: {hp: {name: 'HP', products: [1]}}};

test('a brand sees its own entries, with the scope', () => {
  const v = buildView('bosch', store(), brandTexts);
  assert.deepEqual(v.codes, [['b-1', 'A1', 1, 'x', 'hp'], ['c-1', 'C1', 5, 'x']]);
  assert.equal(v.texts.de.codes['b-1'].title, 'eins');
  assert.equal(v.texts.de.codes['b-2'], undefined);
});

test('saving a brand without changes gives the same entries', () => {
  const s = store();
  const v = buildView('bosch', s, brandTexts);
  assert.deepEqual(mergeStore('bosch', v, s), s);
});

test('removing an entry from one brand keeps it for the other brand', () => {
  const s = store();
  const v = buildView('bosch', s, brandTexts);
  v.codes = v.codes.filter((r) => r[0] !== 'b-1');
  const m = mergeStore('bosch', v, s);
  assert.deepEqual(m.rows.find((r) => r[0] === 'b-1')[4], ['buderus']);
  assert.ok(m.texts.de.codes['b-1']);
});

test('an entry that no brand uses any more is removed, a new one is added', () => {
  const s = store();
  const v = buildView('bosch', s, brandTexts);
  v.codes = v.codes.filter((r) => r[0] !== 'c-1');
  v.codes.push(['c-2', 'C2', null, 'x']);
  v.texts.de.codes['c-2'] = {title: 'neu', cause: '', fix: ''};
  const m = mergeStore('bosch', v, s);
  assert.equal(m.rows.find((r) => r[0] === 'c-1'), undefined);
  assert.deepEqual(m.rows.find((r) => r[0] === 'c-2')[4], ['bosch']);
  assert.equal(JSON.stringify(m.texts.de.codes).includes('c-1'), true); // the text stays in the store ...
  const files = serialize({name: 'bosch', brand, ...v}, s);
  assert.equal(files['entries/texts/de.json'].includes('"c-1"'), false); // ... but is not written (no entry)
});

test('only the changed files are reported', () => {
  const s = store();
  const v = buildView('bosch', s, brandTexts);
  const st = {name: 'bosch', brand, codes: v.codes, texts: v.texts, store: s};
  st.orig = JSON.parse(JSON.stringify({name: 'bosch', brand, codes: v.codes, texts: v.texts}));
  assert.deepEqual(dirtyFiles(st), []);
  st.texts = JSON.parse(JSON.stringify(st.texts));
  st.texts.de.codes['b-1'].title = 'geändert';
  assert.deepEqual(dirtyFiles(st), ['entries/texts/de.json']);
});

test('the key of a new entry comes from its code and number', () => {
  assert.equal(entryKey('A11', 1039, new Set()), 'a11-1039');
  assert.equal(entryKey('0A', null, new Set()), '0a');
  assert.equal(entryKey('6.L', '', new Set()), '6_l');
  const first = entryKey('H06', 1016, new Set());
  const second = entryKey('H06', 1016, new Set([first]), 'class|another title');
  assert.match(second, /^h06-1016-v[0-9a-f]{6}$/);
  assert.notEqual(first, second);
});
