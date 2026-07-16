-- Starter schema: a single `notes` table the demo UI reads/writes.
-- The scaffold agent replaces this with the tables the user's app actually needs.
--
-- This runs in an in-browser Postgres (PGlite, Postgres 16), so it's plain
-- Postgres SQL with no Supabase-isms. When this app graduates to a hosted
-- Supabase these same migrations run there unchanged — add RLS + auth.uid()
-- policies at that point.

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  body text not null,
  created_at timestamptz not null default now()
);
