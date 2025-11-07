import { useState } from 'react';
import SpeechToText from '../modules/stt/SpeechToText';
import { AuthGateway } from '../modules/auth/AuthGateway';
import ExpireToken from '../modules/auth/ExpireToken';
import { useAuth } from '../modules/auth/AuthContext';
import useForceTabByAuth from '../hooks/useForceTabByAuth';

type Tab = 'auth' | 'stt';

export default function PluginShell() {
  const { status } = useAuth();
  const authenticated = status === 'authenticated';
  const [tab, setTab] = useState<Tab>(authenticated ? 'stt' : 'auth');
  useForceTabByAuth(authenticated, setTab);

  return (
    <div className="h-screen w-screen grid place-items-center bg-neutral-100">
      <div className="w-[420px] min-h-[400px] max-h-[90vh] bg-white border border-neutral-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
        <header className="flex items-center justify-between px-3 py-2 border-b border-gray-300">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Auth-STT Plugin Sim</span>
          </div>
          <nav className="flex items-center gap-1 text-xs">
            <button
              className={`px-2 py-1 rounded ${
                tab === 'auth' ? 'bg-neutral-200' : 'hover:bg-neutral-100'
              } ${authenticated ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => {
                if (authenticated) return; // prevent going to auth when logged in
                setTab('auth');
              }}
              disabled={authenticated}
            >
              Auth
            </button>
            <button
              className={`px-2 py-1 rounded ${
                tab === 'stt' ? 'bg-neutral-200' : 'hover:bg-neutral-100'
              } ${!authenticated ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => {
                if (!authenticated) return; // prevent going to STT until login
                setTab('stt');
              }}
              disabled={!authenticated}
            >
              STT
            </button>
          </nav>
        </header>

        <main className="flex-1 overflow-auto">
          {tab === 'auth' ? (
            <AuthGateway>{null}</AuthGateway>
          ) : (
            <AuthGateway>
              <SpeechToText />
            </AuthGateway>
          )}
        </main>

        {authenticated && (
          <footer className="px-3 py-2 border-t border-gray-300">
            <ExpireToken />
          </footer>
        )}
      </div>
    </div>
  );
}
