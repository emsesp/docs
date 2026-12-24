import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {findOutdated} from './translate-changed.js';

test('finds missing and outdated translations', (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'translate-changed-'));
  t.after(() => fs.rmSync(root, {recursive: true}));
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true});
    fs.writeFileSync(path.join(root, file), text);
  };
  const git = (args, date) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], {
      cwd: root,
      env: {...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date},
    });
  const commit = (date) => {
    git(['add', '.'], date);
    git(['commit', '-qm', 'x'], date);
  };
  const tr = (locale, file) => `i18n/${locale}/docusaurus-plugin-content-docs/current/${file}`;
  const found = () => findOutdated(root).map((o) => `${o.locale} ${o.file} ${o.reason}`);

  git(['init', '-q'], '2026-01-01T00:00:00Z');
  for (const f of ['A.md', 'B.md']) for (const p of [`docs/${f}`, tr('de', f), tr('nl', f)]) write(p, 'one\n');
  write('docs/ems-library.md', 'in skipFiles\n');
  commit('2026-01-01T00:00:00Z');
  assert.deepEqual(found(), []);

  write('docs/A.md', 'one\ntwo\n');
  write(tr('nl', 'A.md'), 'een\ntwee\n'); // updated together with the source
  write('docs/C.md', 'new\n');
  commit('2026-01-02T00:00:00Z');
  assert.deepEqual(found(), ['de A.md +1 -0 lines', 'de C.md not translated yet', 'nl C.md not translated yet']);

  write(tr('de', 'A.md'), 'eins\nzwei\n'); // translated, not committed yet
  write('docs/B.md', 'uncommitted\n');
  assert.deepEqual(found().filter((s) => !s.includes('C.md')), ['de B.md +1 -1 lines', 'nl B.md +1 -1 lines']);
});
