# Overview

_pgl-create-app · Overview_

pgl-create-app is a **starter notes app** that runs a real PostgreSQL database entirely inside the browser — no backend server, no cloud account, no environment variables required. It is the scaffold that the [Reverse](https://reversehq.com) agent reshapes into whatever app you describe in chat.

## What it does today

Out of the box the app gives you a single page where you can:

- **Read** a list of short notes, newest first.
- **Write** new notes by typing in a text field and clicking **Add** (or pressing Enter).

Notes survive page reloads because they are saved to the browser's own storage (IndexedDB). Nothing leaves the browser.

## Who it's for

This repo is the **starting point** for a Reverse-powered app. You are expected to describe what you want to build in the Reverse chat interface, and an AI agent will reshape the schema, UI, and features from this foundation. The code comments and agent rules (`AGENTS.md`) are written with that workflow in mind.

## How the app is organized

| Area | What lives there |
|---|---|
| **UI** | A single React component (`src/App.tsx`) that owns all state and renders the page |
| **Database layer** | `src/lib/db.ts` — initializes PGlite and exports `getDb()` |
| **Schema** | `db/migrations/*.sql` — plain Postgres SQL files applied on first load |
| **Seed data** | `db/seed.sql` — two starter rows inserted only on a fresh database |

## How to read this manual

- **Features** — what the two user-facing actions do and what to watch out for.
- **Data model** — the `notes` table, the migration system, and how data persists.
- **Services** — (short) why there are no outside services wired up.
