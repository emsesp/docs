import React, { useEffect, useState } from 'react'
import Admonition from '@theme/Admonition'
import Link from '@docusaurus/Link'
import Translate from '@docusaurus/Translate'

const FALLBACK = {
  stable: { version: '3.9.1' },
  dev: { version: '3.10.0-dev' },
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

// one request per page load, shared by every component that shows a version
let versionsPromise
const loadVersions = () =>
  (versionsPromise ??= fetch('https://emsesp.org/versions.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((data) => ({
      stable: data.stable || FALLBACK.stable,
      dev: data.dev || FALLBACK.dev,
    }))
    .catch(() => FALLBACK))

export function useLatestReleases() {
  const [versions, setVersions] = useState(FALLBACK)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadVersions().then((v) => {
      if (cancelled) return
      setVersions(v)
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const stable = versions.stable || {}
  const dev = versions.dev || {}
  return {
    stableVersion: stable.version || FALLBACK.stable.version,
    devVersion: dev.version || FALLBACK.dev.version,
    stableDate: formatDate(stable.date),
    devDate: formatDate(dev.date),
    loaded,
  }
}

export function StablePill({ label = 'Stable', devLabel = 'Dev' }) {
  const { stableVersion, devVersion, loaded } = useLatestReleases()
  const style = { opacity: loaded ? 1 : 0, transition: 'opacity 0.2s' }
  return (
    <>
      <p className="home-pill" style={style}>
        {label} · {stableVersion}
      </p>{' '}
      <p className="home-pill" style={style}>
        {devLabel} · {devVersion}
      </p>
    </>
  )
}

export function StableVersion() {
  const { stableVersion, loaded } = useLatestReleases()
  return (
    <strong style={{ opacity: loaded ? 1 : 0.7, transition: 'opacity 0.2s' }}>
      v{stableVersion}
    </strong>
  )
}

export function DevVersion() {
  const { devVersion, loaded } = useLatestReleases()
  return (
    <strong style={{ opacity: loaded ? 1 : 0.7, transition: 'opacity 0.2s' }}>
      v{devVersion}
    </strong>
  )
}

/** Says that a version is not released yet. Disappears by itself once the stable release has reached it. */
export function ComingSoon({ version }) {
  const { stableVersion, loaded } = useLatestReleases()
  const released = stableVersion.localeCompare(version, undefined, { numeric: true }) >= 0
  if (!loaded || released) return null
  return (
    <Admonition type="info">
      <Translate
        id="comingSoon.text"
        values={{
          version,
          devBuild: (
            <Link to="https://github.com/emsesp/EMS-ESP32/releases/tag/latest">
              <Translate id="comingSoon.devBuild">development build</Translate>
            </Link>
          ),
        }}
      >
        {'Version {version} is not released yet. Until then, its features are only in the {devBuild}.'}
      </Translate>
    </Admonition>
  )
}

export function FirmwareLink({ variant }) {
  const { stableVersion, loaded } = useLatestReleases()
  const underscored = stableVersion.replace(/\./g, '_')
  const fileName = `EMS-ESP-${underscored}-${variant}.bin`
  const url = `https://github.com/emsesp/EMS-ESP32/releases/download/v${stableVersion}/${fileName}`
  return (
    <a
      href={url}
      style={{ opacity: loaded ? 1 : 0.7, transition: 'opacity 0.2s' }}
    >
      {fileName}
    </a>
  )
}

export default function LatestReleases() {
  const { stableVersion, devVersion, stableDate, devDate, loaded } =
    useLatestReleases()

  return (
    <ul style={{ opacity: loaded ? 1 : 0.7, transition: 'opacity 0.2s' }}>
      <li>
        <strong>Stable:</strong>{' '}
        <a
          href={`https://github.com/emsesp/EMS-ESP32/releases/tag/v${stableVersion}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          v{stableVersion}
        </a>
        {stableDate && (
          <span style={{ color: 'var(--ifm-color-emphasis-600)' }}>
            {' '}
            — {stableDate}
          </span>
        )}
      </li>
      <li>
        <strong>Development:</strong>{' '}
        <a
          href="https://github.com/emsesp/EMS-ESP32/releases/tag/latest"
          target="_blank"
          rel="noopener noreferrer"
        >
          v{devVersion}
        </a>
        {devDate && (
          <span style={{ color: 'var(--ifm-color-emphasis-600)' }}>
            {' '}
            — {devDate}
          </span>
        )}
      </li>
    </ul>
  )
}
