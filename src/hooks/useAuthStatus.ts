import { useEffect, useState } from 'react'
import { readToken, isExpired } from '../modules/auth/authStorage'

export default function useAuthStatus() {
  const [authed, setAuthed] = useState<boolean>(() => {
    const t = readToken()
    return !!t && !isExpired(t)
  })

  useEffect(() => {
    function onStatus(e: any) {
      const status = e?.detail?.status as 'unauthenticated' | 'authenticated' | 'expired' | undefined
      if (!status) return
      setAuthed(status === 'authenticated')
    }
    window.addEventListener('auth:status', onStatus)
    return () => window.removeEventListener('auth:status', onStatus)
  }, [])

  return authed
}