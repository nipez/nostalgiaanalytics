# Cursor Cloud Agent — Nostalgia Analytics

You are building **Nostalgia Analytics**: simple web analytics (UA nostalgia, anti-GA4 complexity). Repo: https://github.com/nipez/nostalgiaanalytics

## Product thesis

GA4 is too complex for indie sites and veterans alike. We sell **clarity**: one dashboard answers traffic, sources, top pages, and goals. Data lives in **customer Supabase** (or our hosted Supabase later).

## Current MVP (v0.1)

Already scaffolded:

- `supabase/schema.sql` — `na_sites`, `na_page_views`, `na_events`, `na_track`, `na_dashboard_report`
- `public/na.js` — pageview + event tracker
- React app: Landing `/`, Dashboard `/dashboard`, Install `/install`
- Classic GA-blue dashboard UI (IBM Plex, white cards)

## Branch naming

Use prefix `cursor/` and suffix `-2af1` for cloud agent branches, e.g. `cursor/multi-tenant-signup-2af1`.

## Priority roadmap (pick up in order)

### P0 — Make it usable end-to-end
- [x] GitHub Pages deploy workflow + env secrets (see docs/DEPLOY.md)
- [x] Hosted demo with live tracker on landing page (track ourselves)
- [x] Fix tracker: verify `na_track` RPC from browser CORS
- [x] SPA integration doc + optional React hook `useNostalgiaAnalytics`

### P1 — Product polish
- [ ] Site signup flow (create `na_sites` row via authenticated admin — not manual SQL)
- [ ] Email weekly PDF/summary (optional)
- [ ] Export CSV from dashboard
- [ ] Compare date ranges (this week vs last week)

### P2 — Differentiation
- [ ] "Real-time" last 30 min tile
- [ ] Goal funnel builder (max 5 steps)
- [ ] Embeddable read-only share links (`/r/:token`)
- [ ] WordPress / Webflow one-click plugins

### Do NOT build (scope guard)
- BigQuery export, ML insights, ad platform integrations, session replay, heatmaps

## Supabase notes

- Anon key can **insert** via `na_track` and **read** via `na_dashboard_report` with secret — no public SELECT on tables
- Change demo keys in schema seed before production
- Cast to `::numeric` before `round(x, 1)` in Postgres

## Reference implementation

Calm Corner (`nipez/calm-corner`) has similar patterns:
- `src/lib/analytics.ts` — client track
- `src/pages/internal/AnalyticsDashboard.tsx` — UI reference
- `supabase/dashboard-report.sql` — RPC patterns

## Commands

```bash
npm install
npm run dev
npm run build
```

## Success criteria for v0.2

A stranger can: sign up → paste snippet → see pageviews in dashboard within 5 minutes, without reading GA4 docs.
