import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api'

export function useApi<T>(path: string) {
  const [request, setRequest] = useState(0)
  const [result, setResult] = useState<{ path: string; request: number; data?: T; error?: string }>()
  useEffect(() => {
    let active = true
    api<T>(path).then(
      data => { if (active) setResult({ path, request, data }) },
      (error: Error) => { if (active) setResult({ path, request, error: error.message }) },
    )
    return () => { active = false }
  }, [path, request])
  const reload = useCallback(() => setRequest(value => value + 1), [])
  const current = result?.path === path && result.request === request ? result : undefined
  return { data: current?.data, error: current?.error, reload }
}
