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
4. Run `npm install` and `npm run dev`, then open
   `http://localhost:3000/supabase-test` to verify the server-side query.

Only the anon/public key belongs in this app's environment file. Never add the
`service_role` key to client-side code or commit it to the repository.
