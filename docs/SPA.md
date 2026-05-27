# SPA integration (React, Vue, etc.)

Nostalgia Analytics records the first pageview when `na.js` loads. In single-page apps, route changes do not reload the script — you must tell the tracker about each navigation.

## 1. Load the tracker once

Add the snippet in `index.html` (or your root layout) with your Supabase URL, anon key, and site key:

```html
<script
  async
  src="https://YOUR_HOST/na.js"
  data-site="YOUR_SITE_KEY"
  data-supabase-url="https://YOUR_PROJECT.supabase.co"
  data-supabase-anon="YOUR_ANON_KEY"
></script>
```

## 2. Report route changes

After each client-side navigation:

```js
na('spa', window.location.pathname + window.location.search)
```

The `spa` command flushes time-on-page for the previous route, then records a new pageview.

## React Router (this repo)

Use the built-in hook:

```tsx
import { useNostalgiaAnalytics } from '../hooks/useNostalgiaAnalytics'

function App() {
  useNostalgiaAnalytics()
  // ...
}
```

The demo site bootstraps `na.js` from `src/lib/trackerBootstrap.ts` when `VITE_DEMO_SITE_KEY` and Supabase env vars are set at build time.

## Custom events (goals)

```js
na('event', 'signup', { plan: 'free' })
```

## Verify tracking

1. Open your site with DevTools → Network.
2. Filter for `na_track`.
3. Confirm `POST` to `.../rest/v1/rpc/na_track` returns `200` with `{"ok":true}`.

If the request is blocked, see [DEPLOY.md](./DEPLOY.md#cors-and-na_track).

## Other frameworks

| Framework | When to call `na('spa', path)` |
|-----------|--------------------------------|
| Vue Router | `router.afterEach` |
| Next.js App Router | `usePathname()` + `useEffect` |
| SvelteKit | `afterNavigate` |

Path should match what you want in reports (usually `pathname + search`).
