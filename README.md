# pgl-create-app — Reverse starter (Vite + React + PGlite)

The starting point for apps created with [Reverse](https://reverse.dev)'s **"create a new app"** flow.
It's a small, working, preview-ready app (a notes board) on the golden-path stack:

- **Vite + React + TypeScript** — a single static frontend, trivial to preview and deploy.
- **PGlite** — a full Postgres 16 compiled to WASM that runs **in the browser**,
  persisted to IndexedDB. No backend server, no database to provision, no env to
  inject. The preview always has a real, seeded database, and rows the user adds
  survive reloads.

When you create an app, Reverse creates a repo from this template, opens the
preview (which boots its own database), parses it onto the canvas, then a
scaffold agent reshapes it into the app you described.

## Why in-browser Postgres
Every preview and every agent branch gets its own real Postgres, seeded with
sample data, with **zero provisioning**. Each branch is isolated (its own
IndexedDB), so an agent's schema change on one branch can't corrupt another.
Because it's real Postgres — not SQLite — the schema graduates to a hosted
Supabase/Postgres later without a rewrite. See `AGENTS.md` for the migration
rules the scaffold agent follows.

## Local dev
```bash
npm install
npm run dev
```
No `.env.local` needed — the database lives in the browser.

## Database
- **Schema** lives in `db/migrations/*.sql` (plain Postgres SQL). It's applied on
  boot by `src/lib/db.ts`; only migrations that haven't run yet are applied,
  tracked in a `_migrations` table.
- **Sample data** lives in `db/seed.sql`, run once on a fresh database.
- To reset a browser's database, clear the site's IndexedDB (or use a fresh
  preview).

Changing the schema? Add a **new** timestamped migration — never edit an existing
one. Full rules in [`AGENTS.md`](./AGENTS.md).

## Publishing this as the Reverse template
This repo (`ld-bubble/pgl-create-app`) is the GitHub template the create flow
generates new app repos from. It is the source of truth for the starter — edit
here, and Reverse's create flow picks up the changes for the next app it creates.
