# Data model

_PGL Create App · Data_

## Where data lives

All data is stored in an **in-browser Postgres 16 database** (via PGlite) that is persisted to the browser's **IndexedDB** under the key `idb://rb-app`. There is no remote database, no API, and no server. Data exists only in the browser profile where it was created.

**Practical implications:**

- Clearing browser storage (site data, IndexedDB, cache) **permanently deletes all notes and lists.**
- Data does not sync across devices or browsers.
- Private/incognito windows start fresh and discard data when closed.

## Schema

The schema is defined by SQL migration files in `db/migrations/` and applied automatically on every page load (only pending migrations run).

### `lists` table

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, auto-generated |
| `name` | `text` | Required; the display name of the list |
| `position` | `int` | Controls left-to-right display order; new lists are appended |
| `created_at` | `timestamptz` | Set automatically at insert time |

### `notes` table

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, auto-generated |
| `body` | `text` | Required; the text content of the note |
| `list_id` | `uuid` | Foreign key → `lists.id`; `NULL` means uncategorized |
| `created_at` | `timestamptz` | Set automatically; used for descending sort order |

The foreign key has `ON DELETE SET NULL`, so if a list were ever deleted (e.g. via direct SQL), its notes would become uncategorized rather than being lost.

### `_migrations` table

An internal bookkeeping table managed by `src/lib/db.ts`. It tracks which migration files have already been applied so each file runs exactly once. You should never need to edit this table manually.

## Seed data

`db/seed.sql` runs exactly **once** on a database that has never had any migrations applied — i.e., a brand-new visit. It inserts:

- Three lists: **To Do** (position 0), **In Progress** (position 1), **Done** (position 2)
- Two notes inside the "To Do" list as example content

After first run, seed data never runs again. Any notes or lists the user adds persist alongside the seed data across reloads.

## How migrations work

Migration files are named with a sortable timestamp prefix (e.g. `20260709T143000_add_lists.sql`) and bundled into the app at build time by Vite. On startup, `src/lib/db.ts` compares the file list against the `_migrations` table and applies any that haven't run yet, in filename order.

**Rules for safe schema changes:**

- Always **add a new migration file** — never edit an existing one. A migration that has already run in a browser will not re-run; editing it causes the live schema to drift silently.
- Use standard `ALTER TABLE`, `CREATE INDEX`, etc. — PGlite is real Postgres, not SQLite.
- Keep data out of migrations; put representative sample data in `db/seed.sql` only.

## Data flow summary

```
User action
    │
    ▼
src/App.tsx  ──getDb()──▶  src/lib/db.ts  ──SQL──▶  PGlite (in-browser Postgres)
                                                           │
                                                      IndexedDB
                                                    (browser storage)
```

Nothing exits this loop. No HTTP requests are made for data reads or writes.
