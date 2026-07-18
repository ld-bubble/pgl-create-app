import { useEffect, useState } from 'react';
import { getDb } from './lib/db';

type List = { id: string; name: string; position: number };
type Note = { id: string; body: string; list_id: string | null; created_at: string };

export default function App() {
  const [lists, setLists] = useState<List[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [addingList, setAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');

  async function load() {
    try {
      const db = await getDb();
      const listsRes = await db.query<List>('select * from lists order by position');
      const notesRes = await db.query<Note>('select * from notes order by created_at desc');
      setLists(listsRes.rows);
      setNotes(notesRes.rows);
      setReady(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function add(listId: string) {
    const body = (drafts[listId] ?? '').trim();
    if (!body) return;
    try {
      const db = await getDb();
      await db.query('insert into notes (body, list_id) values ($1, $2)', [body, listId]);
      setDrafts((d) => ({ ...d, [listId]: '' }));
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function moveNote(noteId: string, targetListId: string) {
    try {
      const db = await getDb();
      await db.query('update notes set list_id = $1 where id = $2', [targetListId, noteId]);
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function addList() {
    const name = newListName.trim();
    if (!name) return;
    try {
      const db = await getDb();
      await db.query('insert into lists (name, position) values ($1, $2)', [name, lists.length]);
      setNewListName('');
      setAddingList(false);
      void load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  const uncategorized = notes.filter((n) => n.list_id === null);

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

      {error && <div className="error">{error}</div>}
      {!ready && !error && <div className="muted">Starting database…</div>}

      {ready && (
        <>
          {lists.map((list) => {
            const listNotes = notes.filter((n) => n.list_id === list.id);
            const otherLists = lists.filter((l) => l.id !== list.id);
            return (
              <section key={list.id} className="card list-section">
                <h2>{list.name}</h2>
                <div className="row">
                  <input
                    value={drafts[list.id] ?? ''}
                    onChange={(e) =>
                      setDrafts((d) => ({ ...d, [list.id]: e.target.value }))
                    }
                    onKeyDown={(e) => e.key === 'Enter' && void add(list.id)}
                    placeholder="Add a note…"
                  />
                  <button
                    onClick={() => void add(list.id)}
                    disabled={!(drafts[list.id] ?? '').trim()}
                  >
                    Add
                  </button>
                </div>
                <ul className="list">
                  {listNotes.length === 0 && (
                    <li className="muted">No notes yet.</li>
                  )}
                  {listNotes.map((n) => (
                    <li key={n.id} className="note-row">
                      <span>{n.body}</span>
                      {otherLists.length > 0 && (
                        <select
                          className="move-select"
                          value=""
                          onChange={(e) => void moveNote(n.id, e.target.value)}
                        >
                          <option value="" disabled>
                            Move to →
                          </option>
                          {otherLists.map((l) => (
                            <option key={l.id} value={l.id}>
                              {l.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          {uncategorized.length > 0 && (
            <section className="card list-section">
              <h2>Uncategorized</h2>
              <ul className="list">
                {uncategorized.map((n) => (
                  <li key={n.id} className="note-row">
                    <span>{n.body}</span>
                    {lists.length > 0 && (
                      <select
                        className="move-select"
                        value=""
                        onChange={(e) => void moveNote(n.id, e.target.value)}
                      >
                        <option value="" disabled>
                          Move to →
                        </option>
                        {lists.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {addingList ? (
            <div className="add-list-row row">
              <input
                autoFocus
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void addList();
                  if (e.key === 'Escape') setAddingList(false);
                }}
                placeholder="List name…"
              />
              <button onClick={() => void addList()} disabled={!newListName.trim()}>
                Create
              </button>
              <button
                className="del"
                onClick={() => setAddingList(false)}
                aria-label="Cancel"
              >
                ×
              </button>
            </div>
          ) : (
            <button className="add-list-btn" onClick={() => setAddingList(true)}>
              + Add list
            </button>
          )}
        </>
      )}
    </main>
  );
}
