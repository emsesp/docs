import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import clsx from 'clsx'
import LanguageFlag from '../LanguageFlag'
import FlagSelect from '../FlagSelect'
import { downloadBlob } from '../download'
// same look as the other translation editors
import base from '../TranslationEditor/styles.module.css'
import extra from './styles.module.css'
import {
  DEFAULT_BRANCH,
  DEFAULT_REPO,
  LANGS,
  NAME,
  SEV,
  addType,
  buildView,
  mergeStore,
  allDevices,
  changedEntryIds,
  createBrandState,
  defText,
  deviceName,
  dirtyFiles,
  entryLabel,
  firstLine,
  issueUrl,
  langName,
  newState,
  newKey,
  removeEntry,
  saveEntry,
  scopeFor,
  serialize,
  setTextField,
  sevName,
  sevOfClass,
  slug,
  sortNum,
  summaryLines,
  suggestionText,
  textOf,
  today,
  typeGroups,
  typeLabel,
  validate,
  shown,
} from './model'

const PAGE_SIZES = [25, 50, 100, 250]
const TABS = [
  ['codes', 'Codes'],
  ['translate', 'Translations'],
  ['settings', 'Settings'],
  ['send', 'Send'],
]
const FIELDS = [
  ['title', 'Title'],
  ['cause', 'Possible cause'],
  ['fix', 'Remedy'],
]

// ---------------------------------------------------------------- helpers

const draftKey = (name) => `fault-editor-draft:${name}`
const readDraft = (name) => {
  try {
    return JSON.parse(localStorage.getItem(draftKey(name)) ?? 'null')
  } catch {
    return null
  }
}

// short fingerprint of the lists a draft was made from (the full copy would double the stored size)
const hash = (v) => {
  let h = 0
  for (const c of JSON.stringify(v)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0
  return h
}

const fetchJson = async (url) => {
  const r = await fetch(url, { cache: 'no-store' })
  if (!r.ok) {
    throw new Error(`${url}: HTTP ${r.status}`)
  }
  return r.json()
}

const readJsonFile = async (dir, name) =>
  JSON.parse(await (await (await dir.getFileHandle(name)).getFile()).text())

const writeFile = async (dir, path, text) => {
  const parts = path.split('/')
  let d = dir
  for (const p of parts.slice(0, -1)) {
    d = await d.getDirectoryHandle(p, { create: true })
  }
  const w = await (await d.getFileHandle(parts.at(-1), { create: true })).createWritable()
  await w.write(text)
  await w.close()
}

const download = (name, text) => downloadBlob(new Blob([text], { type: 'application/json' }), name)

const clone = (v) => JSON.parse(JSON.stringify(v))

// ---------------------------------------------------------------- small parts

const Modal = ({ title, onClose, children }) => {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) {
      d.showModal()
    }
  }, [])
  return (
    <dialog ref={ref} className={extra.dialog} onCancel={onClose}>
      <h2 className={extra.dlgTitle}>{title}</h2>
      {children}
    </dialog>
  )
}

const Msg = ({ type = 'danger', children }) => (
  <div className={clsx('alert', `alert--${type}`, base.status)}>{children}</div>
)

const Field = ({ label, hint, children }) => (
  <div className={extra.field}>
    {label && <label className={extra.label}>{label}</label>}
    {children}
    {hint && <p className={extra.hint}>{hint}</p>}
  </div>
)

const SevDot = ({ S, cls }) => (
  <span
    className={extra.sev}
    title={sevName(sevOfClass(S, cls))}
    style={{ background: (SEV[sevOfClass(S, cls)] ?? SEV.unknown)[2] }}
  />
)

function Pager({ page, pageCount, onPage, pageSize, onPageSize }) {
  return (
    <span className={base.pager}>
      <select
        value={pageSize}
        onChange={(e) => onPageSize(Number(e.target.value))}
        title="Rows per page"
      >
        {PAGE_SIZES.map((n) => (
          <option key={n} value={n}>
            {n} / page
          </option>
        ))}
      </select>
      <button
        className="button button--sm button--secondary"
        disabled={page <= 0}
        onClick={() => onPage(page - 1)}
      >
        ‹ Prev
      </button>
      <span>
        {page + 1} / {pageCount}
      </span>
      <button
        className="button button--sm button--secondary"
        disabled={page >= pageCount - 1}
        onClick={() => onPage(page + 1)}
      >
        Next ›
      </button>
    </span>
  )
}

// options of a type select, in groups by how serious the types are
const TypeOptions = ({ S }) =>
  typeGroups(S).map(({ severity, ids }) => (
    <optgroup
      key={severity}
      label={`${sevName(severity)} – ${SEV[severity][1].toLowerCase()}`}
    >
      {ids.map((id) => (
        <option key={id} value={id}>
          {typeLabel(S, id)}
        </option>
      ))}
    </optgroup>
  ))

// the small form to add a type of message
function TypeForm({ S, onCreate }) {
  const [sev, setSev] = useState('warn')
  const [title, setTitle] = useState('')
  const [meaning, setMeaning] = useState('')
  const [err, setErr] = useState('')
  return (
    <div className={extra.picker}>
      <Field label="How serious is a code of this type?">
        <select value={sev} onChange={(e) => setSev(e.target.value)}>
          {Object.entries(SEV).map(([k, v]) => (
            <option key={k} value={k}>
              {v[0]} – {v[1]}
            </option>
          ))}
        </select>
      </Field>
      <Field label={`Name of the type (in ${langName(S.brand.default)})`}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </Field>
      <Field label="What it means">
        <textarea
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
          placeholder="What does it mean when a code has this type? (optional)"
        />
      </Field>
      {err && <Msg>{err}</Msg>}
      <button
        className="button button--primary button--sm"
        onClick={() => {
          if (!title.trim()) {
            return setErr('Give the type a name.')
          }
          onCreate(sev, title.trim(), meaning.trim())
        }}
      >
        Add the type
      </button>
    </div>
  )
}

// choose devices from a list; add one that is missing
function DevicePicker({ S, catalog, selected, onChange, onAddDevice }) {
  const [q, setQ] = useState('')
  const [name, setName] = useState('')
  const [pid, setPid] = useState('')
  const [kind, setKind] = useState('Boiler')
  const [err, setErr] = useState('')
  const devices = allDevices(S, catalog)
  const needle = q.trim().toLowerCase()
  const groups = new Map()
  for (const d of devices) {
    if (needle && !`${d.name} ${d.p} ${d.type}`.toLowerCase().includes(needle)) {
      continue
    }
    if (!groups.has(d.type)) {
      groups.set(d.type, [])
    }
    groups.get(d.type).push(d)
  }
  const reuse = Object.entries(S.brand.scopes ?? {}).filter(([, sc]) => sc.products?.length)
  const kinds = [...new Set(catalog.map((d) => d.type))].filter((t) => t !== 'Other')
  const types = ['Boiler', 'Thermostat', ...kinds.filter((t) => t !== 'Boiler' && t !== 'Thermostat').sort(), 'Other']
  const toggle = (p, on) =>
    onChange(on ? [...new Set([...selected, p])] : selected.filter((x) => x !== p))
  return (
    <div className={extra.picker}>
      <div className={extra.row}>
        <input
          type="search"
          className={clsx(base.search, extra.grow)}
          placeholder="Search a device, for example Cerapur"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <span className={extra.muted}>
          {selected.length ? `${selected.length} selected` : 'None selected yet'}
        </span>
      </div>
      {reuse.length > 0 && (
        <Field label="Or use a group that exists already">
          <select
            value=""
            onChange={(e) => {
              const sc = S.brand.scopes[e.target.value]
              if (sc) {
                onChange([...sc.products])
              }
            }}
          >
            <option value="">Choose a group…</option>
            {reuse.map(([id, sc]) => (
              <option key={id} value={id}>
                {sc.name}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className={extra.list}>
        {[...groups.entries()]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([type, ds]) => (
            <div key={type}>
              <div className={extra.grp}>{type}</div>
              {ds.map((d) => (
                <label key={`${d.p}-${d.name}`} className={extra.inline}>
                  <input
                    type="checkbox"
                    checked={selected.includes(d.p)}
                    onChange={(e) => toggle(d.p, e.target.checked)}
                  />
                  <span>
                    {d.name} <span className={extra.muted}>(id {d.p})</span>
                    {d.extra && <span className={extra.badge}>added</span>}
                  </span>
                </label>
              ))}
            </div>
          ))}
        {groups.size === 0 && (
          <p className={extra.muted}>No device found. You can add it below.</p>
        )}
      </div>
      <details>
        <summary>A device is missing in the list?</summary>
        <p className={extra.hint}>
          EMS-ESP shows the name and the product id of every device on its Devices page. Add them
          here and the device stays in the list.
        </p>
        <div className={extra.row}>
          <input
            className={extra.grow}
            placeholder="Name of the device"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            size={8}
            inputMode="numeric"
            placeholder="Product id"
            value={pid}
            onChange={(e) => setPid(e.target.value)}
          />
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            {types.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <button
            className="button button--secondary button--sm"
            onClick={() => {
              const p = Number(pid.trim())
              if (!name.trim() || pid.trim() === '' || !Number.isInteger(p) || p < 0) {
                return setErr('Write the name and the product id (a number).')
              }
              setErr('')
              onAddDevice({ p, name: name.trim(), type: kind })
              onChange([...new Set([...selected, p])])
              setName('')
              setPid('')
            }}
          >
            Add
          </button>
        </div>
        {err && <Msg>{err}</Msg>}
      </details>
    </div>
  )
}

// ---------------------------------------------------------------- add or change one code

function EntryDialog({ S, catalog, id, onSave, onRemove, onClose, onAddDevice, onAddType }) {
  const def = S.brand.default
  const isNew = id === null
  const oldRow = useMemo(
    () => (isNew ? null : S.codes.find((r) => r[0] === id)),
    [S.codes, id, isNew],
  )
  const row = oldRow ?? ['', '', null, '', '']
  const curScope = row[4] ?? ''
  const editLangs = isNew ? [...new Set([def, S.lang])] : [S.lang]
  const [code, setCode] = useState(row[1])
  const [add, setAdd] = useState(row[2] ?? '')
  const [cls, setCls] = useState(row[3])
  const [all, setAll] = useState(!curScope)
  const [sel, setSel] = useState(S.brand.scopes?.[curScope]?.products ?? [])
  const [groupName, setGroupName] = useState(S.brand.scopes?.[curScope]?.name ?? '')
  const [typeForm, setTypeForm] = useState(false)
  const [texts, setTexts] = useState(() =>
    Object.fromEntries(
      editLangs.map((l) => {
        const cur = isNew ? {} : (S.texts[l]?.codes?.[row[0]] ?? {})
        return [l, { title: cur.title ?? '', cause: cur.cause ?? '', fix: cur.fix ?? '' }]
      }),
    ),
  )
  const [checked, setChecked] = useState(false)
  const [err, setErr] = useState('')
  const orig = defText(S, row[0]) ?? {}
  const ownNow = !isNew && S.lang !== def ? textOf(S, row[0]) : null
  const setField = (l, k, v) => setTexts((t) => ({ ...t, [l]: { ...t[l], [k]: v } }))

  const save = () => {
    const c = String(code).trim()
    const a = String(add).trim()
    if (!c) {
      return setErr('Write the code, as the display shows it.')
    }
    if (a !== '' && !/^\d+$/.test(a)) {
      return setErr('The number after the code has digits only. Leave it empty if there is none.')
    }
    if (!cls) {
      return setErr('Choose how serious the code is.')
    }
    if (isNew && !texts[def].title.trim()) {
      return setErr(`Write what the code means in ${langName(def)} (the title).`)
    }
    if (!all && !sel.length) {
      return setErr('Choose at least one device, or choose "All devices of this manufacturer".')
    }
    onSave({ isNew, oldRow, c, a, cls, all, sel, groupName: groupName.trim(), curScope, texts, checkedLang: checked ? S.lang : null, row })
  }

  const summary = all
    ? 'The code is used for every device of this manufacturer.'
    : sel.length
      ? `Only for: ${[...sel].sort(sortNum).map((p) => deviceName(S, catalog, p)).join('; ')}`
      : 'Choose at least one device.'

  return (
    <Modal
      title={isNew ? 'Add a code' : `Code ${entryLabel(row)}`}
      onClose={onClose}
    >
      <div className={extra.row}>
        <Field label="Code on the display">
          <input size={10} value={code} onChange={(e) => setCode(e.target.value)} />
        </Field>
        <Field label="Number after the code (if any)">
          <input
            size={8}
            inputMode="numeric"
            value={add}
            onChange={(e) => setAdd(e.target.value)}
          />
        </Field>
      </div>
      <p className={extra.hint}>
        Example: the display shows H08 and then 1018. Code = H08, number = 1018. Many devices show
        only a code.
      </p>
      <Field
        label="How serious is it?"
        hint={
          cls
            ? (SEV[sevOfClass(S, cls)] ?? SEV.unknown)[1]
            : 'Not sure? Choose the type whose description fits best.'
        }
      >
        <select value={cls} onChange={(e) => setCls(e.target.value)}>
          {isNew && <option value="">Choose how serious it is…</option>}
          <TypeOptions S={S} />
        </select>
      </Field>
      <button className={extra.link} onClick={() => setTypeForm((v) => !v)}>
        The type you need is not in the list? Add a type
      </button>
      {typeForm && (
        <TypeForm
          S={S}
          onCreate={(sev, title, meaning) => {
            const newId = onAddType(sev, title, meaning)
            setCls(newId)
            setTypeForm(false)
          }}
        />
      )}
      <h3 className={extra.h3}>Which devices is it for?</h3>
      <label className={extra.inline}>
        <input type="radio" name="devs" checked={all} onChange={() => setAll(true)} />
        All devices of this manufacturer
      </label>
      <label className={extra.inline}>
        <input type="radio" name="devs" checked={!all} onChange={() => setAll(false)} />
        Only these devices
      </label>
      <p className={extra.hint}>{summary}</p>
      {!all && (
        <>
          <DevicePicker
            S={S}
            catalog={catalog}
            selected={sel}
            onChange={setSel}
            onAddDevice={onAddDevice}
          />
          <Field
            label="Name of this group of devices"
            hint="Codes with the same devices share a group. The name helps others to recognize it."
          >
            <input
              value={groupName}
              placeholder="for example Cerapur series (optional)"
              onChange={(e) => setGroupName(e.target.value)}
            />
          </Field>
        </>
      )}
      <p className={extra.hint}>
        The code, the number, the type and the devices are the same in every language.
      </p>
      {editLangs.map((l) => {
        const translating = l !== def && !isNew
        return (
          <div key={l}>
            <h3 className={extra.h3}>
              <LanguageFlag code={l} label={`Text in ${langName(l)}`} />
            </h3>
            {translating && (
              <>
                <p className={extra.hint}>
                  Write the translation. Fields left empty keep showing the original (
                  {langName(def)}).
                </p>
                <button
                  className={extra.link}
                  onClick={() =>
                    setTexts((t) => ({
                      ...t,
                      [l]: { title: orig.title ?? '', cause: orig.cause ?? '', fix: orig.fix ?? '' },
                    }))
                  }
                >
                  Copy the original text into the fields
                </button>
              </>
            )}
            {[
              ['title', 'What the display means (title)', 'Short, for example "Flame not detected".'],
              ['cause', 'Possible cause', 'What can be the reason?'],
              ['fix', 'What to do', 'Steps, one per line. Safety first: gas and electricity work is for a qualified installer.'],
            ].map(([k, label, hint]) => (
              <Field key={k} label={label}>
                {translating && orig[k] && <div className={extra.ref}>{orig[k]}</div>}
                <textarea
                  aria-label={`${label} (${l})`}
                  placeholder={translating ? '' : hint}
                  value={texts[l][k]}
                  onChange={(e) => setField(l, k, e.target.value)}
                />
              </Field>
            ))}
          </div>
        )
      })}
      {ownNow?.machine && (
        <label className={extra.inline}>
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
          This is a machine translation that nobody has checked yet. Tick here when you have
          checked it (or just change the text).
        </label>
      )}
      {err && <Msg>{err}</Msg>}
      <div className={extra.row} style={{ marginTop: '1rem' }}>
        <button className="button button--primary" onClick={save}>
          Save
        </button>
        <button className="button button--secondary" onClick={onClose}>
          Cancel
        </button>
        <span className={extra.grow} />
        {!isNew && (
          <button
            className="button button--danger button--outline"
            onClick={() => {
              if (window.confirm(`Remove the code ${entryLabel(row)} in every language?`)) {
                onRemove(oldRow)
              }
            }}
          >
            Remove this code
          </button>
        )}
      </div>
    </Modal>
  )
}

// ---------------------------------------------------------------- the other dialogs

function NewBrandDialog({ S, onCreate, onClose }) {
  const [name, setName] = useState('')
  const [lang, setLang] = useState('en')
  const [src, setSrc] = useState('')
  const [err, setErr] = useState('')
  return (
    <Modal title="Start a list for a new manufacturer" onClose={onClose}>
      <p className={extra.hint}>
        Use this when your manufacturer is not in the list at the top yet.
      </p>
      <Field label="Manufacturer, as EMS-ESP shows it on the Devices page">
        <input
          placeholder="for example Junkers"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <Field
        label="Language of the manufacturer's document"
        hint="You enter the texts in this language. Other languages can be added later."
      >
        <select value={lang} onChange={(e) => setLang(e.target.value)}>
          {Object.entries(LANGS).map(([k, v]) => (
            <option key={k} value={k}>
              {v} ({k})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Where do the texts come from?">
        <input
          placeholder='Title and edition of the document, for example "Wartungsanleitung Cerapur, 2017"'
          value={src}
          onChange={(e) => setSrc(e.target.value)}
        />
      </Field>
      {err && <Msg>{err}</Msg>}
      <div className={extra.row} style={{ marginTop: '1rem' }}>
        <button
          className="button button--primary"
          onClick={() => {
            const key = name.trim().toLowerCase()
            if (!NAME.test(key)) {
              return setErr(
                'The name is one word of letters and digits, as EMS-ESP shows the brand of the device (for example junkers).',
              )
            }
            if (S?.brands?.includes(key)) {
              return setErr('This manufacturer exists already. Choose it in the list at the top.')
            }
            onCreate(key, lang, src.trim())
          }}
        >
          Create the list
        </button>
        <button className="button button--secondary" onClick={onClose}>
          Cancel
        </button>
      </div>
    </Modal>
  )
}

function AddLangDialog({ S, onAdd, onClose }) {
  const have = Object.keys(S.texts)
  const options = Object.entries(LANGS).filter(([k]) => !have.includes(k))
  const [sel, setSel] = useState(options[0]?.[0] ?? '')
  const [other, setOther] = useState('')
  const [err, setErr] = useState('')
  return (
    <Modal title="Add a language" onClose={onClose}>
      <p className={extra.hint}>
        All codes appear in the new language at once, with the original text. You translate what
        you can; the rest stays in the original language until someone translates it.
      </p>
      <select value={sel} onChange={(e) => setSel(e.target.value)}>
        {options.map(([k, v]) => (
          <option key={k} value={k}>
            {v} ({k})
          </option>
        ))}
        <option value="">Another language…</option>
      </select>
      {sel === '' && (
        <input
          style={{ marginTop: '0.5rem' }}
          placeholder="language code, for example ro"
          value={other}
          onChange={(e) => setOther(e.target.value)}
        />
      )}
      {err && <Msg>{err}</Msg>}
      <div className={extra.row} style={{ marginTop: '1rem' }}>
        <button
          className="button button--primary"
          onClick={() => {
            const l = (sel || other).trim().toLowerCase()
            if (!NAME.test(l)) {
              return setErr('Language code: letters and digits only')
            }
            if (have.includes(l)) {
              return setErr('This language exists already.')
            }
            onAdd(l)
          }}
        >
          Add
        </button>
        <button className="button button--secondary" onClick={onClose}>
          Cancel
        </button>
      </div>
    </Modal>
  )
}

function GroupDialog({ S, catalog, id, onSave, onAddDevice, onClose }) {
  const sc = id ? S.brand.scopes[id] : { name: '', products: [] }
  const [name, setName] = useState(sc.name)
  const [sel, setSel] = useState(sc.products ?? [])
  const [words, setWords] = useState((sc.names ?? []).join(', '))
  const [source, setSource] = useState(sc.source ?? '')
  const [err, setErr] = useState('')
  return (
    <Modal title={id ? 'Change the group' : 'Add a group of devices'} onClose={onClose}>
      <Field label="Name of the group">
        <input
          placeholder="for example Cerapur series"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>
      <h3 className={extra.h3}>Devices</h3>
      <DevicePicker
        S={S}
        catalog={catalog}
        selected={sel}
        onChange={setSel}
        onAddDevice={onAddDevice}
      />
      <details>
        <summary>More</summary>
        <Field label="Also match devices whose name contains these words (separated by commas)">
          <input value={words} onChange={(e) => setWords(e.target.value)} />
        </Field>
        <Field label="Source of the table for this group">
          <input
            placeholder="document and edition (optional)"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
        </Field>
      </details>
      {err && <Msg>{err}</Msg>}
      <div className={extra.row} style={{ marginTop: '1rem' }}>
        <button
          className="button button--primary"
          onClick={() => {
            const w = words.split(',').map((x) => x.trim()).filter(Boolean)
            if (!name.trim()) {
              return setErr('Give the group a name.')
            }
            if (!sel.length && !w.length) {
              return setErr('Choose at least one device.')
            }
            onSave(id, {
              name: name.trim(),
              ...(sel.length ? { products: [...sel].sort(sortNum) } : {}),
              ...(w.length ? { names: w } : {}),
              ...(source.trim() ? { source: source.trim() } : {}),
            })
          }}
        >
          Save
        </button>
        <button className="button button--secondary" onClick={onClose}>
          Cancel
        </button>
      </div>
    </Modal>
  )
}

// ---------------------------------------------------------------- the views

function useFilteredRows(S, filter, changed) {
  return useMemo(() => {
    const q = filter.q.trim().toLowerCase()
    const changedSet = new Set(changed)
    return S.codes.filter((r) => {
      const [id, code, add, cls] = r
      if (filter.cls && cls !== filter.cls) {
        return false
      }
      const own = textOf(S, id)
      if (filter.mode === 'missing' && own) {
        return false
      }
      if (filter.mode === 'machine' && !own?.machine) {
        return false
      }
      if (filter.mode === 'changed' && !changedSet.has(id)) {
        return false
      }
      if (q) {
        const x = shown(S, id) ?? {}
        const hay = `${code} ${add ?? ''} ${code}(${add ?? ''}) ${x.title ?? ''} ${x.cause ?? ''} ${x.fix ?? ''}`.toLowerCase()
        if (!q.split(/\s+/).every((w) => hay.includes(w))) {
          return false
        }
      }
      return true
    })
  }, [S, filter, changed])
}

function CodesView({ S, filter, setFilter, page, setPage, pageSize, setPageSize, changed, onOpen }) {
  const rows = useFilteredRows(S, filter, changed)
  const defLang = S.lang === S.brand.default
  const changedSet = useMemo(() => new Set(changed), [changed])
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safe = Math.min(page, pageCount - 1)
  const visible = rows.slice(safe * pageSize, (safe + 1) * pageSize)
  const modes = [
    ['all', 'Show all codes'],
    ...(defLang
      ? []
      : [
          ['missing', `Not yet in ${langName(S.lang)}`],
          ['machine', 'Machine translated, not checked'],
        ]),
    ['changed', 'Changed by me'],
  ]
  return (
    <>
      <div className={base.filters}>
        <input
          className={base.search}
          type="search"
          placeholder="Search a code (H08, A11 3073) or a word"
          value={filter.q}
          onChange={(e) => setFilter({ ...filter, q: e.target.value })}
        />
        <select
          value={filter.cls}
          onChange={(e) => setFilter({ ...filter, cls: e.target.value })}
          title="Type"
        >
          <option value="">All types</option>
          <TypeOptions S={S} />
        </select>
        <select
          value={filter.mode}
          onChange={(e) => setFilter({ ...filter, mode: e.target.value })}
        >
          {modes.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
        <button className="button button--primary" onClick={() => onOpen(null)}>
          Add a code
        </button>
      </div>
      <div className={base.summary}>
        {rows.length} of {S.codes.length} codes
        {changed.length > 0 && <> &middot; {changed.length} changed</>}
        <span className={base.spacer} />
        <Pager page={safe} pageCount={pageCount} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      </div>
      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Number</th>
              <th>Type</th>
              <th>What it says ({S.lang})</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const own = textOf(S, r[0])
              const x = own ?? defText(S, r[0]) ?? {}
              return (
                <tr
                  key={r[0]}
                  tabIndex={0}
                  className={extra.clickRow}
                  onClick={() => onOpen(r[0])}
                  onKeyDown={(e) => e.key === 'Enter' && onOpen(r[0])}
                >
                  <td className={extra.cell}><b className={base.key}>{r[1]}</b></td>
                  <td className={extra.cell}>{r[2] ?? ''}</td>
                  <td className={extra.cell}>
                    <SevDot S={S} cls={r[3]} />
                    {sevName(sevOfClass(S, r[3]))}
                  </td>
                  <td className={extra.cell}>
                    <span className={own ? '' : extra.fallback}>{firstLine(x.title)}</span>
                    {!own && !defLang && <span className={clsx(extra.badge, extra.missing)}>not translated</span>}
                    {own?.machine && <span className={clsx(extra.badge, extra.machine)}>machine</span>}
                    {r[4] && <span className={extra.badge}>{S.brand.scopes?.[r[4]]?.name ?? r[4]}</span>}
                    {changedSet.has(r[0]) && <span className={clsx(extra.badge, extra.changed)}>changed</span>}
                  </td>
                </tr>
              )
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={4}>
                  <div className={base.empty}>
                    {S.codes.length
                      ? 'Nothing found. Is your code missing? Add it with the button above.'
                      : 'No codes yet. Add the first one with the button above.'}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}

// all languages side by side, like the other translation editors
function TranslateView({ S, setS, changed, pageSize, setPageSize }) {
  const [field, setField] = useState('title')
  const [search, setSearch] = useState('')
  const [missingLang, setMissingLang] = useState('')
  const [modifiedOnly, setModifiedOnly] = useState(false)
  const [page, setPage] = useState(0)
  const langs = useMemo(() => {
    const def = S.brand.default
    return [def, ...Object.keys(S.texts).filter((l) => l !== def)]
  }, [S.texts, S.brand.default])
  const changedSet = useMemo(() => new Set(changed), [changed])
  const origOf = (l, id) => S.orig.texts?.[l]?.codes?.[id]
  const missingPerLang = useMemo(
    () =>
      Object.fromEntries(
        langs.map((l) => [
          l,
          S.codes.filter((r) => !(S.texts[l]?.codes?.[r[0]]?.[field] ?? '').trim()).length,
        ]),
      ),
    [S.codes, S.texts, langs, field],
  )
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return S.codes.filter((r) => {
      const id = r[0]
      if (modifiedOnly) {
        return changedSet.has(id)
      }
      if (missingLang && changedSet.has(id) === false) {
        if ((origOf(missingLang, id)?.[field] ?? '').trim()) {
          return false
        }
      }
      if (q) {
        const hay = `${r[1]} ${r[2] ?? ''} ${langs.map((l) => S.texts[l]?.codes?.[id]?.[field] ?? '').join(' ')}`.toLowerCase()
        if (!hay.includes(q) && !changedSet.has(id)) {
          return false
        }
      }
      return true
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [S.codes, search, missingLang, modifiedOnly, field, langs, changedSet])
  useEffect(() => setPage(0), [search, missingLang, modifiedOnly, field, pageSize])
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safe = Math.min(page, pageCount - 1)
  const visible = rows.slice(safe * pageSize, (safe + 1) * pageSize)
  return (
    <>
      <div className={base.filters}>
        <input
          className={base.search}
          type="search"
          placeholder="Search code or text…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={field} onChange={(e) => setField(e.target.value)} title="The text to translate">
          {FIELDS.map(([k, t]) => (
            <option key={k} value={k}>
              {t}
            </option>
          ))}
        </select>
        <FlagSelect
          value={missingLang}
          onChange={setMissingLang}
          title="Only show codes without a translation for a language"
          options={[
            { value: '', label: 'Any translation status' },
            ...langs.map((code) => ({
              value: code,
              code,
              label: `Missing ${code.toUpperCase()} (${missingPerLang[code]})`,
            })),
          ]}
        />
        <label>
          <input
            type="checkbox"
            checked={modifiedOnly}
            onChange={(e) => setModifiedOnly(e.target.checked)}
          />{' '}
          Modified only
        </label>
      </div>
      <div className={base.summary}>
        {rows.length} of {S.codes.length} codes
        {changed.length > 0 && <> &middot; {changed.length} modified</>}
        <span className={base.spacer} />
        <Pager page={safe} pageCount={pageCount} onPage={setPage} pageSize={pageSize} onPageSize={setPageSize} />
      </div>
      <div className={base.tableWrap}>
        <table className={base.table}>
          <thead>
            <tr>
              <th className={base.stickyCol}>Code</th>
              {langs.map((l, i) => (
                <th key={l} className={clsx(i === 0 && base.stickyCol2)}>
                  <LanguageFlag code={l} />
                  {l === S.brand.default && <span className={extra.badge}>original</span>}
                  {missingPerLang[l] > 0 && (
                    <span className={base.missingCount} title={`${missingPerLang[l]} codes have no ${l} text`}>
                      {missingPerLang[l]}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r[0]} className={clsx(changedSet.has(r[0]) && base.rowEdited)}>
                <td className={clsx(base.stickyCol, base.keyCell)}>
                  <div className={base.key}>{entryLabel(r)}</div>
                  <div className={base.meta}>{firstLine(defText(S, r[0])?.title)}</div>
                </td>
                {langs.map((l, i) => {
                  const cur = S.texts[l]?.codes?.[r[0]]
                  const value = cur?.[field] ?? ''
                  const was = origOf(l, r[0])?.[field] ?? ''
                  return (
                    <td
                      key={l}
                      className={clsx(
                        i === 0 && base.stickyCol2,
                        value === '' && base.cellEmpty,
                        value !== was && base.cellChanged,
                      )}
                    >
                      <textarea
                        className={extra.cellInput}
                        rows={Math.max(2, Math.min(8, Math.ceil(value.length / 38)))}
                        value={value}
                        spellCheck={false}
                        aria-label={`${entryLabel(r)} ${l}`}
                        onChange={(e) => setS((s) => setTextField(s, l, r[0], field, e.target.value))}
                      />
                      {cur?.machine && <span className={clsx(extra.badge, extra.machine)}>machine</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={langs.length + 1}>
                  <div className={base.empty}>No matching codes.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}

function SettingsView({ S, setS, catalog, onOpenGroup }) {
  const def = S.brand.default
  const t = S.texts[S.lang] ?? { lang: S.lang, classes: {}, codes: {} }
  const b = S.brand
  const setBrand = (patch) => setS((s) => ({ ...s, brand: { ...s.brand, ...patch } }))
  const setNotice = (v) =>
    setS((s) => ({
      ...s,
      texts: { ...s.texts, [s.lang]: { ...(s.texts[s.lang] ?? { lang: s.lang, classes: {}, codes: {} }), notice: v } },
    }))
  const setClass = (id, k, v) =>
    setS((s) => {
      const tt = s.texts[s.lang] ?? { lang: s.lang, classes: {}, codes: {} }
      const baseC = s.texts[def].classes[id]
      return {
        ...s,
        texts: {
          ...s.texts,
          [s.lang]: { ...tt, classes: { ...tt.classes, [id]: { title: baseC.title, meaning: baseC.meaning, ...(tt.classes[id] ?? {}), [k]: v } } },
        },
      }
    })
  const [addTypeOpen, setAddTypeOpen] = useState(false)
  const list = (v) => v.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean)
  const types = Object.keys(b.classes).sort((x, y) => Number(x) - Number(y) || x.localeCompare(y))
  return (
    <>
      <div className={extra.card}>
        <h2>About this list ({b.brand})</h2>
        <Field
          label="Where do the texts come from? (document, edition)"
          hint="Always name the document. Texts without a source are not accepted."
        >
          <textarea value={b.source ?? ''} onChange={(e) => setBrand({ source: e.target.value })} />
        </Field>
        <Field label="Rights" hint="Keep this sentence unless you know better.">
          <textarea value={b.license ?? ''} onChange={(e) => setBrand({ license: e.target.value })} />
        </Field>
        <Field
          label="Also use this list for devices of these brands (separated by commas)"
          hint="For brands that sell the same devices under another name, as EMS-ESP shows them (for example nefit)."
        >
          <input
            defaultValue={(b.applies?.brands ?? []).join(', ')}
            key={`ab-${b.brand}`}
            onBlur={(e) => {
              const l = list(e.target.value)
              const a = { ...(b.applies ?? {}) }
              if (l.length) a.brands = l
              else delete a.brands
              setBrand({ applies: a })
            }}
          />
        </Field>
        <Field
          label="Also include the codes of these lists (separated by commas)"
          hint="A user installs one file. With this, the codes of the other lists are in it too (for example buderus for nefit); a code of this list wins when both have the same code and number."
        >
          <input
            defaultValue={(b.extends ?? []).join(', ')}
            key={`ex-${b.brand}`}
            onBlur={(e) => {
              const l = list(e.target.value)
              setS((s) => {
                const brand = { ...s.brand }
                if (l.length) brand.extends = l
                else delete brand.extends
                return { ...s, brand }
              })
            }}
          />
        </Field>
        <Field label={`Notice shown with the explanations (${langName(S.lang)})`}>
          <textarea value={t.notice ?? S.texts[def].notice ?? ''} onChange={(e) => setNotice(e.target.value)} />
        </Field>
      </div>

      <h2>Types of messages ({langName(S.lang)})</h2>
      <p className={extra.hint}>
        The manufacturer groups its messages into types. The type tells how serious a code is.
      </p>
      {types.map((id) => {
        const own = t.classes?.[id]
        const cur = own ?? S.texts[def].classes[id] ?? { title: '', meaning: '' }
        const uses = S.codes.filter((r) => r[3] === id).length
        return (
          <div key={id} className={extra.card}>
            <div className={extra.row}>
              <SevDot S={S} cls={id} />
              <b>{firstLine(cur.title)}</b>
              <span className={extra.muted}>{uses} codes</span>
              {!own && S.lang !== def && <span className={clsx(extra.badge, extra.missing)}>not translated</span>}
              <span className={extra.grow} />
              <select
                aria-label="How serious"
                value={b.classes[id].severity}
                onChange={(e) =>
                  setS((s) => ({ ...s, brand: { ...s.brand, classes: { ...s.brand.classes, [id]: { ...s.brand.classes[id], severity: e.target.value } } } }))
                }
              >
                {Object.entries(SEV).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v[0]} – {v[1]}
                  </option>
                ))}
              </select>
            </div>
            <Field label="Title">
              <textarea value={cur.title} onChange={(e) => setClass(id, 'title', e.target.value)} />
            </Field>
            <Field label="What it means">
              <textarea value={cur.meaning} onChange={(e) => setClass(id, 'meaning', e.target.value)} />
            </Field>
          </div>
        )
      })}
      <button className="button button--secondary" onClick={() => setAddTypeOpen((v) => !v)}>
        Add a type
      </button>
      {addTypeOpen && (
        <TypeForm
          S={S}
          onCreate={(sev, title, meaning) => {
            setS((s) => addType(s, sev, title, meaning)[0])
            setAddTypeOpen(false)
          }}
        />
      )}

      <h2 style={{ marginTop: '1.5rem' }}>Groups of devices</h2>
      <p className={extra.hint}>
        A group is made when you choose "Only these devices" for a code. Here you can see and
        change the groups.
      </p>
      {Object.entries(b.scopes ?? {}).map(([id, sc]) => {
        const uses = S.codes.filter((r) => r[4] === id).length
        return (
          <div key={id} className={extra.card}>
            <div className={extra.row}>
              <b>{sc.name}</b>
              <span className={extra.muted}>{uses} codes</span>
              <span className={extra.grow} />
              <button className="button button--secondary button--sm" onClick={() => onOpenGroup(id)}>
                Change devices
              </button>
              <button
                className="button button--secondary button--sm"
                disabled={uses > 0}
                title={uses ? 'Codes still use this group' : ''}
                onClick={() =>
                  setS((s) => {
                    const scopes = { ...s.brand.scopes }
                    delete scopes[id]
                    return { ...s, brand: { ...s.brand, scopes } }
                  })
                }
              >
                Remove
              </button>
            </div>
            <div className={extra.chips}>
              {(sc.products ?? []).map((p) => (
                <span key={p} className={extra.chip}>
                  {deviceName(S, catalog, p)}
                </span>
              ))}
              {(sc.names ?? []).map((w) => (
                <span key={w} className={extra.chip}>
                  name contains "{w}"
                </span>
              ))}
            </div>
            {sc.source && <p className={extra.hint}>Source: {sc.source}</p>}
          </div>
        )
      })}
      {!Object.keys(b.scopes ?? {}).length && <p className={extra.muted}>No groups yet.</p>}
      <button className="button button--secondary" onClick={() => onOpenGroup(null)}>
        Add a group of devices
      </button>
    </>
  )
}

function SendView({ S, setS, repo, io, onSaved, setStatus }) {
  const files = useMemo(() => dirtyFiles(S), [S])
  const problems = useMemo(() => validate(S), [S])
  const lines = useMemo(() => summaryLines(S), [S])
  const [out, setOut] = useState(null)
  const [bump, setBump] = useState(true)
  const day = today()
  const ready = files.length > 0 && problems.length === 0 && S.send.rights && S.send.source.trim()
  const setSend = (patch) => setS((s) => ({ ...s, send: { ...s.send, ...patch } }))

  const sendOnGithub = () => {
    // remember what was sent, so a leftover draft is not shown as "not sent"
    setSend({ sentHash: hash([S.brand, S.codes, S.texts]) })
    const { url, short } = issueUrl(repo, S)
    if (!url) {
      navigator.clipboard?.writeText(suggestionText(S)).catch(() => {})
      window.open(short, '_blank', 'noopener')
      setOut({ type: 'info', text: 'Your changes are too many for a link. The text was copied: paste it into the big field on the GitHub page that just opened, and press "Submit new issue".' })
    } else {
      window.open(url, '_blank', 'noopener')
      setOut({ type: 'success', text: 'GitHub opened in a new tab with your suggestion filled in. Press "Submit new issue" there. You need a free GitHub account.' })
    }
  }
  // the files with the new version, as they are saved or downloaded: [state, files, names of the changed files]
  const prepare = () => {
    let st = S
    if (bump && files.length && S.brand.version !== day) {
      st = { ...S, brand: { ...S.brand, version: day } }
      setS(st)
    }
    return [st, serialize(st, st.store), dirtyFiles(st)]
  }
  return (
    <>
      {problems.length > 0 && (
        <Msg>
          <b>Please fix first:</b>
          <ul style={{ margin: '0.25rem 0 0' }}>
            {problems.slice(0, 12).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Msg>
      )}
      <div className={extra.card}>
        <h2>Your changes</h2>
        {lines.length ? (
          <ul>{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        ) : (
          <p className={extra.muted}>No changes yet. Add or change a code first.</p>
        )}
      </div>
      <div className={extra.card}>
        <h2>Send them</h2>
        <p>
          Your suggestion goes to the people who look after the lists. They check it before it is
          used, so nothing can break.
        </p>
        <Field label="Where do your texts come from?">
          <input
            value={S.send.source}
            placeholder="for example: the manual of my boiler, page 41, or: the display of my device"
            onChange={(e) => setSend({ source: e.target.value })}
          />
        </Field>
        <label className={extra.inline}>
          <input type="checkbox" checked={S.send.rights} onChange={(e) => setSend({ rights: e.target.checked })} />
          I may share these texts: they are from the display or the manual of my own device.
        </label>
        <div className={extra.row} style={{ marginTop: '0.75rem' }}>
          <button className="button button--primary button--lg" disabled={!ready} onClick={sendOnGithub}>
            Send my changes on GitHub
          </button>
        </div>
        {out && <Msg type={out.type}>{out.text}</Msg>}
        <p className={extra.hint}>
          The button opens GitHub with everything filled in. You press one more button there, and
          you need a free GitHub account. No GitHub account? Copy the text (under "Other ways") and
          send it to the maintainers another way.
        </p>
      </div>
      <details className={extra.card}>
        <summary>Other ways (for experienced users)</summary>
        <label className={extra.inline}>
          <input type="checkbox" checked={bump} onChange={(e) => setBump(e.target.checked)} />
          Set the version to today ({day}) when saving or downloading
        </label>
        <div className={extra.row}>
          {io.current.kind === 'folder' && (
            <button
              className="button button--secondary"
              disabled={!files.length || problems.length > 0}
              onClick={async () => {
                try {
                  const [, all, names] = prepare()
                  const dir = io.current.brandsDir
                    ? await io.current.brandsDir.getDirectoryHandle(S.name, { create: true })
                    : io.current.dir
                  const todo = names
                  for (const f of todo) {
                    // entries/... belongs to the root of the repository, the other files to the folder of the brand
                    await writeFile(f.startsWith('entries/') && io.current.root ? io.current.root : dir, f, all[f])
                  }
                  setOut({ type: 'success', text: `Saved ${todo.length} file(s) into your folder.` })
                  onSaved()
                } catch (e) {
                  setOut({ type: 'danger', text: e.message })
                }
              }}
            >
              Save into the folder
            </button>
          )}
          <button
            className="button button--secondary"
            disabled={!files.length || problems.length > 0}
            onClick={() => {
              const [, all, names] = prepare()
              for (const f of names) {
                const n = f.split('/').at(-1)
                const name = f.startsWith('entries/')
                  ? `entries-${f === 'entries/codes.json' ? 'codes.json' : `texts-${n}`}`
                  : n === 'brand.json' || n === 'codes.json'
                    ? n
                    : `texts-${n}`
                download(name, all[f])
              }
              setOut({
                type: 'success',
                text: S.store
                  ? 'Downloaded. entries-codes.json belongs into the folder entries/ as codes.json, entries-texts-xx.json into entries/texts/ as xx.json, texts-xx.json into brands/<manufacturer>/texts/ as xx.json, brand.json into brands/<manufacturer>/.'
                  : 'Downloaded. A file named texts-xx.json belongs into the folder brands/<manufacturer>/texts/ as xx.json.',
              })
            }}
          >
            Download the changed files
          </button>
          <button
            className="button button--secondary"
            disabled={!files.length}
            onClick={async () => {
              await navigator.clipboard.writeText(suggestionText(S))
              setOut({ type: 'success', text: 'Copied.' })
            }}
          >
            Copy the suggestion as text
          </button>
        </div>
        <p className={extra.hint}>
          Changed files: {files.map((f) => (f.startsWith('entries/') ? f : `brands/${S.name}/${f}`)).join(', ') || 'none'}
        </p>
      </details>
    </>
  )
}

// ---------------------------------------------------------------- the editor

export default function FaultCodeEditor() {
  const [S, setS] = useState(null)
  const [catalog, setCatalog] = useState([])
  const [status, setStatus] = useState(null)
  const [tab, setTab] = useState('codes')
  const [filter, setFilter] = useState({ q: '', cls: '', mode: 'all' })
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(50)
  const [dialog, setDialog] = useState(null)
  const [draft, setDraft] = useState(null)
  const [busy, setBusy] = useState(false)
  const [repo, setRepo] = useState(DEFAULT_REPO)
  const [branch, setBranch] = useState(DEFAULT_BRANCH)
  const [hasFSA, setHasFSA] = useState(false)
  const io = useRef({ kind: '', dir: null, brandsDir: null, root: null })
  const fileInput = useRef(null)

  useEffect(() => setHasFSA('showDirectoryPicker' in window), [])
  useEffect(() => setPage(0), [filter, S?.lang, S?.name])

  const changed = useMemo(() => (S ? changedEntryIds(S) : []), [S])
  const files = useMemo(() => (S ? dirtyFiles(S) : []), [S])
  const dirty = files.length > 0

  // what you did stays in this browser until you send it
  useEffect(() => {
    if (!S?.brand?.classes) {
      return
    }
    try {
      if (dirty) {
        localStorage.setItem(
          draftKey(S.name),
          JSON.stringify({ t: Date.now(), brand: S.brand, codes: S.codes, texts: S.texts, orig: hash(S.orig), sent: S.send.sentHash === hash([S.brand, S.codes, S.texts]) }),
        )
      } else {
        localStorage.removeItem(draftKey(S.name))
      }
    } catch {
      /* storage not available */
    }
  }, [S, dirty])

  useEffect(() => {
    if (!dirty) {
      return undefined
    }
    const onBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const confirmLeave = useCallback(
    () =>
      !dirty ||
      window.confirm('Leave this list? Your changes stay in this browser as a draft.'),
    [dirty],
  )

  // ----- loading

  const start = useCallback((name, brand, codes, texts, keep = {}) => {
    const st = newState(name, brand, codes, texts, undefined, keep)
    const d = readDraft(name)
    // a draft holds the whole lists; if they changed since, restoring it would undo those newer changes
    setDraft(
      d && JSON.stringify([d.brand, d.codes, d.texts]) !== JSON.stringify([brand, codes, texts])
        ? { ...d, stale: d.orig !== hash(st.orig) }
        : null,
    )
    setS(st)
    setTab('codes')
    setFilter({ q: '', cls: '', mode: 'all' })
  }, [])

  const loadFromBase = useCallback(
    async (baseUrl, brandName, keep = {}) => {
      const index = await fetchJson(`${baseUrl}index.json`)
      const info = index.brands.find((b) => b.brand === brandName) ?? index.brands[0]
      const dir = `${baseUrl}brands/${info.brand}/`
      // the entries layout (every fault code once in entries/) or the older one (a codes.json per brand)
      let store = null
      try {
        const rows = await fetchJson(`${baseUrl}entries/codes.json`)
        const langs = [...new Set(index.brands.flatMap((b) => b.languages))]
        const entryTexts = {}
        await Promise.all(
          langs.map(async (l) => {
            try {
              entryTexts[l] = await fetchJson(`${baseUrl}entries/texts/${l}.json`)
            } catch {
              /* a language that has no texts of entries yet */
            }
          }),
        )
        store = { rows, texts: entryTexts }
      } catch {
        store = null
      }
      const brand = await fetchJson(`${dir}brand.json`)
      const codes = store ? null : await fetchJson(`${dir}codes.json`)
      const texts = {}
      await Promise.all(
        info.languages.map(async (l) => {
          texts[l] = await fetchJson(`${dir}texts/${l}.json`)
        }),
      )
      const view = store ? buildView(info.brand, store, texts) : null
      try {
        const dev = await fetchJson(`${baseUrl}data/devices.json`)
        setCatalog(dev.devices ?? [])
      } catch {
        /* the editor works without the list of devices */
      }
      io.current = { kind: 'http', dir: null, brandsDir: null, root: null }
      start(info.brand, brand, view ? view.codes : codes, view ? view.texts : texts, {
        ...keep,
        ...(store ? { store } : {}),
        brands: index.brands.map((b) => b.brand),
        base: baseUrl,
      })
    },
    [start],
  )

  const openLists = useCallback(async () => {
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo.trim())) {
      return setStatus({ type: 'error', text: 'Write the repository like owner/name' })
    }
    setBusy(true)
    setStatus({ type: 'info', text: 'Loading…' })
    try {
      await loadFromBase(
        `https://raw.githubusercontent.com/${repo.trim()}/${encodeURIComponent(branch.trim() || DEFAULT_BRANCH)}/`,
        undefined,
        { gh: { repo: repo.trim(), branch: branch.trim() } },
      )
      setStatus(null)
    } catch (e) {
      setStatus({ type: 'error', text: `Could not load: ${e.message}` })
    } finally {
      setBusy(false)
    }
  }, [repo, branch, loadFromBase])

  const loadFolderBrand = useCallback(
    async (dir, name, keep) => {
      const brand = await readJsonFile(dir, 'brand.json')
      let codes = null
      let store = null
      const root = io.current.root
      if (root) {
        // the entries layout: entries/codes.json and entries/texts/<lang>.json in the root of the repository
        try {
          const ed = await root.getDirectoryHandle('entries')
          const rows = await readJsonFile(ed, 'codes.json')
          const entryTexts = {}
          for await (const [fname, handle] of (await ed.getDirectoryHandle('texts')).entries()) {
            if (handle.kind === 'file' && fname.endsWith('.json')) {
              entryTexts[fname.slice(0, -5)] = JSON.parse(await (await handle.getFile()).text())
            }
          }
          store = { rows, texts: entryTexts }
        } catch {
          store = null
        }
      }
      if (!store) {
        codes = await readJsonFile(dir, 'codes.json')
      }
      const texts = {}
      const td = await dir.getDirectoryHandle('texts')
      for await (const [fname, handle] of td.entries()) {
        if (handle.kind === 'file' && fname.endsWith('.json')) {
          texts[fname.slice(0, -5)] = JSON.parse(await (await handle.getFile()).text())
        }
      }
      io.current.kind = 'folder'
      io.current.dir = dir
      const view = store ? buildView(name, store, texts) : null
      start(name, brand, view ? view.codes : codes, view ? view.texts : texts, store ? { ...keep, store } : keep)
    },
    [start],
  )

  const openFolder = useCallback(async () => {
    if (!hasFSA) {
      return setStatus({ type: 'error', text: 'This browser cannot open folders. Use Chrome or Edge, or open the lists from GitHub.' })
    }
    try {
      const root = await window.showDirectoryPicker({ mode: 'readwrite' })
      let brandsDir = null
      try {
        brandsDir = await root.getDirectoryHandle('brands')
      } catch {
        /* maybe the folder of one brand */
      }
      if (brandsDir) {
        const names = []
        for await (const [n, hd] of brandsDir.entries()) {
          if (hd.kind === 'directory') {
            names.push(n)
          }
        }
        if (!names.length) {
          throw new Error('There is no manufacturer in the folder brands')
        }
        io.current = { kind: 'folder', dir: null, brandsDir, root }
        try {
          const dev = await readJsonFile(await root.getDirectoryHandle('data'), 'devices.json')
          setCatalog(dev.devices ?? [])
        } catch {
          /* optional */
        }
        await loadFolderBrand(await brandsDir.getDirectoryHandle(names[0]), names[0], { brands: names })
      } else {
        io.current = { kind: 'folder', dir: root, brandsDir: null, root: null }
        await loadFolderBrand(root, root.name, { brands: [root.name] })
      }
      setStatus(null)
    } catch (e) {
      if (e.name !== 'AbortError') {
        setStatus({ type: 'error', text: e.message })
      }
    }
  }, [hasFSA, loadFolderBrand])

  const onFiles = async (list) => {
    try {
      let brand
      let codes
      const texts = {}
      for (const f of list) {
        const j = JSON.parse(await f.text())
        if (f.name === 'brand.json') brand = j
        else if (f.name === 'codes.json') codes = j
        else if (j && typeof j.lang === 'string') texts[j.lang] = j
        else throw new Error(`${f.name} is not a file of the lists`)
      }
      if (brand && !codes) {
        throw new Error('This repository keeps every fault code once in entries/. Open the folder of the repository, or the lists from GitHub, instead of single files.')
      }
      if (!brand || !codes) {
        throw new Error('brand.json and codes.json are needed')
      }
      io.current = { kind: 'files', dir: null, brandsDir: null, root: null }
      start(brand.brand, brand, codes, texts)
      setStatus(null)
    } catch (e) {
      setStatus({ type: 'error', text: e.message })
    }
  }

  const changeBrand = async (name) => {
    if (!confirmLeave()) {
      return
    }
    const keep = { brands: S.brands, gh: S.gh, base: S.base }
    try {
      if (io.current.kind === 'folder' && io.current.brandsDir) {
        await loadFolderBrand(await io.current.brandsDir.getDirectoryHandle(name), name, keep)
      } else if (io.current.kind === 'http') {
        await loadFromBase(S.base, name, { gh: S.gh })
      }
    } catch (e) {
      setStatus({ type: 'error', text: e.message })
    }
  }

  // ----- changes

  const addDevice = (dev) =>
    setS((s) => ({ ...s, brand: { ...s.brand, devices: [...(s.brand.devices ?? []), dev] } }))

  const onSaveEntry = (f) => {
    setS((s) => {
      let st = s
      let scope = ''
      if (!f.all) {
        const ids = [...f.sel].sort(sortNum)
        const [s2, id] = scopeFor(st, catalog, ids, f.groupName, f.curScope)
        st = s2
        scope = id
      }
      const add = f.a === '' ? null : Number(f.a)
      // a new entry gets its key now, from its code and number (see FORMAT.md of the lists)
      const id = f.isNew ? newKey(st, f.c, add, f.texts[st.brand.default]?.title ?? '', f.cls) : f.row[0]
      const row = [id, f.c, add, f.cls, ...(scope ? [scope] : [])]
      return saveEntry(st, { isNew: f.isNew, oldRow: f.oldRow, row, texts: f.texts, keepCheckedFor: f.checkedLang })
    })
    setDialog(null)
  }

  const reset = () => {
    // what was saved into the folder is the new starting point
    setS((s) => ({
      ...s,
      // the merged entries are the new starting point, too
      ...(s.store ? { store: mergeStore(s.name, s, s.store) } : {}),
      orig: clone({ name: s.name, brand: s.brand, codes: s.codes, texts: s.texts }),
      isNew: false,
    }))
  }

  const langOptions = S
    ? Object.keys(S.texts).map((l) => ({
        value: l,
        code: l,
        label: `${langName(l)}${l === S.brand.default ? ' – original' : ''}`,
      }))
    : []

  // ----- render

  const toolbar = (
    <div className={base.toolbar}>
      <button className="button button--primary" onClick={openLists} disabled={busy}>
        Open the lists
      </button>
      {S && (
        <>
          <select
            value={S.name}
            onChange={(e) => changeBrand(e.target.value)}
            title="Manufacturer"
          >
            {S.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <FlagSelect
            value={S.lang}
            onChange={(l) => setS((s) => ({ ...s, lang: l }))}
            title="The language you edit"
            options={langOptions}
          />
          <button className="button button--secondary" onClick={() => setDialog({ kind: 'lang' })}>
            Add language
          </button>
        </>
      )}
      <button className="button button--secondary" onClick={() => setDialog({ kind: 'brand' })}>
        New manufacturer
      </button>
      {S && <span className={base.fileName}>{S.name}{dirty && ' *'}</span>}
    </div>
  )

  return (
    <div className={base.root}>
      {toolbar}
      {status && (
        <div
          className={clsx(
            'alert',
            base.status,
            status.type === 'error' && 'alert--danger',
            status.type === 'ok' && 'alert--success',
            status.type === 'info' && 'alert--info',
          )}
        >
          {status.text}
        </div>
      )}

      {!S && (
        <div className={base.empty}>
          <h2>Help to improve the fault code lists</h2>
          <p>
            The lists explain what a code on the display of your heating system means, what may
            cause it, and what to do. Anyone can add a missing code, fix a text or translate. You do
            not need to program anything.
          </p>
          <ol>
            <li><b>Open a list.</b> Look for your code, or add a new one.</li>
            <li><b>Choose the devices</b> the code is for, from a list.</li>
            <li>
              <b>Send your changes</b> to the people who look after the lists. They check them before
              they are used.
            </li>
          </ol>
          <p>
            <button className="button button--primary button--lg" onClick={openLists} disabled={busy}>
              Open the lists
            </button>
          </p>
          <details>
            <summary>Other ways to open the lists</summary>
            <p className={extra.hint}>Normally you do not need this.</p>
            <div className={extra.row}>
              <label>
                Repository on GitHub{' '}
                <input value={repo} onChange={(e) => setRepo(e.target.value)} />
              </label>
              <label>
                Branch{' '}
                <input size={8} value={branch} onChange={(e) => setBranch(e.target.value)} />
              </label>
            </div>
            <div className={extra.row} style={{ marginTop: '0.5rem' }}>
              <button className="button button--secondary" onClick={openFolder}>
                Open a folder on this computer
              </button>
              <button className="button button--secondary" onClick={() => fileInput.current?.click()}>
                Choose files
              </button>
              <input
                ref={fileInput}
                type="file"
                multiple
                accept=".json"
                hidden
                onChange={(e) => {
                  const f = [...e.target.files]
                  e.target.value = ''
                  if (f.length) onFiles(f)
                }}
              />
            </div>
          </details>
          <p className={extra.muted}>
            Nothing is sent anywhere until you decide to send your changes. Only add texts you may
            share: from the display or the manual of your own device.
          </p>
        </div>
      )}

      {S && (
        <>
          {draft && (
            <Msg type={draft.stale ? 'warning' : 'info'}>
              {draft.sent
                ? `You opened a GitHub suggestion with your changes from ${new Date(draft.t).toLocaleString()}. If you submitted it there, forget them here.`
                : `You have changes from ${new Date(draft.t).toLocaleString()} that were not sent.`}{' '}
              {draft.stale && (
                <b>
                  The lists changed since then: continuing replaces them with your old copy, so newer
                  changes by others would be undone. Check "Your changes" before you send.{' '}
                </b>
              )}
              <button
                className="button button--sm button--primary"
                onClick={() => {
                  setS((s) => ({ ...s, brand: draft.brand, codes: draft.codes, texts: draft.texts }))
                  setDraft(null)
                }}
              >
                Continue with them
              </button>{' '}
              <button
                className="button button--sm button--secondary"
                onClick={() => {
                  try {
                    localStorage.removeItem(draftKey(S.name))
                  } catch {
                    /* */
                  }
                  setDraft(null)
                }}
              >
                Forget them
              </button>
            </Msg>
          )}
          <ul className="tabs">
            {TABS.map(([id, t]) => (
              <li
                key={id}
                className={clsx('tabs__item', tab === id && 'tabs__item--active')}
                onClick={() => setTab(id)}
              >
                {id === 'send' && changed.length ? `${t} (${changed.length})` : t}
              </li>
            ))}
          </ul>
          {tab === 'codes' && (
            <CodesView
              S={S}
              filter={filter}
              setFilter={setFilter}
              page={page}
              setPage={setPage}
              pageSize={pageSize}
              setPageSize={setPageSize}
              changed={changed}
              onOpen={(id) => setDialog({ kind: 'entry', id })}
            />
          )}
          {tab === 'translate' && (
            <TranslateView S={S} setS={setS} changed={changed} pageSize={pageSize} setPageSize={setPageSize} />
          )}
          {tab === 'settings' && (
            <SettingsView S={S} setS={setS} catalog={catalog} onOpenGroup={(id) => setDialog({ kind: 'group', id })} />
          )}
          {tab === 'send' && (
            <SendView S={S} setS={setS} repo={S.gh?.repo ?? DEFAULT_REPO} io={io} onSaved={reset} setStatus={setStatus} />
          )}
        </>
      )}

      {dialog?.kind === 'entry' && S && (
        <EntryDialog
          key={dialog.id ?? 'new'}
          S={S}
          catalog={catalog}
          id={dialog.id}
          onClose={() => setDialog(null)}
          onSave={onSaveEntry}
          onRemove={(row) => {
            setS((s) => removeEntry(s, row))
            setDialog(null)
          }}
          onAddDevice={addDevice}
          onAddType={(sev, title, meaning) => {
            const [next, id] = addType(S, sev, title, meaning)
            setS(next)
            return id
          }}
        />
      )}
      {dialog?.kind === 'group' && S && (
        <GroupDialog
          S={S}
          catalog={catalog}
          id={dialog.id}
          onClose={() => setDialog(null)}
          onAddDevice={addDevice}
          onSave={(id, next) => {
            setS((s) => {
              const scopes = { ...(s.brand.scopes ?? {}) }
              if (id) {
                scopes[id] = next
              } else {
                let k = slug(next.name)
                for (let i = 2; scopes[k]; i++) k = `${slug(next.name)}-${i}`
                scopes[k] = next
              }
              return { ...s, brand: { ...s.brand, scopes } }
            })
            setDialog(null)
          }}
        />
      )}
      {dialog?.kind === 'lang' && S && (
        <AddLangDialog
          S={S}
          onClose={() => setDialog(null)}
          onAdd={(l) => {
            setS((s) => ({ ...s, texts: { ...s.texts, [l]: { lang: l, classes: {}, codes: {} } }, lang: l }))
            setDialog(null)
          }}
        />
      )}
      {dialog?.kind === 'brand' && (
        <NewBrandDialog
          S={S}
          onClose={() => setDialog(null)}
          onCreate={(key, lang, source) => {
            if (S && !confirmLeave()) {
              return
            }
            io.current.kind = io.current.kind || 'files'
            setS(createBrandState(S, key, lang, source))
            setTab('codes')
            setDialog(null)
          }}
        />
      )}
    </div>
  )
}
