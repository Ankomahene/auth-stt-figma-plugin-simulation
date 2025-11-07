export type StoredToken = {
  value: string
  expiresAt: number
}

const STORAGE_KEY = 'kreeo_token'

function now() {
  return Date.now()
}

export function createToken(ttlMinutes = 12): StoredToken {
  // Simulate issuing a token with expiry
  const ttlMs = ttlMinutes * 60 * 1000
  return { value: 'abc123', expiresAt: now() + ttlMs }
}

export function saveToken(token: StoredToken) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(token))
}

export function readToken(): StoredToken | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as StoredToken
    if (typeof parsed?.value !== 'string' || typeof parsed?.expiresAt !== 'number') {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function isExpired(token: StoredToken | null) {
  if (!token) return true
  return token.expiresAt <= now()
}

export function clearToken() {
  localStorage.removeItem(STORAGE_KEY)
}

export function minutesUntilExpiry(token: StoredToken | null): number | null {
  if (!token) return null
  const diffMs = token.expiresAt - now()
  return diffMs <= 0 ? 0 : Math.round(diffMs / 60000)
}