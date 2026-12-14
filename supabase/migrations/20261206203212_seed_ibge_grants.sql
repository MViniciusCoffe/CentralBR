-- O seed do IBGE (scripts/seed-ibge.mjs) usa a secret key, que age como o papel
-- service_role. Projetos novos do Supabase não concedem acesso automático às
-- tabelas do schema public, então o seed precisa destas permissões explícitas.
-- O app continua só lendo essas tabelas (anon e authenticated).

grant select on table public.estados to service_role;
grant select, insert, update on table public.indicadores to service_role;
grant select, insert, update on table public.valores to service_role;
