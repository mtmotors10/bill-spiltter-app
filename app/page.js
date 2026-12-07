'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAccount } from './shell';
import { setupMessage } from './supabase';
import { splitBill } from './split.mjs';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function share(count, cents) {
  return `${count} ${count === 1 ? 'person pays' : 'people pay'} ${usd.format(cents / 100)}`;
}

export default function BillSplitter() {
  const { ready, client, user } = useAccount();
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [amount, setAmount] = useState('84.00');
  const [people, setPeople] = useState('4');
  const result = splitBill(amount, people);

  async function saveSplit() {
    if (!result || !user || saving) return;
    setSaving(true);
    setFeedback(null);
    try {
      const { error } = await client.from('splits').insert({
        user_id: user.id,
        total_cents: result.base * result.count + result.extra,
        people: result.count,
      });
      setFeedback(error
        ? { userId: user.id, text: 'Could not save this split. Try again.' }
        : { userId: user.id, text: 'Split saved.' });
    } catch {
      setFeedback({ userId: user.id, text: 'Could not save this split. Try again.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Bill Splitter</h1>
      <p className="intro">Divide a bill evenly down to the cent.</p>
      <div className="fields">
        <label>
          Total bill (USD)
          <input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} disabled={saving} />
        </label>
        <label>
          Number of people
          <input inputMode="numeric" value={people} onChange={(event) => setPeople(event.target.value)} disabled={saving} />
        </label>
      </div>
      <section className="result" aria-live="polite" aria-atomic="true">
        {result ? (
          result.extra ? (
            <>
              <strong>{share(result.extra, result.base + 1)}</strong>
              <span>{share(result.count - result.extra, result.base)}</span>
            </>
          ) : (
            <>
              <strong>{usd.format(result.base / 100)}</strong>
              <span>per person</span>
            </>
          )
        ) : (
          <span>Enter a bill from $0 to $9,999,999.99 and a group of 1 to 1,000 people.</span>
        )}
      </section>
      {ready && (
        <div className="actions">
          {user ? (
            <button type="button" className="primary" disabled={!result || saving} onClick={saveSplit}>
              {saving ? 'Saving…' : 'Save split'}
            </button>
          ) : client ? (
            <Link href="/login">Sign in to save splits</Link>
          ) : (
            <span>{setupMessage}</span>
          )}
        </div>
      )}
      <div role="status">{user && feedback?.userId === user.id ? feedback.text : ''}</div>
    </>
  );
}
