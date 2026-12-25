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

/* Supabase's roles, and its habit of granting everything new to them. */
const ROLES = `
  create role anon; create role authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`;
/* PGlite has no pg_cron, so a stand-in that keeps the job it is given. */
const CRON = `
  create schema cron;
  create table cron.job (name text primary key, schedule text, command text);
  create function cron.schedule(a text, b text, c text) returns bigint language sql as
    $f$ insert into cron.job values (a, b, c) on conflict (name) do update set command = c; select 1::bigint $f$;
  insert into pg_extension (oid, extname, extowner, extnamespace, extrelocatable, extversion) values (99999, 'pg_cron', 10, 'cron'::regnamespace, false, '1');
`;
const start = async (setup) => { const db = new PGlite(); await db.exec(ROLES + setup); return db; };

{ /* No pg_cron: stops, says why, leaves nothing behind. */
    const db = await start('');
    await assert.rejects(db.exec(sql), /pg_cron is off/);
    await db.exec('rollback');
    assert.equal((await db.query("select to_regclass('public.site_events') t")).rows[0].t, null);
    await db.close();
}
{ /* Another table with the name: stops, and that table is as it was. */
    const db = await start(CRON + 'create table public.site_events (id bigint primary key, note text);');
    await assert.rejects(db.exec(sql), /different public.site_events table already exists/);
    await db.exec('rollback');
    const { rows } = await db.query("select relrowsecurity r, has_table_privilege('anon', oid, 'select') s from pg_class where relname = 'site_events'");
    assert.deepEqual(rows[0], { r: false, s: true });
    assert.equal((await db.query('select count(*)::int n from cron.job')).rows[0].n, 0);
    await db.close();
}

const db = await start(CRON);
await db.exec(sql);
await db.exec(sql); // safe to re-run
assert.match((await db.query('select command from cron.job')).rows[0].command, /site_events_prune/);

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
    await insert({ visitor_id: 'b'.repeat(32), path: '/', props: { topic: "Library, museum or historical society", n: -1200000, ok: true, file: 'a-story-film-v-720.mp4' } });
    await insert({ created_at: '1970-01-01' });
    for (const change of [
        { event: 'anything' }, { event: null },
        { path: 'https://x' }, { path: '/p/Rosa' }, { path: '/a?b=c' }, { path: '/join/ab12cd' }, { path: '/p/rosa' }, { path: '/c/rosa' },
        { path: '/l' }, { path: '/contribute/rosa' }, { path: '/account' }, { path: '/guides/rosa' },
        { visit_id: 'short' }, { visit_id: null }, { visitor_id: 'rosa@example.invalid' },
        { source: 'https://google.com/?q=rosa' }, { source: 'rosa-nguyen' }, { device: 'iPhone 15' },
        { props: [] }, { props: 'text' }, { props: null }, { props: { a: { b: 1 } } }, { props: { a: [1] } },
        { props: { a: 'rosa@example.invalid' } }, { props: { a: 'x'.repeat(41) } }, { props: { a: 'two\nlines' } }, { props: { a: 'fine\n' } },
        { props: { 'My mother was born in Hue': 1 } }, { props: { ['a'.repeat(32)]: 1 } }, { props: { Rosa: 1 } }, { props: { '': 1 } },
        { props: { n: 12025550100 } }, { props: { n: 1.5 } }, { props: { a: null } }, { props: { a: '' } }, { props: { a: '", "b": "' } },
        { props: Object.fromEntries(Array.from({ length: 200 }, (_, i) => ['k' + i, i])) },
    ]) await refused(insert(change), /violates (check|not-null) constraint/, JSON.stringify(change).slice(0, 80));
    await refused(insert({ id: 5 }), /non-DEFAULT value into column "id"/, 'own id');
    for (const statement of [
        'select * from public.site_events', "update public.site_events set path = '/'",
        'delete from public.site_events', 'truncate public.site_events', 'select public.site_events_prune()',
        'select public.site_events_limit()', 'select public.site_events_stamp()',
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
  alter table public.site_events enable trigger site_events_stamp;
  select public.site_events_prune();
`);
assert.equal((await db.query('select count(*)::int n from public.site_events')).rows[0].n, 5, 'only rows past 13 months go');

/* The limits, as anon: 50 rows an insert, 600 a minute from everybody. */
await db.exec('truncate public.site_events');
const many = (n) => db.query(`insert into public.site_events (event, path, visit_id, source, device)
  select 'page_view', '/', '${'a'.repeat(32)}', 'direct', 'phone' from generate_series(1, ${n})`);
const count = async () => {
    await db.exec('reset role');
    const { n } = (await db.query('select count(*)::int n from public.site_events')).rows[0];
    await db.exec('set role anon');
    return n;
};
const tooMany = (what) => (e) => e.code === 'PT429' && e.message.includes(what);
await db.exec('set role anon');
await assert.rejects(many(51), tooMany('in one insert'));
await assert.rejects(many(100000), tooMany('in one insert'));
assert.equal(await count(), 0);
for (let i = 0; i < 12; i++) await many(50);
await assert.rejects(many(1), tooMany('this minute'));
assert.equal(await count(), 600);
await db.exec('reset role');
await db.exec(`
  alter table public.site_events disable trigger site_events_stamp;
  update public.site_events set created_at = now() - interval '61 seconds';
  alter table public.site_events enable trigger site_events_stamp;
  set role anon;
`);
await many(1);
assert.equal(await count(), 601, 'open again a minute later');

/* And 50 MB in all, so that visits can never fill the app's own database. */
await db.exec(`
  reset role;
  alter table public.site_events disable trigger user;
  insert into public.site_events (event, path, visit_id, source, device, created_at)
    select 'page_view', '/', '${'a'.repeat(32)}', 'direct', 'phone', now() - interval '1 day' from generate_series(1, 450000);
  alter table public.site_events enable trigger user;
`);
const mb = (await db.query("select pg_total_relation_size('public.site_events') / 1048576.0 mb")).rows[0].mb;
assert.ok(mb > 50, `the test needs a full table, got ${mb} MB`);
await db.exec('set role anon');
await assert.rejects(many(1), tooMany('the table is full'));
await db.exec('reset role; truncate public.site_events; set role anon');
await many(1);
console.log('PASS: needs pg_cron, refuses another table, constraints, insert-only access, all three limits, server time, 13-month clean-up, safe to re-run.');
await db.close();
