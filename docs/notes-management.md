# Notes management

_pgl-create-app · Features_

Your app is a simple notes board. Notes are grouped into **lists** (columns), and everything — creating lists, adding notes, moving notes between lists — happens in one page with no navigation.

## Startup and loading

When the page first opens, your app boots the in-browser database and immediately fetches all lists (ordered by position) and all notes (ordered newest first). While the database is initialising you'll see a **"Starting database…"** message. If something goes wrong at this stage, an error banner appears in its place.

On a brand-new database the seed data creates three starter lists — **To Do**, **In Progress**, and **Done** — plus two example notes in the To Do list, so the board is never blank on first load.

## Creating a list

At the bottom of the board is a **+ Add list** button. Clicking it reveals an inline form with a text input and a **Create** button.

- Type the list name and click **Create**, or press **Enter** — both do the same thing.
- If the input is blank, nothing happens (the Create button is also disabled).
- On success the form closes, the input clears, and the new list appears at the end of the board. Its `position` is set to the current number of lists at the moment of creation, so order is stable across reloads.
- Press **Escape** or click the **×** button to cancel without saving.
- Any database error is shown in the error banner at the top of the page.

## Adding a note to a list

Each list card has a text input at the top with an **Add** button beside it.

- Type your note text and click **Add**, or press **Enter**.
- If the input is blank the action is silently ignored (the Add button is also disabled until there is text).
- On success the note is saved to that list, the input clears, and the full board reloads so the new note appears immediately under its list.
- Any database error surfaces in the error banner.

## Moving a note to another list

Every note row shows a **Move to →** dropdown listing all *other* lists. Picking a destination immediately updates that note's list assignment in the database and reloads the board.

- The dropdown only appears when there is at least one other list to move to.
- The selection resets to the placeholder after each move — it is not a persistent choice.

## Uncategorized notes

Notes whose `list_id` is `NULL` — notes that exist in the database without being assigned to any list — appear in a special **Uncategorized** section below the regular lists. This section is hidden when there are no such notes.

Each uncategorized note also has a **Move to →** dropdown. Unlike the per-list version, it shows *all* lists (since the note doesn't currently belong to any). Picking a list assigns the note and reloads the board.

> **Note:** There is currently no way to create an uncategorized note through the UI — notes added via the Add input are always saved with a `list_id`. Uncategorized notes can arise if a list is deleted at the database level (the `list_id` foreign key is defined `ON DELETE SET NULL`).

## Error handling

All database operations share a single error banner at the top of the page. Once it shows, it stays visible until the page is reloaded — there is no dismiss button.
