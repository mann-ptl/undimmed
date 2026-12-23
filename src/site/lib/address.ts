import { useEffect, useLayoutEffect, useRef } from 'react'

/**
 * Keeps settings in the address, so that reloading, sharing and the Back button bring them back.
 * Pages are built without them, so they are applied right after the page starts.
 */
export function useAddress(settings: Record<string, string>, restore: (saved: URLSearchParams) => void) {
  const started = useRef(false)
  useLayoutEffect(() => restore(new URLSearchParams(location.search)), [])
  const query = new URLSearchParams(settings).toString()
  useEffect(() => {
    if (!started.current) return void (started.current = true)
    // Waits for a slider to settle: Safari refuses more than 100 changes in 10 seconds.
    const timer = setTimeout(() => history.replaceState(history.state, '', location.pathname + (query && `?${query}`) + location.hash), 200)
    return () => clearTimeout(timer)
  }, [query])
}
