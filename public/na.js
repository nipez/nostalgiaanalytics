/**
 * Nostalgia Analytics — lightweight tracker (UA-style pageviews + events)
 *
 * Usage:
 *   <script async src="https://YOUR_CDN/na.js" data-site="YOUR_SITE_KEY"></script>
 *   <script>na('event', 'signup', { plan: 'free' });</script>
 */
;(function () {
  'use strict'

  var script =
    document.currentScript ||
    document.querySelector('script[data-site][src*="na.js"]')
  if (!script) return

  var siteKey = script.getAttribute('data-site')
  var endpoint = script.getAttribute('data-endpoint')
  if (!siteKey) {
    console.warn('[na] missing data-site')
    return
  }

  if (!endpoint) {
    var src = script.getAttribute('src') || ''
    try {
      endpoint = new URL(src, location.href).origin
    } catch (e) {
      endpoint = location.origin
    }
  }

  var SUPABASE_URL = script.getAttribute('data-supabase-url') || ''
  var SUPABASE_ANON = script.getAttribute('data-supabase-anon') || ''

  var SESSION_KEY = 'na_sid_v1'
  var VISITOR_KEY = 'na_vid_v1'

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID()
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
    })
  }

  function getSessionId() {
    try {
      var s = sessionStorage.getItem(SESSION_KEY)
      if (!s) {
        s = uuid()
        sessionStorage.setItem(SESSION_KEY, s)
      }
      return s
    } catch (e) {
      return uuid()
    }
  }

  function getVisitorId() {
    try {
      var v = localStorage.getItem(VISITOR_KEY)
      if (!v) {
        v = uuid()
        localStorage.setItem(VISITOR_KEY, v)
      }
      return v
    } catch (e) {
      return getSessionId()
    }
  }

  function deviceClass() {
    var ua = navigator.userAgent
    if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) return 'tablet'
    if (/Mobile|iPhone|Android/i.test(ua)) return 'mobile'
    return 'desktop'
  }

  function readUtm() {
    var out = {}
    try {
      var params = new URLSearchParams(location.search)
      ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) {
        var v = params.get(k)
        if (v) out[k] = v.slice(0, 120)
      })
    } catch (e) {}
    return out
  }

  function send(kind, payload) {
    if (!SUPABASE_URL || !SUPABASE_ANON) {
      if (typeof console !== 'undefined') {
        console.warn('[na] configure data-supabase-url and data-supabase-anon on script tag')
      }
      return
    }

    var body = {
      p_site_key: siteKey,
      p_kind: kind,
      p_payload: payload,
    }

    var rpcUrl = SUPABASE_URL.replace(/\/$/, '') + '/rest/v1/rpc/na_track'

    fetch(rpcUrl, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON,
        Authorization: 'Bearer ' + SUPABASE_ANON,
        'x-client-info': 'nostalgia-analytics/1.0',
      },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(function () {})
  }

  var pageStart = Date.now()
  var currentPath = location.pathname + location.search

  function trackPageview(extra) {
    send('pageview', Object.assign(
      {
        path: currentPath,
        referrer: document.referrer || null,
        utm: readUtm(),
        device_class: deviceClass(),
        session_id: getSessionId(),
        visitor_id: getVisitorId(),
      },
      extra || {}
    ))
  }

  function trackEvent(name, props) {
    send('event', {
      event_name: name,
      path: currentPath,
      session_id: getSessionId(),
      properties: props || {},
    })
  }

  function flushDuration() {
    var ms = Date.now() - pageStart
    if (ms < 500) return
    send('pageview', {
      path: currentPath,
      session_id: getSessionId(),
      visitor_id: getVisitorId(),
      duration_ms: ms,
    })
  }

  trackPageview()

  window.addEventListener('pagehide', flushDuration)
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flushDuration()
  })

  /** SPA helper: call on route change */
  function spaNavigate(path) {
    flushDuration()
    pageStart = Date.now()
    currentPath = path
    trackPageview()
  }

  window.na = function (cmd, arg1, arg2) {
    if (cmd === 'pageview') trackPageview(arg1)
    else if (cmd === 'event') trackEvent(arg1, arg2)
    else if (cmd === 'spa') spaNavigate(arg1)
  }
})()
