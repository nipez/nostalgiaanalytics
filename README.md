# Nostalgia Analytics

**Analytics and reporting like you used to love.**

Simple, first-party web analytics for people who miss Universal Analytics — not another GA4 maze. One dashboard: sessions, users, sources, top pages, goals.

- **Tracker:** lightweight `na.js` snippet (~3KB)
- **Storage:** your Supabase Postgres (you own the data)
- **Reports:** UA-shaped overview in `/dashboard`

## Quick start

1. **Supabase** — create a project, run `supabase/schema.sql` in SQL Editor
2. **Env** — copy `.env.example` → `.env.local`, set `VITE_SUPABASE_*` and demo keys
3. **Dev** — `npm install && npm run dev`
4. **Dashboard** — http://localhost:5173/dashboard?site=demo_site_key_change_me&key=demo_report_secret_change_me
5. **Track** — add `public/na.js` to a site with `data-site`, `data-supabase-url`, `data-supabase-anon`

## Repo layout

```
supabase/schema.sql   # na_sites, na_page_views, na_events, RPCs
public/na.js          # Browser tracker
src/pages/Dashboard   # UA-style report UI
src/pages/Landing     # Marketing
docs/PRODUCT.md       # Vision & roadmap
AGENTS.md             # Cursor cloud agent instructions
```

## Deploy

Build static app (`npm run build`), host on GitHub Pages / Vercel / Cloudflare. Serve `na.js` from same origin or CDN.

Set env:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_DEMO_SITE_KEY` / `VITE_DEMO_REPORT_SECRET` (optional defaults)

## Philosophy

| Build | Skip |
|-------|------|
| Sessions, pageviews, users | 500 metrics |
| Referrers + UTMs | Attribution modeling |
| Top pages | Explorations |
| Custom events (`na('event', ...)`) | Tag Manager |
| One-screen dashboard | Report builder |

## Origin

Extracted from production learnings on [Calm Corner Games](https://www.calmcornergames.com/) internal Supabase analytics — dogfooded on real preview launch traffic.

## License

MIT (add LICENSE file when ready)
