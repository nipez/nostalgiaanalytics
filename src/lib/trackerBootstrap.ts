/** Injects public/na.js once when demo site + Supabase env are configured. */
export function bootstrapNostalgiaTracker(): void {
  if (typeof document === 'undefined') return
  if (document.querySelector('script[data-na-bootstrap]')) return

  const siteKey = import.meta.env.VITE_DEMO_SITE_KEY
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!siteKey || !supabaseUrl || !supabaseAnon) return

  const script = document.createElement('script')
  script.async = true
  script.src = `${import.meta.env.BASE_URL}na.js`
  script.setAttribute('data-na-bootstrap', '1')
  script.setAttribute('data-site', siteKey)
  script.setAttribute('data-supabase-url', supabaseUrl)
  script.setAttribute('data-supabase-anon', supabaseAnon)
  document.head.appendChild(script)
}
