'use client';

import Link from 'next/link';
import { createContext, useContext, useEffect, useState } from 'react';
import { getSupabase } from './supabase';

const AccountContext = createContext(null);

export function useAccount() {
  return useContext(AccountContext);
}

export default function Shell({ children }) {
  const [account, setAccount] = useState({ ready: false, client: null, user: null });
  const [dark, setDark] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const client = getSupabase();
    if (!client) {
      setAccount({ ready: true, client: null, user: null });
      return;
    }

    const { data } = client.auth.onAuthStateChange((_event, session) => {
      setAccount({ ready: true, client, user: session?.user ?? null });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function signOut() {
    setError('');
    const { error } = await account.client.auth.signOut({ scope: 'local' });
    if (error) setError('Could not sign out. Try again.');
  }

  return (
    <AccountContext.Provider value={account}>
      <div className="screen" data-theme={dark ? 'dark' : 'light'}>
        <main className="card">
          <div className="app-bar">
            <nav aria-label="Main navigation">
              <Link href="/">Calculator</Link>
              <Link href="/history">History</Link>
              {account.ready && (account.user
                ? <button type="button" onClick={signOut}>Sign out</button>
                : <Link href="/login">Sign in</Link>)}
            </nav>
            <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>
              Dark mode
            </button>
          </div>
          {error && <p role="alert">{error}</p>}
          {children}
        </main>
      </div>
    </AccountContext.Provider>
  );
}
