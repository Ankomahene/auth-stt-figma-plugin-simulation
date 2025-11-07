import { useEffect, useRef } from 'react'
import type { StoredToken } from './authStorage'
import { readToken, isExpired } from './authStorage'

export function useTokenAutoRefresh(
  status: 'unauthenticated' | 'authenticated' | 'expired',
  token: StoredToken | null,
  onRefresh: () => void,
) {
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (status === 'authenticated' && token) {
      const msUntilAuto = Math.max(token.expiresAt - Date.now() - 60_000, 0)
      timerRef.current = window.setTimeout(() => onRefresh(), msUntilAuto)
    }

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [status, token, onRefresh])
}

export function useAuthVisibilitySync(
  onUpdate: (
    token: StoredToken | null,
    status: 'unauthenticated' | 'authenticated' | 'expired',
  ) => void,
) {
  useEffect(() => {
    function onVisibility() {
      const t = readToken()
      if (!t) {
        onUpdate(null, 'unauthenticated')
        return
      }
      const nextStatus = isExpired(t) ? 'expired' : 'authenticated'
      onUpdate(t, nextStatus)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [onUpdate])
}