# Bill Splitter

[Open the live Bill Splitter](https://bill-spiltter-app.vercel.app/)

A local Next.js app that splits a bill in USD across a group. When a bill cannot be split into identical cent amounts, it shows how many people pay each amount so the shares add up to the total.

## Run locally

With Node.js 20.9 or later and npm installed:

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Enable accounts and history

1. Create a Supabase project. In Authentication → Sign In / Providers, enable Email and turn off **Confirm email** for this exercise.
2. In the Supabase SQL Editor, run [supabase/schema.sql](supabase/schema.sql). It creates the `splits` table and grants users access to their own rows.
3. Set the following values in `.env.local` in the project root, then restart the development server. Copy the project URL and publishable key from the Supabase Connect dialog.

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
   ```

## Deploy to Vercel

Import this GitHub repository as a Next.js project. Add both Supabase environment variables to the Production environment before deploying. If you add or change them after deploying, redeploy to rebuild the browser bundle.
