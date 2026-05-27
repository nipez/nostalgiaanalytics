# Deploy (GitHub Pages + Supabase)

End-to-end setup for the hosted demo at `https://nipez.github.io/nostalgiaanalytics/`.

## 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** → paste and run the full [`supabase/schema.sql`](../supabase/schema.sql).
3. Confirm the demo row exists (or create your own):

```sql
select site_key, report_secret from public.na_sites limit 5;
```

4. Copy **Project URL** and **anon public** key from **Settings → API**.

For production, change the seeded demo keys:

```sql
update public.na_sites
set site_key = 'your_site_key', report_secret = 'your_report_secret'
where site_key = 'demo_site_key_change_me';
```

## 2. GitHub repository secrets

In the repo: **Settings → Secrets and variables → Actions → New repository secret**.

| Secret | Example | Used for |
|--------|---------|----------|
| `VITE_SUPABASE_URL` | `https://abcdefgh.supabase.co` | Build + tracker |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbG...` (anon key) | Build + tracker |
| `VITE_DEMO_SITE_KEY` | `demo_site_key_change_me` or your `site_key` | Self-tracking + dashboard default |
| `VITE_DEMO_REPORT_SECRET` | matching `report_secret` | Dashboard unlock without `?key=` |

Optional (defaults to `/nostalgiaanalytics/` in CI):

| Secret | Value |
|--------|-------|
| `VITE_BASE_PATH` | `/nostalgiaanalytics/` |

Set secrets with GitHub CLI (requires admin on the repo):

```bash
gh secret set VITE_SUPABASE_URL --body "https://YOUR_PROJECT.supabase.co"
gh secret set VITE_SUPABASE_ANON_KEY --body "YOUR_ANON_KEY"
gh secret set VITE_DEMO_SITE_KEY --body "demo_site_key_change_me"
gh secret set VITE_DEMO_REPORT_SECRET --body "demo_report_secret_change_me"
```

## 3. Enable GitHub Pages

1. **Settings → Pages**
2. **Build and deployment** → Source: **GitHub Actions**
3. Push to `main` (or run **Deploy GitHub Pages** workflow manually)

The workflow [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) builds with the secrets above and deploys `dist/`.

## 4. Verify the demo

- **Site:** https://nipez.github.io/nostalgiaanalytics/
- **Dashboard:** https://nipez.github.io/nostalgiaanalytics/dashboard  
  (unlock with site key + report secret, or rely on baked-in demo secrets from CI)

Browse the landing page, then refresh the dashboard — pageviews for `/` should appear within seconds.

## CORS and `na_track`

Hosted Supabase PostgREST allows browser `POST` to `/rest/v1/rpc/na_track` from any origin (wildcard CORS). The tracker sends headers PostgREST expects:

- `apikey`
- `Authorization: Bearer <anon>`
- `Content-Type: application/json`
- `x-client-info: nostalgia-analytics/1.0`

Test from your machine (replace URL, anon key, and site key):

```bash
curl -s -X POST "$VITE_SUPABASE_URL/rest/v1/rpc/na_track" \
  -H "apikey: $VITE_SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $VITE_SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -H "x-client-info: nostalgia-analytics/1.0" \
  -d '{"p_site_key":"demo_site_key_change_me","p_kind":"pageview","p_payload":{"path":"/test","session_id":"test-curl"}}'
```

Expected: `{"ok": true}`.

Browser preflight (`OPTIONS`) is handled by Supabase; no Edge Function is required for tracking.

## Local development

```bash
cp .env.example .env.local
# fill VITE_* values
npm install
npm run dev
```

Local dev uses base `/` (not the GitHub Pages subpath). Production builds use `/nostalgiaanalytics/` unless `VITE_BASE_PATH` overrides it.
