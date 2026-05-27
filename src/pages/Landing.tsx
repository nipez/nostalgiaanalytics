import { Link } from 'react-router-dom'

export function Landing() {
  return (
    <div className="na-app">
      <div className="na-container">
        <nav className="na-nav">
          <Link to="/" className="na-logo">
            Nostalgia<span>Analytics</span>
          </Link>
          <div className="na-nav-links">
            <Link to="/install">Install</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/dashboard" className="na-btn">
              Open report
            </Link>
          </div>
        </nav>
      </div>

      <section className="na-hero">
        <div className="na-container">
          <h1>Analytics you can read in 30 seconds.</h1>
          <p>
            Sessions, sources, top pages, and goals — on one screen. Built for
            people who miss the old Google Analytics, not another GA4
            certification course.
          </p>
          <div className="na-hero-actions">
            <Link to="/dashboard" className="na-btn">
              View demo dashboard
            </Link>
            <Link to="/install" className="na-btn na-btn--ghost">
              Add to your site
            </Link>
          </div>
        </div>
      </section>

      <section className="na-features na-container">
        <div className="na-features-grid">
          <article className="na-feature">
            <h3>Overview</h3>
            <p>
              Pageviews, sessions, visitors, and time on site — the numbers you
              actually check every week.
            </p>
          </article>
          <article className="na-feature">
            <h3>Acquisition</h3>
            <p>
              Referrers and UTM sources in plain tables. See Instagram, Google,
              or direct traffic instantly.
            </p>
          </article>
          <article className="na-feature">
            <h3>Behavior</h3>
            <p>Top pages ranked by views. No Explorations maze.</p>
          </article>
          <article className="na-feature">
            <h3>Your data</h3>
            <p>
              First-party events in your Supabase Postgres. Privacy-friendly,
              exportable, no Google tag manager required.
            </p>
          </article>
        </div>
      </section>

      <section className="na-compare">
        <div className="na-container">
          <h2>What we deliberately don&apos;t build</h2>
          <table className="na-compare-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>GA4</th>
                <th>Nostalgia Analytics</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Answer “how much traffic?”</td>
                <td>Multiple reports + learning curve</td>
                <td>One overview card row</td>
              </tr>
              <tr>
                <td>Where visitors came from</td>
                <td>Acquisition hub + linking</td>
                <td>Sources + UTM table</td>
              </tr>
              <tr>
                <td>Custom goals</td>
                <td>Event config + conversions UI</td>
                <td><code>na('event', 'signup')</code></td>
              </tr>
              <tr>
                <td>Data ownership</td>
                <td>Google</td>
                <td>Your Supabase project</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <footer className="na-foot na-container">
        <p>
          Open source MVP ·{' '}
          <a href="https://github.com/nipez/nostalgiaanalytics">GitHub</a>
        </p>
      </footer>
    </div>
  )
}
