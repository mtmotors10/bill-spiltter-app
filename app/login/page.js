'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount } from '../shell';
import { setupMessage } from '../supabase';

export default function LoginPage() {
  const router = useRouter();
  const { ready, client, user } = useAccount();
  const [registering, setRegistering] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage('');

    const fields = new FormData(event.currentTarget);
    const credentials = { email: fields.get('email').trim(), password: fields.get('password') };

    try {
      const { data, error } = registering
        ? await client.auth.signUp(credentials)
        : await client.auth.signInWithPassword(credentials);
      if (error) setMessage(error.message);
      else if (data.session) router.replace('/');
      else setMessage('This project still requires email confirmation. Check the Supabase email sign-in settings.');
    } catch {
      setMessage('Could not connect to Supabase. Try again.');
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <h1>{registering ? 'Create account' : 'Sign in'}</h1>
      {!ready ? <p role="status">Checking your session…</p> : !client ? <p>{setupMessage}</p> : user ? (
        <p>Signed in as {user.email}.</p>
      ) : (
        <>
          <form className="fields auth-form" onSubmit={submit}>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Password
              <input name="password" type="password" autoComplete={registering ? 'new-password' : 'current-password'}
                minLength={registering ? 6 : undefined} required />
            </label>
            <button type="submit" className="primary" disabled={pending}>
              {pending ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
            </button>
            {message && <div role="alert">{message}</div>}
          </form>
          <div className="actions">
            <button type="button" disabled={pending} onClick={() => {
              setRegistering(!registering);
              setMessage('');
            }}>
              {registering ? 'Use an existing account' : 'Create an account'}
            </button>
          </div>
        </>
      )}
    </>
  );
}
