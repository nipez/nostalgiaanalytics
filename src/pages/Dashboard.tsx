import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchDashboard, type DashboardReport } from '../lib/supabase'

const DAY_OPTIONS = [7, 14, 30] as const

function maxOf<T>(rows: T[], pick: (r: T) => number): number {
  return rows.reduce((m, r) => Math.max(m, pick(r)), 0) || 1
}

function ReportPanels({ data }: { data: DashboardReport }) {
  const { overview: o } = data
  const pageMax = maxOf(data.top_pages, (r) => r.views)
  const sourceMax = maxOf(data.sources, (r) => r.sessions)
  const utmMax = maxOf(data.utm_sources, (r) => r.sessions)
  const deviceMax = maxOf(data.devices, (r) => r.sessions)
  const dayMax = maxOf(data.daily, (r) => r.pageviews)

  return (
    <>
      <div className="na-kpi-row">
        <article className="na-kpi">
          <p className="na-kpi-label">Pageviews</p>
          <p className="na-kpi-value">{o.pageviews}</p>
        </article>
        <article className="na-kpi">
          <p className="na-kpi-label">Sessions</p>
          <p className="na-kpi-value">{o.sessions}</p>
        </article>
        <article className="na-kpi">
          <p className="na-kpi-label">Users</p>
          <p className="na-kpi-value">{o.visitors}</p>
        </article>
        <article className="na-kpi">
          <p className="na-kpi-label">Avg. session</p>
          <p className="na-kpi-value">{o.avg_session_seconds}s</p>
        </article>
        <article className="na-kpi">
          <p className="na-kpi-label">Total time</p>
          <p className="na-kpi-value">{o.total_minutes}m</p>
        </article>
      </div>

      <div className="na-panel-grid">
        <section className="na-panel na-panel--wide">
          <h2>Sessions &amp; pageviews — daily</h2>
          {data.daily.length === 0 ? (
            <p>No data yet. Install the tracker on a site.</p>
          ) : (
            <div className="na-spark">
              {data.daily.map((d) => (
                <div
                  key={d.day}
                  className="na-spark-bar"
                  style={{ height: `${Math.max(6, (d.pageviews / dayMax) * 100)}%` }}
                  title={`${d.day}: ${d.pageviews} views, ${d.sessions} sessions`}
                />
              ))}
            </div>
          )}
        </section>

        <section className="na-panel">
          <h2>Top pages</h2>
          {data.top_pages.map((row) => (
            <div key={row.path} className="na-bar-row">
              <span className="na-bar-label">{row.path}</span>
              <div className="na-bar-track">
                <div
                  className="na-bar-fill"
                  style={{ width: `${(row.views / pageMax) * 100}%` }}
                />
              </div>
              <span>{row.views}</span>
            </div>
          ))}
        </section>

        <section className="na-panel">
          <h2>All traffic sources</h2>
          {data.sources.map((row) => (
            <div key={row.source} className="na-bar-row">
              <span className="na-bar-label">{row.source}</span>
              <div className="na-bar-track">
                <div
                  className="na-bar-fill na-bar-fill--green"
                  style={{ width: `${(row.sessions / sourceMax) * 100}%` }}
                />
              </div>
              <span>{row.sessions}</span>
            </div>
          ))}
        </section>

        <section className="na-panel">
          <h2>UTM source</h2>
          {data.utm_sources.map((row) => (
            <div key={row.utm_source} className="na-bar-row">
              <span className="na-bar-label">{row.utm_source}</span>
              <div className="na-bar-track">
                <div
                  className="na-bar-fill na-bar-fill--orange"
                  style={{ width: `${(row.sessions / utmMax) * 100}%` }}
                />
              </div>
              <span>{row.sessions}</span>
            </div>
          ))}
        </section>

        <section className="na-panel">
          <h2>Devices</h2>
          {data.devices.map((row) => (
            <div key={row.device} className="na-bar-row">
              <span className="na-bar-label">{row.device}</span>
              <div className="na-bar-track">
                <div
                  className="na-bar-fill"
                  style={{ width: `${(row.sessions / deviceMax) * 100}%` }}
                />
              </div>
              <span>{row.sessions}</span>
            </div>
          ))}
        </section>

        {data.events.length > 0 && (
          <section className="na-panel">
            <h2>Goals / events</h2>
            {data.events.map((row) => (
              <div key={row.event_name} className="na-bar-row">
                <span className="na-bar-label">{row.event_name}</span>
                <div className="na-bar-track">
                  <div className="na-bar-fill na-bar-fill--green" style={{ width: '100%' }} />
                </div>
                <span>{row.count}</span>
              </div>
            ))}
          </section>
        )}
      </div>

      <p className="na-foot" style={{ textAlign: 'left', marginTop: 24 }}>
        Generated {new Date(data.generated_at).toLocaleString()} ·{' '}
        {data.site_name} · Last {data.days} days
      </p>
    </>
  )
}

export function Dashboard() {
  const [params, setParams] = useSearchParams()
  const envSite = import.meta.env.VITE_DEMO_SITE_KEY ?? ''
  const envSecret = import.meta.env.VITE_DEMO_REPORT_SECRET ?? ''

  const siteKey = params.get('site') ?? envSite
  const secretParam = params.get('key') ?? ''

  const [secretInput, setSecretInput] = useState(secretParam)
  const [siteInput, setSiteInput] = useState(siteKey)
  const [days, setDays] = useState(7)
  const [report, setReport] = useState<DashboardReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const activeSecret = useMemo(
    () => secretParam || envSecret,
    [secretParam, envSecret]
  )

  const load = useCallback(async () => {
    if (!siteKey || !activeSecret) {
      setReport(null)
      return
    }
    setLoading(true)
    setError(null)
    const result = await fetchDashboard(siteKey, activeSecret, days)
    setLoading(false)
    if (result.ok) setReport(result.data)
    else {
      setReport(null)
      setError(result.message)
    }
  }, [siteKey, activeSecret, days])

  useEffect(() => {
    void load()
  }, [load])

  const unlock = (e: React.FormEvent) => {
    e.preventDefault()
    const next = new URLSearchParams()
    if (siteInput.trim()) next.set('site', siteInput.trim())
    if (secretInput.trim()) next.set('key', secretInput.trim())
    setParams(next)
  }

  const needsUnlock = !siteKey || !activeSecret

  return (
    <div className="na-dash">
      <header className="na-dash-header">
        <div className="na-dash-header-inner">
          <div>
            <Link to="/" className="na-logo">
              Nostalgia<span>Analytics</span>
            </Link>
            <p className="na-dash-sub">Audience overview — like the old days</p>
          </div>
          {!needsUnlock && (
            <div className="na-dash-controls">
              <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
                {DAY_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    Last {d} days
                  </option>
                ))}
              </select>
              <button type="button" className="na-btn" onClick={() => void load()}>
                Refresh
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="na-dash-body">
        {needsUnlock && (
          <form className="na-unlock" onSubmit={unlock}>
            <h2 style={{ marginTop: 0 }}>Sign in to report</h2>
            <p style={{ color: '#5f6368', fontSize: '0.9rem' }}>
              Site key + report secret from your <code>na_sites</code> row.
            </p>
            <label htmlFor="site">Site key</label>
            <input
              id="site"
              value={siteInput}
              onChange={(e) => setSiteInput(e.target.value)}
              placeholder="demo_site_key_change_me"
            />
            <label htmlFor="secret">Report secret</label>
            <input
              id="secret"
              type="password"
              value={secretInput}
              onChange={(e) => setSecretInput(e.target.value)}
              placeholder="demo_report_secret_change_me"
            />
            <button type="submit" className="na-btn" style={{ width: '100%' }}>
              View dashboard
            </button>
          </form>
        )}

        {error && <div className="na-error">{error}</div>}
        {loading && !needsUnlock && <p>Loading report…</p>}
        {!loading && report && <ReportPanels data={report} />}
      </div>
    </div>
  )
}
