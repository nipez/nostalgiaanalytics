# Product vision

## Problem

Google Analytics 4 replaced a familiar tool with an event-centric platform that requires re-learning, custom exploration, and constant hunting for answers that UA gave on page one.

## Solution

**Nostalgia Analytics** — opinionated, minimal analytics:

1. **Track** — one script tag
2. **Store** — Postgres (Supabase) you control
3. **Report** — one dashboard, UA vocabulary

## Target users

- Indie founders / creators
- Small marketing teams (1–3 people)
- Privacy-conscious sites avoiding Google
- GA4 refugees who want "sessions and sources" back

## Business model (future)

- Free tier: 1 site, 30-day retention
- Pro: multiple sites, 12-month retention, weekly email, team seats
- Self-host: open core + paid hosted

## Metrics we track (v1)

| UA concept | Our field |
|------------|-----------|
| Pageviews | `na_page_views` count |
| Sessions | distinct `session_id` |
| Users | distinct `visitor_id` |
| Avg session duration | sum duration per session |
| Source/Medium | referrer + UTM json |
| Top Content | path aggregation |
| Goals | `na_events` |

## Non-goals

- Enterprise analytics
- Ad optimization
- Replacing product analytics (Mixpanel/Amplitude) for funnels with 50 steps

## Dogfooding

Use Nostalgia on:
- nostalgiaanalytics.com (when live)
- calmcornergames.com (optional migration from custom Calm analytics)
