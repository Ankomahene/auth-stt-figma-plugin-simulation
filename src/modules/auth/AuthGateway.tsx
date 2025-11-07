import { useAuth } from './AuthContext'

export function AuthGateway({ children }: { children: React.ReactNode }) {
  const { status, minutesLeft, login, logout, refresh } = useAuth()

  if (status !== 'authenticated') {
    return (
      <div className="p-4 space-y-3">
        <h2 className="text-sm font-semibold">Authentication Required</h2>
        {status === 'expired' && (
          <div className="rounded-md border border-amber-300 bg-amber-50 text-amber-800 p-2 text-xs">
            Session expired. Please re-authenticate.
          </div>
        )}
        <button
          className="w-full rounded-md bg-indigo-600 text-white text-sm py-2 hover:bg-indigo-700"
          onClick={login}
        >
          Login
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-gray-300 px-3 py-2 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded bg-green-100 text-green-700 px-2 py-0.5">
            Logged in
          </span>

          {typeof minutesLeft === 'number' && (
            <span className="ml-auto text-neutral-500">Expires in {minutesLeft}m</span>
          )}
        </div>

        <div className="ml-2 flex gap-2">
          <button className="rounded bg-neutral-200 px-2 py-1" onClick={refresh}>
            Refresh
          </button>
          <button className="rounded bg-neutral-200 px-2 py-1" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  )
}