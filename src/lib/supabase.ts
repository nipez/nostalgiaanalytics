import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

export function isSupabaseConfigured(): boolean {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  )
}

export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    )
  }
  return client
}

export type DashboardReport = {
  generated_at: string
  days: number
  site_name: string
  overview: {
    pageviews: number
    sessions: number
    visitors: number
    avg_session_seconds: number
    total_minutes: number
  }
  top_pages: { path: string; views: number }[]
  sources: { source: string; sessions: number }[]
  utm_sources: { utm_source: string; sessions: number }[]
  devices: { device: string; sessions: number }[]
  daily: { day: string; pageviews: number; sessions: number }[]
  events: { event_name: string; count: number }[]
}

export async function fetchDashboard(
  siteKey: string,
  secret: string,
  days: number
): Promise<{ ok: true; data: DashboardReport } | { ok: false; message: string }> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase env vars missing.' }
  }

  const { data, error } = await getSupabase().rpc('na_dashboard_report', {
    p_site_key: siteKey,
    p_secret: secret,
    p_days: days,
  })

  if (error) {
    return {
      ok: false,
      message: error.message.toLowerCase().includes('forbidden')
        ? 'Invalid site key or report secret.'
        : error.message,
    }
  }

  return { ok: true, data: data as DashboardReport }
}
