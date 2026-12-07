'use client';

import { useState } from 'react';
import { splitBill } from './split.mjs';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function share(count, cents) {
  return `${count} ${count === 1 ? 'person pays' : 'people pay'} ${usd.format(cents / 100)}`;
}

export default function BillSplitter() {
  const [amount, setAmount] = useState('84.00');
  const [people, setPeople] = useState('4');
  const result = splitBill(amount, people);

  return (
    <main className="card">
      <h1>Bill Splitter</h1>
      <p className="intro">Divide a bill evenly down to the cent.</p>
      <div className="fields">
        <label>
          Total bill (USD)
          <input inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>
        <label>
          Number of people
          <input inputMode="numeric" value={people} onChange={(event) => setPeople(event.target.value)} />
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
    </main>
  );
}
