create table public.test_table (
  id bigint generated always as identity primary key,
  name text not null
);

alter table public.test_table enable row level security;
