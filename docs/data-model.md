# Data model

_pgl-create-app · Data_

Your app stores everything in an **in-browser PostgreSQL database** powered by PGlite. There is no server and no external database — all data lives in the user's browser via IndexedDB, persisted across page reloads automatically.

## Tables

### `lists`

Holds the columns that group notes on the board.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, generated automatically. |
| `name` | `text` | The list's display name. Required. |
| `position` | `int` | Sort order on the board. Set to the current list count at creation time. |
| `created_at` | `timestamptz` | Set automatically on insert. |

### `notes`

Holds individual note entries.

| Column | Type | Notes |
|---|---|---|
| `id` | `uuid` | Primary key, generated automatically. |
| `body` | `text` | The note's text content. Required. |
| `list_id` | `uuid` | Foreign key → `lists.id`. Nullable; `NULL` means uncategorized. Set to `NULL` automatically if the referenced list is deleted (`ON DELETE SET NULL`). |
| `created_at` | `timestamptz` | Set automatically on insert; used for display ordering (newest first). |

## Migrations

The schema is built from SQL files in `db/migrations/`, applied in filename order at startup by `src/lib/db.ts`. Only migrations that haven't run yet are applied — the `_migrations` internal table tracks what has been executed. Two migrations exist in this version:

- **`0001_init.sql`** — creates the original `notes` table (id, body, created_at).
- **`20260709T143000_add_lists.sql`** — adds the `lists` table and the `list_id` column on `notes`, with the foreign-key constraint.

> **Important for schema changes:** never edit an existing migration file — it may already have run in a user's browser and won't re-execute. Always add a *new* timestamped migration file. See `AGENTS.md` for the full rules.

## Seed data

On a completely fresh database (no migrations have ever run), `db/seed.sql` is executed once after migrations. It inserts three starter lists — **To Do**, **In Progress**, **Done** — and two example notes in the To Do list. After that first run, the seed never executes again, so any data the user adds survives reloads normally.

## Data flow

All reads and writes go through the `getDb()` helper in `src/lib/db.ts`, which returns a singleton PGlite instance. The app uses plain parameterised SQL (`$1, $2, …`) — no ORM. After every write operation the app re-runs the full `load()` function, re-fetching both tables and replacing React state, so the UI is always a fresh read from the database.

## What leaves the browser

**Nothing.** There is no backend, no API, no analytics call. All data stays in the browser's IndexedDB. If the user clears their site data or uses a different browser/device, their data is gone — there is no sync or backup mechanism in this version.
