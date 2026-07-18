# Overview

_PGL Create App · Overview_

PGL Create App is a lightweight, single-page notes organizer. You create named lists, add short notes to them, and move notes between lists — all without a backend server, login screen, or network call of any kind. Everything runs entirely inside your browser.

## What makes it unusual

The headline technical fact about this app is its database. Rather than talking to a remote server, it runs a real **Postgres 16 database directly in your browser** using a library called PGlite. That database is persisted to the browser's built-in **IndexedDB** storage, so notes and lists you create survive page refreshes and browser restarts — as long as you're on the same device and browser profile.

This architecture means:

- **No backend to provision.** There's no server, no environment variables to set, and no cloud database to pay for.
- **No data leaves the browser.** Everything you type stays local. There is no sync, no account, and no remote copy.
- **The schema is real SQL.** If you ever want to graduate this app to a hosted Postgres (like Supabase), the same migration files that run in the browser run there unchanged.

## What the app looks like

When you open the app you see a set of **list cards** laid out on the page. Each card has a name (e.g. "To Do"), the notes inside it, an input field to add a new note, and a "Move to →" dropdown on every note that lets you send it to a different list. Below all the list cards is an **"+ Add list"** button that lets you create a new list.

On a brand-new database the app seeds itself with three starter lists ("To Do", "In Progress", "Done") and two example notes so the screen is never blank.

## How this manual is organized

| Section | What you'll find |
|---|---|
| **Features** | Step-by-step behavior of every action in the app |
| **Data model** | The tables, fields, and how data persists |
| **Services** | The libraries and external services the app depends on |

Read the Features section to understand what the app does. Read the Data model section before making schema changes. The Services section is essential if you're thinking about hosting or extending the app.
