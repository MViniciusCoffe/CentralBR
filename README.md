# CentralBR

## Supabase local setup

1. Create a Supabase project and copy its Project URL and anon/public API key
   from the project API settings.
2. Copy `.env.example` to `.env.local` and fill in
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   Each contributor creates their own `.env.local`; it is ignored by Git.
3. Run the SQL in
   [`supabase/migrations/20261130154208_connection_test.sql`](./supabase/migrations/20261130154208_connection_test.sql)
   in the Supabase SQL Editor to create the read-only connection test table.
4. Run the SQL in
   [`supabase/migrations/20261201120000_analises.sql`](./supabase/migrations/20261201120000_analises.sql)
   the same way to create the `analises` table (saved analyses) with RLS.
5. Run `npm install` and `npm run dev`, then open
   `http://localhost:3000/supabase-test` to verify the server-side query.

Without `.env.local` the globe still works; login and saved analyses are
simply unavailable.

## Saved analyses

- `/login` signs in or creates an account (Supabase Auth, e-mail and password).
  If "Confirm email" is enabled in Supabase (Authentication → Sign In / Providers),
  new users must click the e-mail link before signing in.
- Signed-in users see a "Salvar análise" button on the globe, which stores the
  current map configuration with a title and description.
- `/minhas-analises` lists, edits and deletes the user's analyses. It redirects
  to `/login` when signed out.
- `/?analise=<id>` opens an analysis on the globe. Private analyses only open
  for their owner; public ones open for anyone with the link (enforced by RLS).
- The Server Actions live in `app/actions/analises.js`. Each one checks the
  signed-in user on the server before writing, so calling them while signed
  out writes nothing.

Only the anon/public key belongs in this app's environment file. Never add the
`service_role` key to client-side code or commit it to the repository.
