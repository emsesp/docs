import React, {useEffect, useMemo, useState} from 'react'
import Link from '@docusaurus/Link'
import styles from './styles.module.css'

// The lists are read live from the main branch of the fault code repository (raw.githubusercontent.com allows
// reading from a web page), so the page is up to date after every merge there.
const REPO = 'emsesp/faultcodes'
const RAW = `https://raw.githubusercontent.com/${REPO}/main/`
const FORM = `https://github.com/${REPO}/issues/new?template=missing-code.yml`
const PAGE = 50
const URL_RE = /(https?:\/\/[^\s;,)]+)/g

const fetchJson = async (url) => {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  return r.json()
}

// a link to the report form with what is known already filled in; nothing is sent before the person submits there
const reportUrl = (row) => {
  const q = new URLSearchParams({
    template: 'missing-code.yml',
    title: `[code] ${row.brandName} ${row.code}${row.add !== null ? ` (${row.add})` : ''}`,
    brand: row.brandName,
    code: row.add !== null ? `${row.code} and ${row.add}` : row.code,
    text: row.title,
  })
  return `https://github.com/${REPO}/issues/new?${q.toString()}`
}

// "this entry of another brand is true for my device": the form gets the brand of the device and the entry that was found
const alsoUrl = (row, brand, source) => {
  const entry = `${row.brandName} ${row.code}${row.add !== null ? ` ${row.add}` : ''}`
  const q = new URLSearchParams({
    template: 'missing-code.yml',
    title: `[code] ${entry} also applies to ${brand}`,
    brand,
    code: row.add !== null ? `${row.code} and ${row.add}` : row.code,
    also: entry,
    text: `${row.title}

Found in the list of ${row.brandName}. Source of that entry: ${(source ?? '').length > 200 ? `${source.slice(0, 200).replace(/\s+\S*$/, '')}…` : source ?? ''}`,
  })
  return `https://github.com/${REPO}/issues/new?${q.toString()}`
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)

const Linked = ({text}) =>
  text.split(URL_RE).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer">
        {part.length > 60 ? `${part.slice(0, 57)}…` : part}
      </a>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    ),
  )

const Source = ({text}) => {
  if (!text) return null
  if (text.length <= 240) return <Linked text={text} />
  return (
    <details className={styles.inline}>
      <summary>{text.slice(0, 200).replace(/\s+\S*$/, '')}…</summary>
      <Linked text={text} />
    </details>
  )
}

const Entry = ({row, brands, presence, needAll}) => {
  const [open, setOpen] = useState(false)
  const [also, setAlso] = useState(false)
  const [other, setOther] = useState('')
  const scope = row.scope ? row.pack.scopes?.[row.scope] : null
  const source = scope?.source ?? row.pack.source
  const severity = row.pack.classes?.[row.cls]?.severity
  return (
    <div className={styles.entry}>
      <div className={styles.head}>
        <span className={styles.code}>{row.code}</span>
        <span className={styles.muted}>{row.add !== null ? `additional code ${row.add}` : 'no additional code'}</span>
        <span className={`badge ${styles.badge}`}>{row.brandName}</span>
        {severity && <span className={`badge ${styles.badge}`}>{severity}</span>}
        {row.flag === 'm' && <span className={`badge ${styles.badge}`}>machine translated</span>}
        {row.flag === 'f' && <span className={`badge ${styles.badge}`}>not translated yet</span>}
      </div>
      <div className={styles.title}>{row.title}</div>
      {(row.cause || row.fix) && (
        <details className={styles.inline}>
          <summary>Cause and remedy</summary>
          {row.cause && <p className={styles.text}><strong>Cause:</strong> {row.cause}</p>}
          {row.fix && <p className={styles.text}><strong>Remedy:</strong> {row.fix}</p>}
        </details>
      )}
      <div className={styles.muted}>Only for: {scope ? scope.name : 'all models of this list'}</div>
      <div className={styles.muted}>Source: <Source text={source} /></div>
      <div className={styles.actions}>
        <button type="button" className="button button--sm button--primary" onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Report a problem'}
        </button>{' '}
        <button type="button" className="button button--sm button--primary" onClick={() => {
            if (!also) needAll()
            setAlso(!also)
          }}>
          {also ? 'Close' : 'Applies to my device too'}
        </button>
      </div>
      {also && (
        <div className={styles.panel}>
          <strong>This text is true for my device, which has another brand</strong>
          <p className={styles.muted}>
            Choose the brand of your device. On GitHub you add your product id and how you know that the text applies (the
            display of your device, or a document and its page). The same code can mean something else on another
            generation of devices, so a text is only copied for the products it is confirmed for. Brands that already have this code are not offered, so nothing is reported twice.
          </p>
          <select value={other} onChange={(e) => setOther(e.target.value)} aria-label="Brand of my device">
            <option value="">Choose the brand…</option>
            {brands.filter((b) => b !== row.brandName).map((b) => {
              const p = presence(b, row.code, row.add, scope?.name)
              const label = !p
                ? `${b} (checking…)`
                : p.has
                  ? `${b} (already in this list)`
                  : p.scopes.length
                    ? `${b} (only for ${p.scopes.join(', ')} so far)`
                    : b
              return (
                <option key={b} value={b} disabled={!p || p.has}>{label}</option>
              )
            })}
          </select>{' '}
          {other && presence(other, row.code, row.add, scope?.name) && !presence(other, row.code, row.add, scope?.name).has && (
            <a className="button button--sm button--primary" href={alsoUrl(row, other, source)} target="_blank" rel="noopener noreferrer">
              Continue on GitHub
            </a>
          )}
        </div>
      )}
      {open && (
        <div className={styles.panel}>
          <strong>What GitHub will show, already filled in</strong>
          <ul className={styles.facts}>
            <li>Brand: {row.brandName}</li>
            <li>Code: {row.add !== null ? `${row.code} and ${row.add}` : row.code}</li>
            <li>Current text: {row.title}</li>
          </ul>
          <p className={styles.muted}>
            Still to fill in there: what is wrong (the explanation is wrong or missing in your language), your device and product id, the correct text and where it comes from (document and page).
          </p>
          <a className="button button--sm button--primary" href={reportUrl(row)} target="_blank" rel="noopener noreferrer">
            Continue on GitHub
          </a>
          <span className={styles.muted}> A GitHub account is needed. Nothing is sent until you submit the form there.</span>
        </div>
      )}
    </div>
  )
}

export default function FaultCodeLookup() {
  const [index, setIndex] = useState(null)
  const [released, setReleased] = useState('')
  const [error, setError] = useState('')
  const [brand, setBrand] = useState('')
  const [lang, setLang] = useState('en')
  const [packs, setPacks] = useState({})
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [everything, setEverything] = useState(false)

  useEffect(() => {
    fetchJson(`${RAW}index.json`).then(setIndex, (e) => setError(`Could not load the lists: ${e.message}`))
    // the newest release tag is vYYYY-MM-DD; a list with a later version is on main but not released yet
    fetchJson(`https://api.github.com/repos/${REPO}/releases/latest`).then(
      (r) => setReleased(String(r.tag_name ?? '').replace(/^v/, '')),
      () => {},
    )
  }, [])

  const langOf = (b, l) => ((b.packLanguages ?? b.languages).includes(l) ? l : b.default)
  const wanted = useMemo(() => (index ? index.brands.filter((b) => !brand || b.brand === brand) : []), [index, brand])
  // the lists of the other brands are only loaded when somebody asks whether an entry also applies to another brand
  const toLoad = useMemo(() => (everything && index ? index.brands : wanted), [everything, index, wanted])
  const languages = useMemo(
    () => [...new Set((index?.brands ?? []).flatMap((b) => b.packLanguages ?? b.languages))],
    [index],
  )

  useEffect(() => {
    const missing = toLoad.map((b) => [b, langOf(b, lang)]).filter(([b, l]) => !packs[`${b.brand}.${l}`])
    if (!missing.length) return
    let stop = false
    setLoading(true)
    Promise.all(missing.map(([b, l]) => fetchJson(`${RAW}packs/${b.brand}/${b.brand}.${l}.json`).then((p) => [`${b.brand}.${l}`, p])))
      .then((list) => !stop && setPacks((old) => ({...old, ...Object.fromEntries(list)})))
      .catch((e) => !stop && setError(`Could not load a list: ${e.message}`))
      .finally(() => !stop && setLoading(false))
    return () => {
      stop = true
      // the next run may find everything loaded and not start a load, so it would never clear this
      setLoading(false)
    }
  }, [toLoad, lang, packs])

  const rows = useMemo(() => {
    const out = []
    const seen = new Set()
    for (const b of wanted) {
      const pack = packs[`${b.brand}.${langOf(b, lang)}`]
      if (!pack) continue
      for (const r of pack.codes) {
        // Nefit repeats the Buderus entries: show one of them when all brands are shown
        const key = `${r[0]}|${r[1]}|${r[3]}`
        if (!brand && b.extends && seen.has(key)) continue
        out.push({brandName: cap(b.brand), code: r[0], add: r[1], cls: r[2], title: r[3], cause: r[4], fix: r[5], flag: r[6] ?? '', scope: r[7] ?? '', pack, key: `${b.brand}|${key}`})
        if (!b.extends) seen.add(key)
      }
    }
    return out
  }, [wanted, packs, lang, brand])

  // is the code (with this additional code, or an entry for every additional code) already in the list of that brand?
  const presence = (brandName, code, add, scopeName) => {
    const b = index.brands.find((x) => cap(x.brand) === brandName)
    const pack = b && packs[`${b.brand}.${langOf(b, lang)}`]
    if (!pack) return null
    const hits = pack.codes.filter((r) => r[0] === code && (r[1] === add || r[1] === null))
    const open = hits.some((r) => !r[7])
    const scopes = [...new Set(hits.filter((r) => r[7]).map((r) => pack.scopes?.[r[7]]?.name).filter(Boolean))]
    // an entry of the other list for the same devices as this one counts as the same entry
    return {has: open || (!!scopeName && scopes.includes(scopeName)), scopes}
  }

  const found = useMemo(() => {
    const s = query.trim().toLowerCase()
    if (!s) return rows
    return rows.filter((r) => `${r.code} ${r.add ?? ''} ${r.title} ${r.cause}`.toLowerCase().includes(s))
  }, [rows, query])

  useEffect(() => setLimit(PAGE), [query, brand, lang])

  if (error) return <p className={styles.error}>{error}</p>
  if (!index) return <p>Loading the lists…</p>

  return (
    <div className={styles.root}>
      <div className={styles.cards}>
        {index.brands.map((b) => (
          <div key={b.brand} className={styles.card}>
            <div className={styles.muted}>{cap(b.brand)}</div>
            <div className={styles.count}>{b.entries}</div>
            <div className={styles.small}>{b.version} · {(b.packLanguages ?? b.languages).join(', ')}</div>
            {released && b.version > released && <div className={styles.warn}>not yet released</div>}
          </div>
        ))}
      </div>

      <div className={styles.row}>
        <input
          type="search"
          className={styles.grow}
          placeholder="Code or text, for example 1018 or sensor"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search the fault codes"
        />
        <select value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Brand">
          <option value="">All brands</option>
          {index.brands.map((b) => (
            <option key={b.brand} value={b.brand}>{cap(b.brand)}</option>
          ))}
        </select>
        <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language">
          {languages.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <a className="button button--sm button--primary" href={FORM} target="_blank" rel="noopener noreferrer">
          My code is not here
        </a>
      </div>

      <p className={styles.muted}>
        {loading ? 'Loading… ' : ''}{found.length} of {rows.length} entries. Lists whose language is not available are shown in their own language.
      </p>

      {found.slice(0, limit).map((r) => (
        <Entry key={r.key + r.scope} row={r} brands={index.brands.map((b) => cap(b.brand))} presence={presence} needAll={() => setEverything(true)} />
      ))}
      {found.length > limit && (
        <button type="button" className="button button--primary" onClick={() => setLimit(limit + PAGE)}>
          Show more
        </button>
      )}
      {!loading && found.length === 0 && (
        <p>
          No entry found. <a href={FORM} target="_blank" rel="noopener noreferrer">Tell us about this code</a> or add it
          yourself with the <Link to="/faultcode-editor">Fault Code Editor</Link>.
        </p>
      )}
    </div>
  )
}
