import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

declare global {
  interface Window {
    na?: (cmd: string, arg1?: string | Record<string, unknown>, arg2?: Record<string, unknown>) => void
  }
}

/**
 * Tracks client-side route changes for SPAs already loading na.js.
 * Initial pageview is sent by na.js on load; this hook reports subsequent navigations.
 */
export function useNostalgiaAnalytics(): void {
  const location = useLocation()

  useEffect(() => {
    if (typeof window.na !== 'function') return
    const path = location.pathname + location.search + location.hash
    window.na('spa', path)
  }, [location.pathname, location.search, location.hash])
}
