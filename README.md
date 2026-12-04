# CentralBR

## Supabase local setup

1. Create a Supabase project and copy its Project URL and anon/public API key
   from the project API settings.
2. Copy `.env.example` to `.env.local` and fill in
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   To run the IBGE seed, also set `SUPABASE_SERVICE_ROLE_KEY` to the project's
   service-role secret. Keep this key only in the ignored `.env.local`; never
   expose it in client-side code or commit it.
3. In the Supabase SQL Editor, run `supabase/migrations/schema.sql` first. It
   creates the tables and policies and seeds the 27 federative units. Run
   `supabase/migrations/20261130154208_connection_test.sql` if you also want
   the connection test table.
4. Run `npm install` and `npm run dev`, then open
   `http://localhost:3000/supabase-test` to verify the server-side query.
5. After applying the schema migration, run `npm run seed:ibge` to download
   population, territorial area, and demographic density from the IBGE 2022
   Census table 4714. The seed checks database `codigo_ibge` values against
   each map `codigo_ibg` before upserting 81 values into Supabase.

## Indicators API

The server-side `GET /api/indicadores` endpoint reads from Supabase. Without
query parameters, it returns the available indicators. Use
`/api/indicadores?slug=populacao&ano=2022` to retrieve that indicator's values
by federative unit; `ano` is optional and defaults to the indicator's year.
The API uses the public anon key on the server and never uses the service-role
key.

Never add the `service_role` key to client-side code or commit it to the
repository. It is read only by the local seed script from the ignored
`.env.local` file.
