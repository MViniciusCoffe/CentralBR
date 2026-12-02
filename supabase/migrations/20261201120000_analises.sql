-- Análises salvas pelos usuários (issue #12). Colunas seguem o schema
-- sugerido na issue #4. As restrições repetem a validação das Server Actions
-- para que nem uma chamada direta à API do Supabase grave dados inválidos.

create table public.analises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  titulo text not null
    check (char_length(btrim(titulo)) between 1 and 100),
  descricao text
    check (descricao is null or char_length(descricao) <= 1000),
  nivel text not null default 'estados'
    check (nivel in ('estados', 'regioes')),
  indicador_x text
    check (indicador_x is null or indicador_x ~ '^[a-z0-9_-]{1,50}$'),
  indicador_y text
    check (indicador_y is null or indicador_y ~ '^[a-z0-9_-]{1,50}$'),
  ano smallint
    check (ano is null or ano between 1872 and 2100),
  publica boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index analises_user_id_created_at_idx
  on public.analises (user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger analises_set_updated_at
  before update on public.analises
  for each row execute function public.set_updated_at();

-- RLS: cada usuário lê e altera só as próprias análises; as públicas podem
-- ser lidas por qualquer um (inclusive sem login) para serem compartilhadas.
alter table public.analises enable row level security;

grant select on table public.analises to anon, authenticated;
grant insert, update, delete on table public.analises to authenticated;

create policy "Ler as próprias análises ou as públicas"
  on public.analises
  for select
  to anon, authenticated
  using (publica or (select auth.uid()) = user_id);

create policy "Criar análises em nome próprio"
  on public.analises
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Editar as próprias análises"
  on public.analises
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Excluir as próprias análises"
  on public.analises
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
