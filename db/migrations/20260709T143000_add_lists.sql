create table lists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

alter table notes add column list_id uuid references lists(id) on delete set null;
