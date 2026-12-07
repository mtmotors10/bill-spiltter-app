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

  function changePeople(delta) {
    const current = /^\d{1,4}$/.test(people) ? Number(people) : 1;
    setPeople(String(Math.min(1000, Math.max(1, current + delta))));
  }

  return (
    <>
      <div className="hero">
        <h1>Split the bill.</h1>
        <p>See exactly what everyone owes, down to the cent.</p>
      </div>
      <div className="calculator">
        <section className="bill-panel" aria-labelledby="bill-details">
          <h2 id="bill-details">Bill details</h2>
          <div className="fields">
            <div className="field">
              <label htmlFor="bill-amount">Total bill <span>USD</span></label>
              <div className="input-frame amount-frame">
                <span aria-hidden="true">$</span>
                <input id="bill-amount" inputMode="decimal" value={amount}
                  onChange={(event) => setAmount(event.target.value)} disabled={saving} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="people">Number of people</label>
              <div className="input-frame stepper">
                <button type="button" aria-label="Remove one person" onClick={() => changePeople(-1)}
                  disabled={saving || Number(people) === 1}>−</button>
                <input id="people" inputMode="numeric" value={people}
                  onChange={(event) => setPeople(event.target.value)} disabled={saving} />
                <button type="button" aria-label="Add one person" onClick={() => changePeople(1)}
                  disabled={saving || Number(people) === 1000}>+</button>
              </div>
            </div>
          </div>
        </section>
        <section className="result" aria-labelledby="result-heading">
          <div className="result-content">
            <h2 id="result-heading">{result?.extra ? 'The split' : 'Per person'}</h2>
            <div aria-live="polite" aria-atomic="true">
              {result ? (
                result.extra ? (
                  <div className="uneven-result">
                    <strong>{share(result.extra, result.base + 1)}</strong>
                    <span>{share(result.count - result.extra, result.base)}</span>
                  </div>
                ) : (
                  <strong className="result-amount">{usd.format(result.base / 100)}</strong>
                )
              ) : (
                <p>Enter a bill from $0 to $9,999,999.99 and a group of 1 to 1,000 people.</p>
              )}
            </div>
          </div>
          {ready && (
            <div className="result-actions">
              {user ? (
                <button type="button" disabled={!result || saving} onClick={saveSplit}>
                  {saving ? 'Saving…' : 'Save split'}
                </button>
              ) : client ? (
                <Link href="/login">Sign in to save <span aria-hidden="true">↗</span></Link>
              ) : (
                <span>{setupMessage}</span>
              )}
              <div role="status">{user && feedback?.userId === user.id ? feedback.text : ''}</div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
