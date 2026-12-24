// The data model of the fault code editor: the file formats of the lists (see FORMAT.md of the packs
// repository), the checks, and the changes. Pure functions, no React and no DOM, so they can be tested.

// where the lists are: a repository with entries/codes.json and entries/texts/<lang>.json (every fault code exists once),
// brands/<brand>/brand.json, brands/<brand>/texts/<lang>.json (notice and class texts), index.json and
// data/devices.json (see FORMAT.md, section 10). The older layout (brands/<brand>/codes.json, one copy per brand)
// is still read and written, for repositories that did not change yet.
export const DEFAULT_REPO = 'emsesp/faultcodes'
export const DEFAULT_BRANCH = 'main'

export const NAME = /^[a-z0-9-]{1,24}$/
export const DEFAULT_LICENSE =
  'not specified; the texts remain the property of the manufacturer'
export const DEFAULT_NOTICE =
  'No guarantee that the explanations are correct or complete: codes and remedies can change between product generations and software versions. Use at your own risk and follow the documentation of your product and a qualified installer.'

// how serious a message is: [name, explanation, colour]
export const SEV = {
  info: ['Information', 'Only a message, no problem', 'var(--ifm-color-success)'],
  service: ['Service needed', 'Maintenance or service is due', 'var(--ifm-color-primary)'],
  warn: ['Warning', 'Still works, but needs attention', 'var(--ifm-color-warning)'],
  error: ['Fault', 'The device may stop working', 'var(--ifm-color-danger)'],
  unknown: ['Not sure', 'Does not fit the others', 'var(--ifm-color-emphasis-600)'],
}
export const SEV_ORDER = ['error', 'warn', 'service', 'info', 'unknown']

export const LANGS = {
  de: 'German',
  en: 'English',
  nl: 'Dutch',
  fr: 'French',
  it: 'Italian',
  es: 'Spanish',
  pt: 'Portuguese',
  pl: 'Polish',
  cs: 'Czech',
  sk: 'Slovak',
  hu: 'Hungarian',
  sv: 'Swedish',
  no: 'Norwegian',
  da: 'Danish',
  tr: 'Turkish',
  ru: 'Russian',
  zh: 'Chinese',
}
export const langName = (l) => (LANGS[l] ? `${LANGS[l]} (${l})` : l)
export const sevName = (s) => (SEV[s] ?? SEV.unknown)[0]
export const firstLine = (t) => String(t ?? '').split('\n')[0]
export const today = () => new Date().toISOString().slice(0, 10)
export const sortNum = (a, b) => a - b
export const entryLabel = (r) => `${r[1]}${r[2] != null ? ` (${r[2]})` : ''}`
export const slug = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20) || 'group'

// ================= the file formats (the same as tools/lib.mjs of the packs repository) =================

const fmtCodes = (rows) =>
  `[\n${rows.map((r) => `  ${JSON.stringify(r)}`).join(',\n')}\n]\n`

const fmtBrand = (b) => {
  const { classes, scopes, devices, ...rest } = b
  const head = JSON.stringify(rest, null, 2).slice(0, -2)
  const obj = (name, o) =>
    `  "${name}": {\n${Object.entries(o)
      .map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
      .join(',\n')}\n  }`
  const parts = [head]
  if (devices?.length) {
    parts.push(
      `  "devices": [\n${devices.map((d) => `    ${JSON.stringify(d)}`).join(',\n')}\n  ]`,
    )
  }
  if (scopes && Object.keys(scopes).length) {
    parts.push(obj('scopes', scopes))
  }
  parts.push(obj('classes', classes))
  return `${parts.join(',\n')}\n}\n`
}

const fmtTexts = (t, order) => {
  const lines = [`  "lang": ${JSON.stringify(t.lang)}`]
  if (t.notice !== undefined) {
    lines.push(`  "notice": ${JSON.stringify(t.notice)}`)
  }
  const cls = Object.entries(t.classes ?? {}).map(
    ([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`,
  )
  lines.push(`  "classes": {\n${cls.join(',\n')}\n  }`)
  const ids = [
    ...order.filter((id) => t.codes?.[id]),
    ...Object.keys(t.codes ?? {}).filter((id) => !order.includes(id)),
  ]
  const codes = ids.map(
    (id) => `    ${JSON.stringify(id)}: ${JSON.stringify(t.codes[id])}`,
  )
  lines.push(`  "codes": {\n${codes.join(',\n')}\n  }`)
  return `{\n${lines.join(',\n')}\n}\n`
}

// ---- the entries layout: the list of one brand is a view on entries/ ----
// store = { rows: [[id, code, number|null, class, applies[]], ...], texts: { lang: { lang, codes: { id: {title,cause,fix} } } } }
// "applies" holds "<brand>" (main list) and "<brand>:<scope>" (a group of devices).
export const scopeIn = (applies, brand) => {
  for (const t of applies) {
    if (t === brand) {
      return ''
    }
    if (t.startsWith(`${brand}:`)) {
      return t.slice(brand.length + 1)
    }
  }
  return null
}

// the list of one brand in the shape the editor works with: codes [id, code, number, class, scope?] and texts per language
export const buildView = (name, store, brandTexts) => {
  const codes = []
  for (const [id, code, add, cls, applies] of store.rows) {
    const scope = scopeIn(applies, name)
    if (scope !== null) {
      codes.push(scope ? [id, code, add, cls, scope] : [id, code, add, cls])
    }
  }
  const texts = {}
  for (const [lang, bt] of Object.entries(brandTexts)) {
    const t = { lang: bt.lang ?? lang, classes: bt.classes ?? {}, codes: {} }
    if (bt.notice !== undefined) {
      t.notice = bt.notice
    }
    for (const [id] of codes) {
      const x = store.texts[lang]?.codes?.[id]
      if (x) {
        t.codes[id] = x
      }
    }
    texts[lang] = t
  }
  return { codes, texts }
}

// takes the list of one brand back into the entries: shared entries stay shared, another brand's tokens are kept,
// an entry that no brand uses any more is removed. Returns a new store, the old one is not changed.
export const mergeStore = (name, view, store) => {
  const mine = (t) => t === name || t.startsWith(`${name}:`)
  const withToken = (applies, scope) => {
    const tok = scope ? `${name}:${scope}` : name
    const i = applies.findIndex(mine)
    if (i >= 0) {
      const a = applies.slice()
      a[i] = tok
      return a
    }
    return [...applies, tok]
  }
  const rows = store.rows.map((r) => r.slice())
  const keep = new Set()
  let anchor = -1
  for (const [id, code, add, cls, scope] of view.codes) {
    keep.add(id)
    const at = rows.findIndex((r) => r[0] === id)
    if (at >= 0) {
      rows[at] = [id, code, add, cls, withToken(rows[at][4], scope)]
      anchor = at
    } else {
      rows.splice(anchor + 1, 0, [id, code, add, cls, withToken([], scope)])
      anchor += 1
    }
  }
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i]
    if (!r[4].some(mine) || keep.has(r[0])) {
      continue
    }
    const rest = r[4].filter((t) => !mine(t))
    if (rest.length) {
      rows[i] = [r[0], r[1], r[2], r[3], rest]
    } else {
      rows.splice(i, 1)
    }
  }
  const texts = {}
  for (const [lang, t] of Object.entries(store.texts)) {
    texts[lang] = { lang, codes: { ...t.codes } }
  }
  for (const [lang, t] of Object.entries(view.texts)) {
    texts[lang] ??= { lang, codes: {} }
    for (const [id] of view.codes) {
      if (t.codes?.[id]) {
        texts[lang].codes[id] = t.codes[id]
      }
    }
  }
  return { rows, texts }
}

// entries/codes.json and entries/texts/<lang>.json, formatted like the tools of the repository do (one entry per line)
export const storeFiles = (store) => {
  const files = {
    'entries/codes.json': `[\n${store.rows.map((r) => `  ${JSON.stringify(r)}`).join(',\n')}\n]\n`,
  }
  const order = new Map(store.rows.map((r, i) => [r[0], i]))
  for (const [lang, t] of Object.entries(store.texts)) {
    const ids = Object.keys(t.codes)
      .filter((id) => order.has(id))
      .sort((a, b) => order.get(a) - order.get(b))
    const lines = ids.map((id) => `    ${JSON.stringify(id)}: ${JSON.stringify(t.codes[id])}`)
    files[`entries/texts/${lang}.json`] = `{\n  "lang": ${JSON.stringify(lang)},\n  "codes": {\n${lines.join(',\n')}\n  }\n}\n`
  }
  return files
}

// brands/<brand>/texts/<lang>.json of the entries layout: notice and class texts only
const fmtBrandTexts = (t) => {
  const lines = [`  "lang": ${JSON.stringify(t.lang)}`]
  if (t.notice !== undefined) {
    lines.push(`  "notice": ${JSON.stringify(t.notice)}`)
  }
  const cls = Object.entries(t.classes ?? {}).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
  lines.push(`  "classes": {\n${cls.join(',\n')}\n  }`)
  return `{\n${lines.join(',\n')}\n}\n`
}

// the files of one list. Entries layout (store given): { 'brand.json', 'texts/xx.json' (of the brand),
// 'entries/codes.json', 'entries/texts/xx.json' }; older layout: { 'brand.json', 'codes.json', 'texts/xx.json' }.
// Files that start with entries/ belong to the root of the repository, the others to brands/<brand>/.
export const serialize = (st, store) => {
  if (!st?.brand?.classes) {
    return {}
  }
  if (store) {
    const files = { 'brand.json': fmtBrand(st.brand) }
    for (const [l, t] of Object.entries(st.texts)) {
      files[`texts/${l}.json`] = fmtBrandTexts(t)
    }
    return { ...files, ...storeFiles(mergeStore(st.name, st, store)) }
  }
  const order = st.codes.map((r) => r[0])
  const files = {
    'brand.json': fmtBrand(st.brand),
    'codes.json': fmtCodes(st.codes),
  }
  for (const [l, t] of Object.entries(st.texts)) {
    files[`texts/${l}.json`] = fmtTexts(t, order)
  }
  return files
}

export const dirtyFiles = (S) => {
  if (!S) {
    return []
  }
  const now = serialize(S, S.store)
  const was = serialize(S.orig, S.store)
  return Object.keys(now).filter((f) => now[f] !== was[f])
}

// ================= reading =================

export const textOf = (S, id, lang = S.lang) => S.texts[lang]?.codes?.[id]
export const defText = (S, id) => S.texts[S.brand.default]?.codes?.[id]
export const shown = (S, id) => textOf(S, id) ?? defText(S, id)

const snapshot = (name, brand, codes, texts) => ({ name, brand, codes, texts })

// a list that was just loaded: nothing is changed yet
export const newState = (name, brand, codes, texts, orig, keep = {}) => {
  const def = brand.default
  if (!texts[def]) {
    throw new Error(`The texts of the original language "${def}" are missing`)
  }
  return {
    name,
    brand,
    codes,
    texts,
    orig: orig ?? JSON.parse(JSON.stringify(snapshot(name, brand, codes, texts))),
    lang: def,
    isNew: false,
    send: { source: '', rights: false },
    brands: keep.brands ?? [name],
    ...keep,
  }
}

export const sevOfClass = (S, c) => S.brand.classes[c]?.severity ?? 'unknown'

// a readable name of a type: all lines of its title (they tell the types apart), or its meaning when the title is empty
export const typeLabel = (S, id) => {
  const def = S.brand.default
  const t = S.texts[S.lang]?.classes?.[id] ?? S.texts[def]?.classes?.[id] ?? {}
  let txt = String(t.title ?? '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
    .join(' ')
  if (!txt || txt === '-') {
    txt = firstLine(String(t.meaning ?? '')).replace(/^[•\-\s]+/, '').trim()
  }
  return txt || `type ${id}`
}

// the types in groups by how serious they are: [{ severity, ids }]
export const typeGroups = (S) => {
  const ids = Object.keys(S.brand.classes)
  return SEV_ORDER.filter((sv) => ids.some((id) => sevOfClass(S, id) === sv)).map(
    (severity) => ({
      severity,
      ids: ids
        .filter((id) => sevOfClass(S, id) === severity)
        .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b)),
    }),
  )
}

// ================= devices =================

export const allDevices = (S, catalog) => [
  ...catalog,
  ...(S?.brand.devices ?? []).map((d) => ({
    p: d.p,
    type: d.type || 'Other',
    name: d.name,
    extra: true,
  })),
]
export const deviceName = (S, catalog, p) =>
  allDevices(S, catalog).find((d) => d.p === p)?.name ?? `product id ${p}`

const autoGroupName = (S, catalog, ids) => {
  const n = deviceName(S, catalog, ids[0])
  const first = ids.length === 1 ? n : n.split(',')[0].trim()
  const short = first.length > 30 ? `${first.slice(0, 29).trim()}…` : first
  return `${short}${ids.length > 1 ? ` and ${ids.length - 1} more` : ''}`
}

// ================= changes =================

const origIndex = (S) => new Map((S.orig.codes ?? []).map((r) => [r[0], r]))

export const changedEntryIds = (S) => {
  const out = new Set()
  const oc = origIndex(S)
  for (const r of S.codes) {
    const o = oc.get(r[0])
    if (!o || JSON.stringify(o) !== JSON.stringify(r)) {
      out.add(r[0])
    }
  }
  for (const [l, t] of Object.entries(S.texts)) {
    const ot = S.orig.texts?.[l]?.codes ?? {}
    for (const [id, x] of Object.entries(t.codes ?? {})) {
      if (JSON.stringify(ot[id]) !== JSON.stringify(x)) {
        out.add(id)
      }
    }
    for (const id of Object.keys(ot)) {
      if (!t.codes?.[id]) {
        out.add(id)
      }
    }
  }
  for (const id of oc.keys()) {
    if (!S.codes.some((r) => r[0] === id)) {
      out.add(id)
    }
  }
  return [...out]
}

// The key of an entry comes from its content: the code and the number ("a11-1039", "0a" without number). A second entry
// with the same code and number gets "-v" and six characters of a hash of its first title and class. The key never
// changes afterwards. (Same rule as entryKey() in tools/lib.mjs of the lists.)
export const entryKey = (code, add, taken, seed = '') => {
  const base = `${String(code).toLowerCase().replace(/[^a-z0-9]/g, '_')}${add === null || add === undefined || add === '' ? '' : `-${add}`}`
  if (!taken.has(base)) {
    return base
  }
  const h = (x) => {
    let v = 0x811c9dc5
    for (let i = 0; i < x.length; i++) {
      v = Math.imul(v ^ x.charCodeAt(i), 0x01000193)
    }
    return (v >>> 0).toString(16).padStart(8, '0').slice(0, 6)
  }
  let key = `${base}-v${h(seed)}`
  for (let i = 1; taken.has(key); i++) {
    key = `${base}-v${h(`${seed}|${i}`)}`
  }
  return key
}

// the key for a new entry of this list: not used by any entry of the lists (all brands when they are loaded)
export const newKey = (S, code, add, title, cls) => {
  const taken = new Set([
    ...S.codes.map((r) => r[0]),
    ...(S.orig?.codes ?? []).map((r) => r[0]),
    ...(S.store?.rows ?? []).map((r) => r[0]),
  ])
  return entryKey(code, add, taken, `${cls}|${title}`)
}

// a new type of message: the manufacturer has more than the list offers. Returns [state, id].
export const addType = (S, severity, title, meaning) => {
  const def = S.brand.default
  const base = slug(title).slice(0, 14).replace(/-+$/, '') || 'type'
  let id = base
  for (let i = 2; S.brand.classes[id]; i++) {
    id = `${base.slice(0, 12).replace(/-+$/, '')}-${i}`
  }
  const next = {
    ...S,
    brand: { ...S.brand, classes: { ...S.brand.classes, [id]: { severity } } },
    texts: {
      ...S.texts,
      [def]: {
        ...S.texts[def],
        classes: { ...S.texts[def].classes, [id]: { title, meaning } },
      },
    },
  }
  return [next, id]
}

// the group of devices (scope) for a selection: reuse the same one, or make a new one. Returns [state, id].
export const scopeFor = (S, catalog, ids, name, current) => {
  const scopes = { ...(S.brand.scopes ?? {}) }
  const same = (a) =>
    a.length === ids.length && [...a].sort(sortNum).every((x, i) => x === ids[i])
  let id = null
  if (current && scopes[current]?.products && same(scopes[current].products)) {
    id = current
  }
  if (!id) {
    for (const [k, sc] of Object.entries(scopes)) {
      if (sc.products && same(sc.products)) {
        id = k
        break
      }
    }
  }
  if (id) {
    return [S, id]
  }
  const nm = name || autoGroupName(S, catalog, ids)
  id = slug(nm)
  for (let i = 2; scopes[id]; i++) {
    id = `${slug(nm)}-${i}`
  }
  scopes[id] = { name: nm, products: ids }
  return [{ ...S, brand: { ...S.brand, scopes } }, id]
}

// save one code: row = [id, code, number|null, type, scope?], texts = { lang: { title, cause, fix } }
export const saveEntry = (S, { isNew, oldRow, row, texts, keepCheckedFor }) => {
  const def = S.brand.default
  const codes = isNew ? [...S.codes, row] : S.codes.map((r) => (r === oldRow ? row : r))
  const nextTexts = { ...S.texts }
  for (const [l, x] of Object.entries(texts)) {
    const t = nextTexts[l] ?? { lang: l, classes: {}, codes: {} }
    const old = t.codes[row[0]]
    const empty = !x.title.trim() && !x.cause.trim() && !x.fix.trim()
    const next = { ...t.codes }
    if (empty && l !== def) {
      delete next[row[0]]
    } else {
      const same = old && old.title === x.title && old.cause === x.cause && old.fix === x.fix
      const keepMachine = same && old.machine && keepCheckedFor !== l
      next[row[0]] = keepMachine ? { ...x, machine: true, ...(old.from ? { from: old.from } : {}) } : x
    }
    nextTexts[l] = { ...t, codes: next }
  }
  return { ...S, codes, texts: nextTexts }
}

export const removeEntry = (S, row) => {
  const texts = {}
  for (const [l, t] of Object.entries(S.texts)) {
    const codes = { ...t.codes }
    delete codes[row[0]]
    texts[l] = { ...t, codes }
  }
  return { ...S, codes: S.codes.filter((r) => r !== row), texts }
}

// one text field of one language in the table of translations; editing a machine translation makes it a human one
export const setTextField = (S, lang, id, field, value) => {
  const t = S.texts[lang] ?? { lang, classes: {}, codes: {} }
  const cur = t.codes?.[id] ?? { title: '', cause: '', fix: '' }
  const next = { title: cur.title, cause: cur.cause, fix: cur.fix, [field]: value }
  const empty = !next.title.trim() && !next.cause.trim() && !next.fix.trim()
  const codes = { ...t.codes }
  if (empty && lang !== S.brand.default) {
    delete codes[id]
  } else {
    codes[id] = next
  }
  return { ...S, texts: { ...S.texts, [lang]: { ...t, codes } } }
}

// ================= what the maintainers get =================

export const summaryLines = (S) => {
  const oc = origIndex(S)
  const lines = []
  const added = S.codes.filter((r) => !oc.has(r[0]))
  const removed = [...oc.values()].filter((o) => !S.codes.some((r) => r[0] === o[0]))
  const meta = S.codes.filter(
    (r) => oc.has(r[0]) && JSON.stringify(oc.get(r[0])) !== JSON.stringify(r),
  )
  const list = (rows) =>
    rows.slice(0, 25).map(entryLabel).join(', ') + (rows.length > 25 ? ' …' : '')
  if (S.isNew) {
    lines.push(`New manufacturer: ${S.brand.brand}`)
  }
  if (added.length) {
    lines.push(`New codes (${added.length}): ${list(added)}`)
  }
  if (removed.length) {
    lines.push(`Removed codes (${removed.length}): ${list(removed)}`)
  }
  if (meta.length) {
    lines.push(`Changed code, type or devices (${meta.length}): ${list(meta)}`)
  }
  const rowOf = new Map(S.codes.map((r) => [r[0], r]))
  const names = (ids) =>
    ids
      .slice(0, 25)
      .map((id) => (rowOf.get(id) ? entryLabel(rowOf.get(id)) : id))
      .join(', ')
  for (const [l, t] of Object.entries(S.texts)) {
    const ot = S.orig.texts?.[l]?.codes ?? {}
    const ch = Object.keys(t.codes ?? {}).filter(
      (id) => ot[id] && JSON.stringify(ot[id]) !== JSON.stringify(t.codes[id]) && oc.has(id),
    )
    const nw = Object.keys(t.codes ?? {}).filter((id) => !ot[id] && oc.has(id))
    if (ch.length) {
      lines.push(`Texts changed in ${langName(l)} (${ch.length}): ${names(ch)}${ch.length > 25 ? ' …' : ''}`)
    }
    if (nw.length) {
      lines.push(`Texts added in ${langName(l)} (${nw.length}): ${names(nw)}${nw.length > 25 ? ' …' : ''}`)
    }
    if (!S.orig.texts?.[l] && !S.isNew) {
      lines.push(`New language: ${langName(l)}`)
    }
  }
  if (!S.isNew) {
    const bo = S.orig.brand ?? {}
    const bf = ['source', 'license', 'applies', 'scopes', 'devices', 'classes'].filter(
      (k) => JSON.stringify(bo[k]) !== JSON.stringify(S.brand[k]),
    )
    if (bf.length) {
      lines.push(`About the list changed: ${bf.join(', ')}`)
    }
  }
  return lines
}

// what a maintainer needs to apply the changes (read by tools/apply-suggestion.mjs of the packs repository)
export const suggestionData = (S) => {
  const oc = origIndex(S)
  const rowOf = new Map(S.codes.map((r) => [r[0], r]))
  const productsOf = (r) => (r[4] ? (S.brand.scopes?.[r[4]]?.products ?? []) : [])
  const changes = []
  for (const id of changedEntryIds(S)) {
    const r = rowOf.get(id)
    const o = oc.get(id)
    if (!r) {
      changes.push({ op: 'remove', id, code: o?.[1], add: o?.[2] ?? null })
      continue
    }
    const texts = {}
    for (const [l, t] of Object.entries(S.texts)) {
      const x = t.codes?.[id]
      if (x && JSON.stringify(S.orig.texts?.[l]?.codes?.[id]) !== JSON.stringify(x)) {
        texts[l] = { title: x.title, cause: x.cause, fix: x.fix, ...(x.machine ? { machine: true } : {}) }
      }
    }
    changes.push({
      op: o ? 'edit' : 'add',
      id,
      code: r[1],
      add: r[2],
      type: r[3],
      devices: productsOf(r),
      ...(r[4] ? { group: S.brand.scopes?.[r[4]]?.name ?? r[4] } : {}),
      texts,
    })
  }
  const newDevices = (S.brand.devices ?? []).filter(
    (d) => !(S.orig.brand?.devices ?? []).some((x) => x.p === d.p && x.name === d.name),
  )
  return {
    format: 1,
    brand: S.brand.brand,
    newBrand: !!S.isNew,
    original: S.brand.default,
    source: S.send.source,
    changes,
    newDevices,
  }
}

export const suggestionText = (S) =>
  [
    `## Suggestion for the fault code list of ${S.brand.brand}`,
    '',
    ...summaryLines(S).map((l) => `- ${l}`),
    '',
    `Where the texts come from: ${S.send.source || '(not given)'}`,
    `- [${S.send.rights ? 'x' : ' '}] I may share these texts (from my own device or its manual)`,
    '',
    '<details><summary>Data for the maintainers</summary>',
    '',
    '```json',
    JSON.stringify(suggestionData(S)),
    '```',
    '',
    '</details>',
  ].join('\n')

// the link that opens a new issue on GitHub with the suggestion filled in; null when it is too long for a link
export const issueUrl = (repo, S) => {
  const title = encodeURIComponent(`Suggestion: ${S.brand.brand} fault codes`)
  const url = `https://github.com/${repo}/issues/new?labels=suggestion&title=${title}&body=${encodeURIComponent(suggestionText(S))}`
  return {
    url: url.length > 7500 ? null : url,
    short: `https://github.com/${repo}/issues/new?labels=suggestion&title=${title}`,
  }
}

export const validate = (S) => {
  const problems = []
  const ids = new Set()
  for (const r of S.codes) {
    if (ids.has(r[0])) {
      problems.push(`id ${r[0]} twice`)
    }
    ids.add(r[0])
    if (!S.brand.classes[r[3]]) {
      problems.push(`${entryLabel(r)}: unknown type ${r[3]}`)
    }
    if (r[4] && !S.brand.scopes?.[r[4]]) {
      problems.push(`${entryLabel(r)}: unknown group of devices ${r[4]}`)
    }
    if (!defText(S, r[0])) {
      problems.push(`${entryLabel(r)}: no text in ${langName(S.brand.default)}`)
    }
  }
  for (const [l, t] of Object.entries(S.texts)) {
    for (const id of Object.keys(t.codes ?? {})) {
      if (!ids.has(id)) {
        problems.push(`${l}: text ${id} has no code`)
      }
    }
  }
  if (!S.brand.source?.trim()) {
    problems.push('Say where the texts come from (Settings › About this list)')
  }
  if (!S.brand.license?.trim()) {
    problems.push('The rights text is empty (Settings › About this list)')
  }
  for (const [id, sc] of Object.entries(S.brand.scopes ?? {})) {
    if (!sc.name?.trim() || !(sc.products?.length || sc.names?.length)) {
      problems.push(`Group ${id}: needs a name and at least one device`)
    }
  }
  return problems
}

// ================= a new manufacturer =================

const classTexts = (lang) =>
  lang === 'de'
    ? {
        info: ['Information', 'Eine Meldung, keine Störung.'],
        service: ['Serviceanzeige', 'Wartung oder Service ist fällig.'],
        warn: ['Warnung', 'Das Gerät läuft weiter, aber etwas braucht Aufmerksamkeit.'],
        error: ['Störung', 'Das Gerät kann ausfallen. Die Ursache prüfen.'],
      }
    : {
        info: ['Information', 'A message, not a fault.'],
        service: ['Service needed', 'Maintenance or service is due.'],
        warn: ['Warning', 'The device keeps working, but something needs attention.'],
        error: ['Fault', 'The device may stop working. Check the cause.'],
      }

export const createBrandState = (S, key, lang, source) => {
  const ct = classTexts(lang)
  const brand = {
    brand: key,
    version: today(),
    default: lang,
    source: source || "the manufacturer's documentation",
    license: DEFAULT_LICENSE,
    classes: Object.fromEntries(Object.keys(ct).map((k) => [k, { severity: k }])),
  }
  const texts = {
    [lang]: {
      lang,
      notice: DEFAULT_NOTICE,
      classes: Object.fromEntries(
        Object.entries(ct).map(([k, v]) => [k, { title: v[0], meaning: v[1] }]),
      ),
      codes: {},
    },
  }
  const brands = [...new Set([...(S?.brands ?? []), key])]
  return {
    ...newState(key, brand, [], texts, { name: key, brand: {}, codes: [], texts: {} }),
    isNew: true,
    brands,
    gh: S?.gh,
    base: S?.base,
    store: S?.store,
  }
}
