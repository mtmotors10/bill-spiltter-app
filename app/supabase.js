import { createClient } from '@supabase/supabase-js';

export const setupMessage = 'Connect Supabase to enable accounts and saved splits.';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let client;

export function getSupabase() {
  if (typeof window === 'undefined' || !url || !key) return null;
  client ??= createClient(url, key);
  return client;
}
