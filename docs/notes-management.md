# Notes management

_PGL Create App · Features_

All four of the app's interactive features live on the single main page. They share a common pattern: the user takes an action → the app writes to the in-browser Postgres database → the full list of lists and notes is reloaded and the screen re-renders. There is no optimistic UI; you see the confirmed database state after every action.

## Loading lists and notes on startup

**When it happens:** Every time the page loads (or reloads).

The app calls `getDb()` to initialize the in-browser Postgres, runs migrations if any are pending, then fires two queries:

1. `SELECT * FROM lists ORDER BY position` — fetches all lists in their display order.
2. `SELECT * FROM notes ORDER BY created_at DESC` — fetches all notes, newest first.

While this is in progress you'll see a **"Starting database…"** message. Once both queries succeed the UI becomes interactive. If either query throws, an **error banner** is shown and the app stops loading — no partial state is displayed.

On a brand-new, empty database (first ever visit), a seed script automatically inserts the three starter lists ("To Do", "In Progress", "Done") and two example notes before the load queries run.

## Adding a note to a list

**Trigger:** Click the **Add** button next to a list's input field, or press **Enter** while typing in that field.

1. The app reads the current text in the input for that specific list.
2. If the text is blank or whitespace-only, nothing happens and the button stays disabled.
3. Otherwise, it runs `INSERT INTO notes (body, list_id) VALUES (…)` against the in-browser database.
4. If the insert fails, an error banner appears and the note is not saved.
5. On success, the input field is cleared and the full load cycle runs, refreshing the screen with the new note at the top of the list.

> **Note:** Each list has its own independent input field and draft text. Typing in one list's input does not affect another.

## Moving a note to another list

**Trigger:** Selecting a list name from the **"Move to →"** dropdown that appears on each note row.

1. The moment a target list is chosen from the dropdown, the app runs `UPDATE notes SET list_id = … WHERE id = …`.
2. If the update fails, an error banner is shown.
3. On success, the full load cycle runs and the note disappears from its current list and appears under the target list.

The dropdown only appears if there is at least one *other* list to move to. Notes whose `list_id` is `NULL` (uncategorized) appear in a special **"Uncategorized"** section at the bottom, and they can also be moved into any named list via their own dropdown.

> **Caution:** Moving is immediate and there is no undo. Once you select a target list, the move is committed to the database.

## Creating a new list

**Trigger:** Click **"+ Add list"** at the bottom of the page to open the creation form, then click **Create** or press **Enter**.

1. Clicking "+ Add list" reveals an input field (auto-focused) and a **Create** button.
2. If the name field is empty or whitespace-only, the Create button stays disabled.
3. Pressing **Escape** cancels and hides the form without saving anything.
4. On submit, the app runs `INSERT INTO lists (name, position) VALUES (…)` where `position` is set to the current number of lists (appended to the end).
5. If the insert fails, an error banner is shown.
6. On success, the input is cleared, the form is hidden, and the full load cycle runs, adding the new list card to the page.

> **Note:** There is currently no way to rename, reorder, or delete a list from the UI. Those operations would require direct database changes or future feature additions.
