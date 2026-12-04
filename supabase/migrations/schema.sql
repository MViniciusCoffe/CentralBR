create table public.estados (
  uf char(2) primary key,
  codigo_ibge char(2) not null unique,
  nome text not null,
  regiao text not null check (
    regiao in ('Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul')
  )
);

create table public.indicadores (
  id bigint generated always as identity primary key,
  slug text not null unique,
  nome text not null,
  unidade text not null,
  fonte text not null,
  ano smallint not null check (ano between 1872 and 9999)
);

create table public.valores (
  uf char(2) not null references public.estados (uf) on delete cascade,
  indicador_id bigint not null references public.indicadores (id) on delete cascade,
  ano smallint not null check (ano between 1872 and 9999),
  valor numeric not null,
  primary key (uf, indicador_id, ano)
);

create index valores_indicador_ano_idx
  on public.valores (indicador_id, ano);

create table public.analises (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  titulo text not null,
  descricao text,
  indicador_x text not null references public.indicadores (slug) on update cascade on delete restrict,
  indicador_y text references public.indicadores (slug) on update cascade on delete restrict,
  nivel text not null check (nivel in ('estados', 'regioes')),
  publica boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index analises_user_created_at_idx
  on public.analises (user_id, created_at desc);

create or replace function public.set_analises_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger analises_set_updated_at
before update on public.analises
for each row
execute function public.set_analises_updated_at();

insert into public.estados (uf, codigo_ibge, nome, regiao) values
  ('AC', '12', 'Acre', 'Norte'),
  ('AL', '27', 'Alagoas', 'Nordeste'),
  ('AM', '13', 'Amazonas', 'Norte'),
  ('AP', '16', 'Amapá', 'Norte'),
  ('BA', '29', 'Bahia', 'Nordeste'),
  ('CE', '23', 'Ceará', 'Nordeste'),
  ('DF', '53', 'Distrito Federal', 'Centro-Oeste'),
  ('ES', '32', 'Espírito Santo', 'Sudeste'),
  ('GO', '52', 'Goiás', 'Centro-Oeste'),
  ('MA', '21', 'Maranhão', 'Nordeste'),
  ('MG', '31', 'Minas Gerais', 'Sudeste'),
  ('MS', '50', 'Mato Grosso do Sul', 'Centro-Oeste'),
  ('MT', '51', 'Mato Grosso', 'Centro-Oeste'),
  ('PA', '15', 'Pará', 'Norte'),
  ('PB', '25', 'Paraíba', 'Nordeste'),
  ('PE', '26', 'Pernambuco', 'Nordeste'),
  ('PI', '22', 'Piauí', 'Nordeste'),
  ('PR', '41', 'Paraná', 'Sul'),
  ('RJ', '33', 'Rio de Janeiro', 'Sudeste'),
  ('RN', '24', 'Rio Grande do Norte', 'Nordeste'),
  ('RO', '11', 'Rondônia', 'Norte'),
  ('RR', '14', 'Roraima', 'Norte'),
  ('RS', '43', 'Rio Grande do Sul', 'Sul'),
  ('SC', '42', 'Santa Catarina', 'Sul'),
  ('SE', '28', 'Sergipe', 'Nordeste'),
  ('SP', '35', 'São Paulo', 'Sudeste'),
  ('TO', '17', 'Tocantins', 'Norte')
on conflict (uf) do update
set codigo_ibge = excluded.codigo_ibge,
    nome = excluded.nome,
    regiao = excluded.regiao;

alter table public.estados enable row level security;
alter table public.indicadores enable row level security;
alter table public.valores enable row level security;
alter table public.analises enable row level security;

grant select on public.estados, public.indicadores, public.valores to anon, authenticated;
grant select on public.analises to anon;
grant select, insert, update, delete on public.analises to authenticated;

create policy "Public can read states"
  on public.estados for select
  to anon, authenticated
  using (true);

create policy "Public can read indicators"
  on public.indicadores for select
  to anon, authenticated
  using (true);

create policy "Public can read values"
  on public.valores for select
  to anon, authenticated
  using (true);

create policy "Users can read public or own analyses"
  on public.analises for select
  to anon, authenticated
  using (publica or auth.uid() = user_id);

create policy "Users can create own analyses"
  on public.analises for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own analyses"
  on public.analises for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own analyses"
  on public.analises for delete
  to authenticated
  using (auth.uid() = user_id);
