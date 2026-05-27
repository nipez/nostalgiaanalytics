import { Link } from 'react-router-dom'

const SNIPPET = `<script async
  src="https://YOUR_APP_HOST/na.js"
  data-site="YOUR_SITE_KEY"
  data-supabase-url="https://YOUR_PROJECT.supabase.co"
  data-supabase-anon="YOUR_ANON_KEY"
></script>`

const EVENT_SNIPPET = `<!-- Optional: track a goal -->
<script>
  na('event', 'signup', { plan: 'free' });
</script>`

export function Install() {
  return (
    <div className="na-app">
      <div className="na-container" style={{ paddingTop: 24, paddingBottom: 48 }}>
        <nav className="na-nav" style={{ border: 'none', paddingBottom: 24 }}>
          <Link to="/" className="na-logo">
            Nostalgia<span>Analytics</span>
          </Link>
          <Link to="/dashboard">Dashboard</Link>
        </nav>

        <h1 style={{ fontSize: '1.75rem', marginBottom: 8 }}>Install tracker</h1>
        <p style={{ color: '#5f6368', maxWidth: 560, lineHeight: 1.55 }}>
          Three steps: run Supabase schema, create a site row, paste the snippet
          before <code>&lt;/head&gt;</code> on every page.
        </p>

        <h2 style={{ fontSize: '1.1rem', marginTop: 32 }}>1. Supabase</h2>
        <p style={{ color: '#5f6368' }}>
          Run <code>supabase/schema.sql</code> in the SQL Editor. Change the demo
          site keys before production.
        </p>

        <h2 style={{ fontSize: '1.1rem', marginTop: 24 }}>2. Create a site</h2>
        <pre className="na-code">{`insert into public.na_sites (name, domain, site_key, report_secret)
values (
  'My Site',
  'example.com',
  'sk_live_abc123',
  'rs_secret_xyz789'
);`}</pre>

        <h2 style={{ fontSize: '1.1rem', marginTop: 24 }}>3. Snippet</h2>
        <pre className="na-code">{SNIPPET}</pre>

        <h2 style={{ fontSize: '1.1rem', marginTop: 24 }}>Goals (optional)</h2>
        <pre className="na-code">{EVENT_SNIPPET}</pre>

        <h2 style={{ fontSize: '1.1rem', marginTop: 24 }}>SPA (React, etc.)</h2>
        <p style={{ color: '#5f6368' }}>
          See <a href="https://github.com/nipez/nostalgiaanalytics/blob/main/docs/SPA.md">docs/SPA.md</a>{' '}
          for React Router hook <code>useNostalgiaAnalytics</code> and other frameworks.
        </p>
        <pre className="na-code">{`// After client-side route change:
na('spa', window.location.pathname + window.location.search);`}</pre>

        <p style={{ marginTop: 32 }}>
          <Link to="/dashboard" className="na-btn">
            Open dashboard
          </Link>
        </p>
      </div>
    </div>
  )
}
