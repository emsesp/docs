#!/usr/bin/env node

/**
 * Finds the pages in docs/ that changed after their translation did, and translates them again.
 *
 * Usage:
 *   node scripts/translate-changed.js [options]
 *
 * Options:
 *   --list              List the outdated translations (default, needs no DeepL key)
 *   --write             Translate them again with translate.js, overwriting the whole file
 *   --file <path>       Only this page, can be repeated
 *   --locale <de|nl>    Only this language
 */

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { parseArgs } = require('node:util');
const config = require('./translate-config.js');

const ROOT = path.join(__dirname, '..');
const targetFile = (locale, file) => `i18n/${locale}/docusaurus-plugin-content-docs/current/${file}`;

/**
 * Returns [{ file, locale, reason }] for every missing or outdated translation.
 * shortcut: compares when the files last changed, so any edit to a translation counts as bringing it
 * up to date. Record the hash of the translated source if that hides outdated pages.
 */
function findOutdated(root = ROOT) {
  const git = (...args) => execFileSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });

  // newest commit of each file
  const last = new Map();
  let commit;
  for (const line of git('log', '--format=commit %H %ct', '--name-only', '--', config.sourceDir, 'i18n').split('\n')) {
    const header = /^commit (\S+) (\d+)$/.exec(line);
    if (header) commit = { hash: header[1], time: Number(header[2]) };
    else if (line && !last.has(line)) last.set(line, commit);
  }
  // files with uncommitted changes: the time they were saved
  const dirty = new Set(
    [git('diff', '--name-only', 'HEAD'), git('ls-files', '--others', '--exclude-standard')].join('\n').split('\n'),
  );
  const changedAt = (file) =>
    dirty.has(file) || !last.has(file) ? fs.statSync(path.join(root, file)).mtimeMs / 1000 : last.get(file).time;

  const pages = fs
    .readdirSync(path.join(root, config.sourceDir), { recursive: true })
    .map((f) => f.split(path.sep).join('/'))
    .filter((f) => f.endsWith('.md') && !config.skipFiles.includes(f))
    .filter((f) => !f.split('/').slice(0, -1).some((dir) => config.skipDirectories.includes(dir)))
    .sort();

  const outdated = [];
  for (const file of pages) {
    const source = `${config.sourceDir}/${file}`;
    for (const locale of config.targetLocales) {
      const target = targetFile(locale, file);
      if (!fs.existsSync(path.join(root, target))) {
        outdated.push({ file, locale, reason: 'not translated yet' });
      } else if (changedAt(source) > changedAt(target)) {
        const since = last.get(target)?.hash;
        const [added, removed] = since ? git('diff', '--numstat', since, '--', source).split('\t') : [];
        outdated.push({ file, locale, reason: added ? `+${added} -${removed} lines` : 'changed' });
      }
    }
  }
  return outdated;
}

function main() {
  const { values } = parseArgs({
    // pnpm passes the "--" of "pnpm translate-changed -- --write" on to the script
    args: process.argv.slice(2).filter((a) => a !== '--'),
    options: {
      list: { type: 'boolean' },
      write: { type: 'boolean' },
      file: { type: 'string', multiple: true },
      locale: { type: 'string' },
    },
  });
  if (values.list && values.write) throw new Error('Use either --list or --write');
  if (values.locale && !config.targetLocales.includes(values.locale)) {
    throw new Error(`Unknown locale "${values.locale}" (available: ${config.targetLocales.join(', ')})`);
  }
  const only = values.file?.map((f) => f.replace(/^(\.\/)?docs\//, ''));
  for (const f of only ?? []) {
    if (!fs.existsSync(path.join(ROOT, config.sourceDir, f))) throw new Error(`${config.sourceDir}/${f} does not exist`);
  }

  const outdated = findOutdated().filter(
    (o) => (!only || only.includes(o.file)) && (!values.locale || o.locale === values.locale),
  );
  if (!outdated.length) return console.log('All translations are up to date.');

  for (const o of outdated) console.log(`${o.locale}  ${o.file.padEnd(32)} ${o.reason}`);
  if (!values.write) return console.log(`\n${outdated.length} to translate. Use --write to translate them with DeepL.`);

  if (!process.env.DEEPL_API_KEY) throw new Error('DEEPL_API_KEY environment variable is not set');
  const failed = outdated.filter(({ file, locale }) => {
    console.log('');
    const args = [path.join(__dirname, 'translate.js'), '--force', '--file', file, '--locale', locale];
    return spawnSync(process.execPath, args, { stdio: 'inherit' }).status !== 0;
  });
  console.log(`\n${outdated.length - failed.length} translated, ${failed.length} failed. Check the result with git diff.`);
  for (const f of failed) console.log(`failed: ${f.locale}  ${f.file}`);
  if (failed.length) process.exitCode = 1;
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
}

module.exports = { findOutdated };
