import { useEffect, useState } from 'react';
import { getDb } from './lib/db';

// A tiny but real starter: a notes board backed by an in-browser Postgres
// (PGlite). Reverse's scaffold agent reshapes this into whatever the user
// described. The database is always present and seeded, so the preview is
// always something to look at — and rows added here persist across reloads.

type Note = { id: string; body: string; created_at: string; pinned: boolean; bold: boolean };

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  async function load() {
    try {
      const db = await getDb();
      const res = await db.query<Note>(
        'select * from notes order by pinned desc, created_at desc',
      );
      setNotes(res.rows);
      setReady(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function add() {
    if (!draft.trim()) return;
    try {
      const db = await getDb();
      await db.query('insert into notes (body) values ($1)', [draft.trim()]);
      setDraft('');
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function remove(id: string) {
    try {
      const db = await getDb();
      await db.query('delete from notes where id = $1', [id]);
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function save(id: string, body: string) {
    try {
      const db = await getDb();
      await db.query('update notes set body = $1 where id = $2', [body.trim(), id]);
      setEditingId(null);
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function togglePin(id: string, pinned: boolean) {
    try {
      const db = await getDb();
      await db.query('update notes set pinned = $1 where id = $2', [!pinned, id]);
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function toggleBold(id: string, bold: boolean) {
    try {
      const db = await getDb();
      await db.query('update notes set bold = $1 where id = $2', [!bold, id]);
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <main className="wrap">
      <header className="head">
        <span className="logo">◆</span>
        <h1>Your new app</h1>
        <p>
          You're previewing a template — add and remove items to see a real,
          working app. To change it, head back to the projects page and ask AI
          to make the change, then click Preview to experience it live.
        </p>
      </header>

      <section className="card">
        <div className="row">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Add a note…"
            disabled={!ready}
          />
          <button onClick={add} disabled={!ready || !draft.trim()}>
            Add
          </button>
        </div>

        {error && <div className="error">{error}</div>}
        {!ready && !error && <div className="muted">Starting database…</div>}

        <ul className="list">
          {notes.map((n) => (
            <li key={n.id} className={n.pinned ? 'pinned' : undefined}>
              {editingId === n.id ? (
                <>
                  <input
                    className="edit-input"
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && save(n.id, editDraft)}
                    autoFocus
                  />
                  <button className="edit" onClick={() => save(n.id, editDraft)}>
                    Save
                  </button>
                  <button className="edit" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="pin"
                    data-pinned={n.pinned}
                    onClick={() => togglePin(n.id, n.pinned)}
                    aria-label={n.pinned ? 'Unpin note' : 'Pin note'}
                  >
                    {n.pinned ? '📌' : '📍'}
                  </button>
                  <span className={n.bold ? 'bold-text' : undefined}>{n.body}</span>
                  <button
                    className="bold-btn"
                    onClick={() => toggleBold(n.id, n.bold)}
                    aria-label={n.bold ? 'Remove bold' : 'Bold note'}
                  >
                    B
                  </button>
                  <button
                    className="edit"
                    onClick={() => { setEditingId(n.id); setEditDraft(n.body); }}
                    aria-label="Edit note"
                  >
                    Edit
                  </button>
                  <button
                    className="del"
                    onClick={() => remove(n.id)}
                    aria-label="Remove note"
                  >
                    ×
                  </button>
                </>
              )}
            </li>
          ))}
          {ready && notes.length === 0 && (
            <li className="muted">No notes yet — add your first above.</li>
          )}
        </ul>
      </section>
    </main>
  );
}
