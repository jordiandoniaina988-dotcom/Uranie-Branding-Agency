import { useEffect, useState } from 'react'
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null); const [error, setError] = useState<string | null>(null); const [loading, setLoading] = useState(true)
  useEffect(() => { let on = true; setLoading(true)
    fn().then(d => on && (setData(d), setError(null))).catch(e => on && setError(e.message)).finally(() => on && setLoading(false))
    return () => { on = false } }, deps) // eslint-disable-line
  return { data, error, loading } }
