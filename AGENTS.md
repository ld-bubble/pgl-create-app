# Agent rules

This is a Vite + React + TypeScript app whose database is an **in-browser
Postgres** (PGlite, Postgres 16) persisted to the browser's IndexedDB. There is
no backend server and no external database to connect.

## Database — read this before changing any data model

The schema is defined **only** by the SQL files in `db/migrations/`. The live
database is derived from them on boot (`src/lib/db.ts`): every load applies the
migrations that haven't run yet, tracked in a `_migrations` table. There is no
committed database file — the data lives in the user's browser.

When you change the schema (add/rename/drop a table or column, add an index,
etc.):

1. **Add a NEW migration file** in `db/migrations/`. Name it with a sortable
   timestamp prefix so it orders correctly and never collides with a migration
   written on another branch:

   ```
   db/migrations/20260709T143000_add_tags.sql
   ```

   Use `YYYYMMDDTHHMMSS_short_description.sql`.

2. **Never edit a migration that already exists.** It may already have run in a
   user's browser; changing it will not re-run and the schema will drift.
   Always express changes as a new migration.

3. Write **plain Postgres SQL**. PGlite is real Postgres 16, so normal
   `alter table`, `create index`, constraints, etc. all work — no SQLite
   caveats.

4. **Don't put data in migrations.** Representative sample data goes in
   `db/seed.sql`, which runs once on a fresh database. Migrations are schema
   only.

5. **Don't write to IndexedDB directly and don't try to commit a `.db` file** —
   there isn't one. The database is rebuilt from migrations + seed.

## Reading/writing data in the app

Get the database with `getDb()` from `src/lib/db.ts` and use parameterized
queries:

```ts
import { getDb } from './lib/db';

const db = await getDb();
const { rows } = await db.query<Note>('select * from notes order by created_at desc');
await db.query('insert into notes (body) values ($1)', [body]);
```

Always use `$1, $2, …` placeholders — never string-concatenate values into SQL.

## Graduating to a hosted database

Because the schema is real Postgres, these migrations run unchanged against a
hosted Supabase/Postgres later. At that point, swap the PGlite client in
`src/lib/db.ts` for a real Postgres client and add RLS + `auth.uid()` policies
in a new migration.
