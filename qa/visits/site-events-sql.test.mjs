/**
 * supabase/site-events.sql against a real Postgres (PGlite), as the public
 * browser key sees it. Not part of `npm run check`: PGlite is not a
 * dependency of this site, so point at a copy of it.
 *
 *   node qa/visits/site-events-sql.test.mjs <folder>/node_modules/@electric-sql/pglite
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2]) throw new Error('Give the path of an installed @electric-sql/pglite.');
const { PGlite } = await import(pathToFileURL(join(resolve(process.argv[2]), 'dist/index.js')));
const sql = readFileSync(new URL('../../supabase/site-events.sql', import.meta.url), 'utf8');

const db = new PGlite();
/* Supabase's roles, and its habit of granting everything new to them. */
await db.exec(`
  create role anon; create role authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`);
await db.exec(sql);
await db.exec(sql); // safe to re-run

const good = {
    event: 'page_view', path: '/guides/:slug', props: {}, visit_id: 'a'.repeat(32),
    visitor_id: null, source: 'google', device: 'phone',
};
const insert = (change) => {
    const row = { ...good, ...change };
    const cols = Object.keys(row);
    return db.query(`insert into public.site_events (${cols}) values (${cols.map((_, i) => '$' + (i + 1))})`,
        cols.map((c) => (c === 'props' ? JSON.stringify(row[c]) : row[c])));
};
const refused = async (run, pattern, what) => assert.rejects(run, (e) => pattern.test(e.message), what);

for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role}`);
    await insert({});
    await insert({ visitor_id: 'b'.repeat(32), path: '/', props: { topic: "Library, museum or historical society", n: 1.5, ok: true, file: 'a-story-film-v-720.mp4' } });
    await insert({ created_at: '1970-01-01' });
    for (const change of [
        { event: 'anything' }, { event: null },
        { path: 'https://x' }, { path: '/p/Rosa' }, { path: '/a?b=c' }, { path: '/' + 'a'.repeat(61) },
        { visit_id: 'short' }, { visit_id: null }, { visitor_id: 'rosa@example.invalid' },
        { source: 'https://google.com/?q=rosa' }, { source: 'a'.repeat(25) }, { device: 'iPhone 15' },
        { props: [] }, { props: 'text' }, { props: null }, { props: { a: { b: 1 } } }, { props: { a: [1] } },
        { props: { a: 'rosa@example.invalid' } }, { props: { a: 'x'.repeat(41) } }, { props: { a: 'two\nlines' } }, { props: { a: 'fine\n' } },
        { props: Object.fromEntries(Array.from({ length: 200 }, (_, i) => ['k' + i, i])) },
    ]) await refused(insert(change), /violates (check|not-null) constraint|jsonpath/, JSON.stringify(change).slice(0, 80));
    await refused(insert({ id: 5 }), /non-DEFAULT value into column "id"/, 'own id');
    for (const statement of [
        'select * from public.site_events', "update public.site_events set path = '/'",
        'delete from public.site_events', 'truncate public.site_events', 'select public.site_events_prune()',
    ]) await refused(db.query(statement), /permission denied/, `${role}: ${statement}`);
    await db.exec('reset role');
}

const { rows } = await db.query("select count(*)::int n, count(*) filter (where created_at > now() - interval '1 minute')::int fresh from public.site_events");
assert.deepEqual(rows[0], { n: 6, fresh: 6 }, 'the server sets the time');
assert.equal((await db.query("select relrowsecurity r from pg_class where relname = 'site_events'")).rows[0].r, true);

await db.exec(`
  alter table public.site_events disable trigger site_events_stamp;
  update public.site_events set created_at = now() - interval '14 months' where id = 1;
  update public.site_events set created_at = now() - interval '12 months' where id = 2;
  select public.site_events_prune();
`);
assert.equal((await db.query('select count(*)::int n from public.site_events')).rows[0].n, 5, 'only rows past 13 months go');

/* With pg_cron there, the clean-up is scheduled. */
await db.exec(`
  create schema cron;
  create table cron.job (name text primary key, schedule text, command text);
  create function cron.schedule(a text, b text, c text) returns bigint language sql as
    $f$ insert into cron.job values (a, b, c) on conflict (name) do update set command = c; select 1::bigint $f$;
  insert into pg_extension (oid, extname, extowner, extnamespace, extrelocatable, extversion) values (99999, 'pg_cron', 10, 'cron'::regnamespace, false, '1');
`);
await db.exec(sql);
assert.match((await db.query('select command from cron.job')).rows[0].command, /site_events_prune/);
console.log('PASS: constraints, insert-only access, server time, 13-month clean-up, safe to re-run.');
await db.close();
