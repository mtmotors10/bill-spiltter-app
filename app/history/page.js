'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAccount } from '../shell';
import { setupMessage } from '../supabase';

const pageSize = 20;
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });

function SplitHistory({ client, userId }) {
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    const start = page * pageSize;

    async function load() {
      try {
        const { data, error } = await client.from('splits')
          .select('id, total_cents, people, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .order('id', { ascending: false })
          .range(start, start + pageSize);
        if (active) setResult({ page, rows: data ?? [], failed: Boolean(error) });
      } catch {
        if (active) setResult({ page, rows: [], failed: true });
      }
    }

    load();
    return () => { active = false; };
  }, [client, page, userId]);

  if (result?.page !== page) return <p role="status">Loading saved splits…</p>;
  if (result.failed) return <p role="alert">Could not load your history. Refresh to try again.</p>;
  if (!result.rows.length && page === 0) return <p>No saved splits yet. <Link href="/">Split a bill</Link>.</p>;

  return (
    <>
      <ul className="history">
        {result.rows.slice(0, pageSize).map((split) => (
          <li key={split.id}>
            <strong>{usd.format(split.total_cents / 100)}</strong>
            <span>{split.people} {split.people === 1 ? 'person' : 'people'}</span>
            <time dateTime={split.created_at}>{date.format(new Date(split.created_at))}</time>
          </li>
        ))}
      </ul>
      <div className="actions">
        {page > 0 && <button type="button" onClick={() => setPage(page - 1)}>Newer</button>}
        {result.rows.length > pageSize && <button type="button" onClick={() => setPage(page + 1)}>Older</button>}
      </div>
    </>
  );
}

export default function HistoryPage() {
  const { ready, client, user } = useAccount();

  return (
    <>
      <h1>Split history</h1>
      {!ready ? <p role="status">Checking your session…</p>
        : !client ? <p>{setupMessage}</p>
        : !user ? <p><Link href="/login">Sign in</Link> to view your saved splits.</p>
        : <SplitHistory key={user.id} client={client} userId={user.id} />}
    </>
  );
}
