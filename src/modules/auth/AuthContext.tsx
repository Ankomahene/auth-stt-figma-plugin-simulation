import { createContext, useContext, useMemo, useState } from 'react';
import type { StoredToken } from './authStorage';
import {
  createToken,
  saveToken,
  readToken,
  isExpired,
  clearToken,
  minutesUntilExpiry,
} from './authStorage';
import { useTokenAutoRefresh, useAuthVisibilitySync } from './hooks';

type AuthStatus = 'unauthenticated' | 'authenticated' | 'expired';

type AuthContextValue = {
  status: AuthStatus;
  token: StoredToken | null;
  minutesLeft: number | null;
  login: () => void;
  logout: () => void;
  refresh: () => void;
  expireNow: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<{
    token: StoredToken | null;
    status: AuthStatus;
  }>(() => {
    const existing = readToken();
    const expired = isExpired(existing);
    return {
      token: existing,
      status:
        existing && !expired
          ? 'authenticated'
          : existing && expired
          ? 'expired'
          : 'unauthenticated',
    };
  });

  const minutesLeft = useMemo(() => minutesUntilExpiry(authState.token), [
    authState.token,
  ]);

  useTokenAutoRefresh(authState.status, authState.token, refresh);
  useAuthVisibilitySync((token, status) => setAuthState({ token, status }));

  function login() {
    const token = createToken();
    saveToken(token);
    setAuthState({ token, status: 'authenticated' });
  }

  function logout() {
    clearToken();
    setAuthState({ token: null, status: 'unauthenticated' });
  }

  function refresh() {
    if (!authState.token) return;
    const refreshed: StoredToken = {
      value: authState.token.value,
      expiresAt: Date.now() + 12 * 60_000,
    };
    saveToken(refreshed);
    setAuthState({ token: refreshed, status: 'authenticated' });
  }

  function expireNow() {
    const t = readToken();
    if (!t) return;
    const expired = { ...t, expiresAt: Date.now() };
    saveToken(expired);
    setAuthState({ token: expired, status: 'expired' });
  }

  const value: AuthContextValue = {
    status: authState.status,
    token: authState.token,
    minutesLeft: typeof minutesLeft === 'number' ? minutesLeft : null,
    login,
    logout,
    refresh,
    expireNow,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
