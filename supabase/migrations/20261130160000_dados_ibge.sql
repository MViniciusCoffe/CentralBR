-- Estados, indicadores e valores do IBGE (issue #4). A tabela analises fica
-- na migration 20261201120000_analises.sql (issue #12).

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

grant select on public.estados, public.indicadores, public.valores to anon, authenticated;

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
