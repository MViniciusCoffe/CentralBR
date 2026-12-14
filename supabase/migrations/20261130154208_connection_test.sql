create table public.connection_test (
  id integer generated always as identity primary key,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.connection_test enable row level security;

grant select on table public.connection_test to anon, authenticated;

create policy "Allow read access to connection test rows"
  on public.connection_test
  for select
  to anon, authenticated
  using (true);

insert into public.connection_test (message)
values ('Supabase connection OK');
