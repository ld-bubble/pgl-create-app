# External services

_pgl-create-app · Outside services_

Your app currently connects to **no external services whatsoever.**

There is no sign-in provider, no cloud database, no AI API, no payment processor, no email service, and no analytics platform wired up. Every operation — reading notes, writing notes, running the database — happens entirely inside the visitor's browser tab.

## Why this matters

- **No API keys or environment variables are needed** to run or deploy the app.
- **No data ever leaves the browser,** which means no privacy policy is required for the data the app currently handles.
- **There is no backend to maintain, scale, or secure.**

## The path to external services

The database layer is intentionally designed to graduate. Because PGlite runs real Postgres 16 SQL, the migration files in `db/migrations/` can be applied to a hosted **Supabase** (or any Postgres instance) without modification. At that point you would add Row Level Security policies and authentication — but none of that exists in the current codebase.

If you describe a feature to the Reverse agent that requires an outside service (auth, storage, AI, etc.), the agent will wire it in at that point.
