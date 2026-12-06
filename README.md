# CentralBR

## Supabase local setup

1. Create a Supabase project and copy its Project URL and anon/public API key
   from the project API settings.
2. Copy `.env.example` to `.env.local` and fill in
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   Each contributor creates their own `.env.local`; it is ignored by Git.
3. Also set `SUPABASE_DB_URL` in `.env.local` to the **Session pooler**
   connection string (Supabase dashboard → Connect), with your database
   password filled in. It is only used to run migrations, never by the app.
4. Run `npm install` and `npm run db:push` to apply the migrations in
   [`supabase/migrations/`](./supabase/migrations/) (connection test table and
   the `analises` table with RLS). Other commands:
   - `npm run db:status` lists local migrations and which are applied.
   - `npm run db:push:dry` shows what `db:push` would apply.
   - `npm run db:new <name>` creates a new empty migration file.
   - `npm run db:repair -- <version> --yes` marks a migration as already
     applied, without running it. Use it only when that SQL was already run
     by hand in the SQL Editor (otherwise `db:push` fails with
     "relation already exists").
5. Run `npm run dev`, then open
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
