# External services

_PGL Create App · Outside services_

## This app runs self-contained

PGL Create App makes **no calls to any external service**. There is no sign-in provider, no analytics, no payment processor, no email service, and no remote API of any kind. Every read and write goes to the in-browser database described in the Data model chapter.

The only library worth understanding at this level is the one that makes that possible.

## PGlite — in-browser Postgres

**Package:** `@electric-sql/pglite` v0.2.0

PGlite is a build of Postgres 16 compiled to WebAssembly that runs entirely inside a browser tab. Your app uses it as a drop-in local database:

- **Real SQL.** Full Postgres syntax — `uuid`, `timestamptz`, foreign keys, `gen_random_uuid()`, and everything else the schema uses are native Postgres features, not emulations.
- **Persisted via IndexedDB.** Data survives page reloads because PGlite writes its storage to the browser's IndexedDB under the key `idb://rb-app`.
- **No provisioning.** There are no connection strings, no environment variables, and no accounts to create. The database initializes itself on first use.
- **Graduation path.** Because the schema is written in plain Postgres SQL (`db/migrations/*.sql`), those same files can be applied to a hosted Postgres (e.g. Supabase) without modification if you ever want to move to a server-backed deployment. You would add RLS policies and auth at that point, but the tables and columns need no changes.

> **Browser storage warning:** PGlite data lives in IndexedDB. Anything that clears site data — browser settings, private/incognito mode, or programmatic `indexedDB.deleteDatabase()` calls — permanently destroys the database. There is no backup or recovery mechanism in the current app.

## What's not here (yet)

| Capability | Status |
|---|---|
| User authentication | Not present |
| Remote / shared database | Not present |
| Data export / backup | Not present |
| AI features | Not present |
| Payments or subscriptions | Not present |

If you add any of these through the Reverse AI builder, this section should be updated to reflect what gets wired in.
