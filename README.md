# CentralBR

Site em produção: **https://central-br.vercel.app**

Globo 3D com dados do IBGE por estado: página de cada estado, mapa coroplético por indicador, API própria e análises salvas por usuário (Next.js App Router + Supabase).

Integrantes: Marcus Vinícius, Isaac Vilton Ribeiro e Ícaro Nonato de Freitas.

## Supabase local setup

1. Create a Supabase project and copy its Project URL and **publishable key**
   (`sb_publishable_...`) from Project Settings → API Keys.
2. Copy `.env.example` to `.env.local` and fill in
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   Each contributor creates their own `.env.local`; it is ignored by Git.
3. Also set `SUPABASE_DB_URL` in `.env.local` to the **Session pooler**
   connection string (Supabase dashboard → Connect), with your database
   password filled in. It is only used to run migrations, never by the app.
4. Run `npm install` and `npm run db:push` to apply the migrations in
   [`supabase/migrations/`](./supabase/migrations/), in order: connection test
   table, IBGE tables (`estados`, `indicadores`, `valores`, with the 27
   federative units) and the `analises` table with RLS. Other commands:
   - `npm run db:status` lists local migrations and which are applied.
   - `npm run db:push:dry` shows what `db:push` would apply.
   - `npm run db:new <name>` creates a new empty migration file.
   - `npm run db:repair -- <version> --yes` marks a migration as already
     applied, without running it. Use it only when that SQL was already run
     by hand in the SQL Editor (otherwise `db:push` fails with
     "relation already exists").
5. To load the IBGE data, also set `SUPABASE_SECRET_KEY` in `.env.local`
   to a project **secret key** (`sb_secret_...`) and run `npm run seed:ibge`. It
   downloads population, territorial area, and demographic density from the
   IBGE 2022 Census table 4714, checks database `codigo_ibge` values against
   each map `codigo_ibg` and upserts 81 values into Supabase.
6. Run `npm run dev`, then open `http://localhost:3000/supabase-test` to
   verify the server-side query.

Without `.env.local` the globe still works; login and saved analyses are
simply unavailable.

## Indicators API

The server-side `GET /api/indicadores` endpoint reads from Supabase. Without
query parameters, it returns the available indicators. Use
`/api/indicadores?slug=populacao&ano=2022` to retrieve that indicator's values
by federative unit; `ano` is optional and defaults to the indicator's year.
Without `ano`, the response also includes `registros`: every year's values as
`{ uf, ano, valor }`, which the globe uses to show the most recent year.
The API uses the publishable key on the server and never uses the secret key.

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

Only the publishable key belongs in the app's code. The secret key bypasses
Row Level Security: never use it in client-side code, never give it a
`NEXT_PUBLIC_` prefix and never commit it. It is read only by the local seed
script from the ignored `.env.local` file.

The legacy `anon` and `service_role` JWT keys still work in their place, but
Supabase is deprecating them in early 2027, so use the new keys.

## Roteiro da apresentação

`scripts/apresentacao.mjs` abre o site num navegador e percorre, com legendas
na tela, tudo o que as receitas 13–21 e os requisitos pedem: globo e zoom,
layout e links, `/estados` com filtros e `next/form`, `/estado/[uf]`, a API,
o mapa coroplético, login, página restrita e o CRUD de análises. Cada item é
conferido e o resultado aparece no terminal (`30/30 verificações passaram`).
A análise criada no teste é excluída no fim.

Na primeira vez, instale o navegador do Playwright:

```bash
npx playwright install chromium
```

Para o roteiro entrar sozinho, crie uma conta de demonstração no site e
coloque-a no `.env.local` (fica fora do git):

```
APRESENTACAO_EMAIL=demo@exemplo.com
APRESENTACAO_SENHA=...
```

Sem essas variáveis, o roteiro para no login e espera você entrar na janela,
sem limite de tempo.

| Comando                                               | O que faz                                                               |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| `npm run apresentacao`                                | Roda na produção (https://central-br.vercel.app)                        |
| `npm run apresentacao -- --passo`                     | Espera Enter no terminal antes de cada seção                            |
| `npm run apresentacao -- --gravar`                    | Grava um vídeo `.webm` em `gravacoes/`, sem precisar de captura de tela |
| `npm run apresentacao -- --url http://localhost:3000` | Roda em outro endereço, como o `npm run dev`                            |

As opções podem ser combinadas: `npm run apresentacao -- --passo --gravar`.

## Interações com IA (prompts)

Os prompts que cada integrante usou com IA durante o projeto estão na raiz:

- [prompts_marcus.md](./prompts_marcus.md): Marcus Vinícius, por conversa e data
- [prompts_icaro.md](./prompts_icaro.md): Ícaro Nonato, por issue (#5, #9 e #8)
- [prompts_isaac.md](./prompts_isaac.md): Isaac Ribeiro, por issue (#1, #3, #4 e #7)
