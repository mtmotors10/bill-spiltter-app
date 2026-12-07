'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import { getSupabase } from './supabase';

const AccountContext = createContext(null);

export function useAccount() {
  return useContext(AccountContext);
}

export default function Shell({ children }) {
  const pathname = usePathname();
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
        <header className="app-bar">
          <Link className="wordmark" href="/">
            <span className="brand-mark" aria-hidden="true">÷</span>
            Bill Splitter
          </Link>
          <nav aria-label="Main navigation">
            <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>Calculator</Link>
            <Link href="/history" aria-current={pathname === '/history' ? 'page' : undefined}>History</Link>
          </nav>
          <div className="header-actions">
            <button type="button" className="theme-button" aria-label="Dark mode" aria-pressed={dark}
              onClick={() => setDark(!dark)}>
              <span aria-hidden="true">{dark ? '☼' : '☾'}</span>
            </button>
            {account.ready && (account.user
              ? <button type="button" className="header-signin" onClick={signOut}>Sign out</button>
              : <Link className="header-signin" href="/login">Sign in</Link>)}
          </div>
        </header>
        <main className={pathname === '/' ? 'page' : 'page secondary-page'}>
          {error && <p role="alert">{error}</p>}
          {children}
        </main>
      </div>
    </AccountContext.Provider>
  );
}
