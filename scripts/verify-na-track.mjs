#!/usr/bin/env node
/**
 * Smoke-test na_track RPC (same headers as public/na.js).
 * Usage: VITE_SUPABASE_URL=... VITE_SUPABASE_ANON_KEY=... VITE_DEMO_SITE_KEY=... node scripts/verify-na-track.mjs
 */

const url = process.env.VITE_SUPABASE_URL
const anon = process.env.VITE_SUPABASE_ANON_KEY
const siteKey = process.env.VITE_DEMO_SITE_KEY ?? 'demo_site_key_change_me'

if (!url || !anon) {
  console.error('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY')
  process.exit(1)
}

const rpc = `${url.replace(/\/$/, '')}/rest/v1/rpc/na_track`
const body = {
  p_site_key: siteKey,
  p_kind: 'pageview',
  p_payload: {
    path: '/verify-script',
    session_id: 'verify-' + Date.now(),
    referrer: null,
    utm: {},
    device_class: 'desktop',
  },
}

const res = await fetch(rpc, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    apikey: anon,
    Authorization: `Bearer ${anon}`,
    'x-client-info': 'nostalgia-analytics/1.0',
  },
  body: JSON.stringify(body),
})

const text = await res.text()
console.log('Status:', res.status)
console.log('Body:', text)

if (!res.ok) process.exit(1)
const json = JSON.parse(text)
if (!json.ok) {
  console.error('RPC returned ok:false', json.error)
  process.exit(1)
}
console.log('na_track OK')
