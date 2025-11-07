import { useEffect } from 'react'

export default function useForceTabByAuth(
  authed: boolean,
  setTab: (tab: 'auth' | 'stt') => void,
) {
  useEffect(() => {
    setTab(authed ? 'stt' : 'auth')
  }, [authed, setTab])
}