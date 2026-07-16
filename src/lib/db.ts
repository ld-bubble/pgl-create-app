import { PGlite } from '@electric-sql/pglite';

// The app's database is an in-browser Postgres (PGlite, Postgres 16) persisted
// to IndexedDB. No server, no env, no provisioning: the preview always has a
// real, seeded database, and rows the user adds survive reloads. Because it's
// real Postgres, the schema in db/migrations/ graduates to a hosted Supabase
// unchanged.
//
// Migrations + seed live in db/*.sql and are bundled at build time by Vite's
// import.meta.glob, then applied on first use (see init()).

const migrationModules = import.meta.glob('../../db/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const seedModules = import.meta.glob('../../db/seed.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

let ready: Promise<PGlite> | null = null;

async function init(): Promise<PGlite> {
  const db = new PGlite('idb://rb-app');

  // Track applied migrations so each boot runs only the pending ones.
  await db.exec(`
    create table if not exists _migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    );
  `);

  const appliedRes = await db.query<{ name: string }>('select name from _migrations');
  const applied = new Set(appliedRes.rows.map((r) => r.name));
  const isFreshDatabase = applied.size === 0;

  // Apply pending migrations in filename order. New migrations should be named
  // with a sortable timestamp prefix (see AGENTS.md) so concurrent agent
  // branches never collide on a number.
  const paths = Object.keys(migrationModules).sort();
  for (const path of paths) {
    const name = path.split('/').pop() as string;
    if (applied.has(name)) continue;
    await db.exec(migrationModules[path]);
    await db.query('insert into _migrations (name) values ($1)', [name]);
  }

  // Seed only a brand-new database, after the schema exists.
  if (isFreshDatabase) {
    const seed = Object.values(seedModules)[0];
    if (seed && seed.trim()) await db.exec(seed);
  }

  return db;
}

/** Returns the migrated, seeded database, initializing it on first call. */
export function getDb(): Promise<PGlite> {
  if (!ready) ready = init();
  return ready;
}
