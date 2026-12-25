-- ============================================================================
-- A Story: visits to astoryapp.com
-- Run this in the Supabase Dashboard → SQL Editor → New query → Run, BEFORE
-- the site build that sends to it is published. Turn on pg_cron first
-- (Database → Extensions). Safe to re-run; it all happens or none of it does.
-- ============================================================================
--
-- What the website records about a visit, in our own database: which page,
-- roughly where the visit came from, and the few steps that matter (a form
-- sent, the film played). src/lib/analytics.ts is the only sender, and the
-- privacy policy (section 17) says in plain words what is in here. If a
-- column is added, that section changes with it.
--
-- ─────────────────────────────────────────────────────────────────────────
-- ANYONE CAN INSERT. The key that writes here ships in the browser, so these
-- numbers can be faked by whoever wants to. They are for direction (is this
-- page working?), never for billing, payouts or a figure quoted as audited.
-- ─────────────────────────────────────────────────────────────────────────
--
-- Because of that, every column is checked here, not only in the browser.
-- Events, paths, sources and devices come from fixed lists. props takes only
-- short keys, whole numbers, flags and labels of up to 40 plain characters:
-- no email address, link or accented name fits, though somebody faking rows
-- by hand could still spell a few plain words in a label.

begin;

-- The privacy policy promises that visits are deleted after 13 months, and
-- pg_cron is what deletes them. Without it, nothing below may exist.
do $$
begin
  if not exists (select 1 from pg_extension where extname = 'pg_cron') then
    raise exception 'pg_cron is off, so nothing would delete old visits. Turn it on (Database → Extensions → pg_cron) and run this file again. Nothing was changed.';
  end if;
end;
$$;

create table if not exists public.site_events (
  id          bigint generated always as identity primary key,
  event       text not null,
  -- The route as the site registers it ("/guides/:slug"), never the address
  -- typed. An address the site does not have is "/404".
  path        text not null,
  props       jsonb not null default '{}'::jsonb,
  -- One page load, or the pages moved through without a reload. Random, made
  -- in memory, gone when the tab is: it cannot link two visits. It changes
  -- when the cookie is allowed or removed, so what came before stays apart.
  visit_id    text not null,
  -- The as_visitor cookie, only for people who said yes to it.
  visitor_id  text,
  -- 'site' is our own pages (coming back from /samples), so that it is not
  -- counted as 'direct'.
  source      text not null,
  device      text not null,
  -- Set by the trigger below; what the browser sends is ignored.
  created_at  timestamptz not null default now()
);

-- "if not exists" keeps quiet about a different table that has the name.
do $$
declare
  found text;
begin
  select string_agg(attname || ' ' || format_type(atttypid, atttypmod)
           || case when attnotnull then ' not null' else '' end, ', ' order by attnum)
    into found
    from pg_attribute
   where attrelid = 'public.site_events'::regclass and attnum > 0 and not attisdropped;
  if found is distinct from 'id bigint not null, event text not null, path text not null, '
     'props jsonb not null, visit_id text not null, visitor_id text, source text not null, '
     'device text not null, created_at timestamp with time zone not null' then
    raise exception 'A different public.site_events table already exists (%). Rename or drop it, then run this file again. Nothing was changed.', found;
  end if;
end;
$$;

-- ── What a row may hold ─────────────────────────────────────────────────────
-- Dropped and added again, so that re-running this file brings an existing
-- table up to date; "not valid" leaves rows already there alone when a page or
-- an event is retired. The event, path and source lists are the ones in
-- src/lib/analytics.ts, and `npm run test:visits` fails if they differ.
--
-- page_left can arrive more than once per page view: each row holds the
-- seconds seen since the last one, so SUM them, and count page_view for views.
alter table public.site_events
  drop constraint if exists site_events_event_known,
  drop constraint if exists site_events_path_known,
  drop constraint if exists site_events_source_known,
  drop constraint if exists site_events_device_known,
  drop constraint if exists site_events_visit_shape,
  drop constraint if exists site_events_visitor_shape,
  drop constraint if exists site_events_props_shape;
alter table public.site_events
  add constraint site_events_event_known check (event in (
    'page_view', 'page_left',
    'lead_submitted', 'lead_failed',
    'contact_sent', 'contact_failed', 'contact_mailto', 'contact_copy_email',
    'demo_requested', 'demo_failed',
    'collaboration_proposed', 'collaboration_failed',
    'film_play', 'film_complete',
    'account_created', 'account_failed', 'account_confirmed',
    'signed_in', 'signin_failed', 'signed_out', 'password_reset',
    'checkout_details', 'offer_click', 'offer_claimed_free', 'offer_share', 'founding_fit'
  )) not valid,
  add constraint site_events_path_known check (path in (
    '/', '/start', '/how-it-works', '/for-families', '/organizations',
    '/care-communities', '/pricing', '/compare', '/your-story', '/our-story',
    '/programs', '/contact', '/get-the-app', '/terms', '/privacy',
    '/questions', '/guides', '/guides/:slug', '/thanks', '/sign-up', '/sign-in',
    '/404'
  )) not valid,
  add constraint site_events_source_known check (source in (
    'direct', 'google', 'bing', 'duckduckgo', 'facebook', 'instagram',
    'tiktok', 'youtube', 'linkedin', 'x', 'reddit', 'chatgpt', 'claude',
    'perplexity', 'email', 'site', 'other'
  )) not valid,
  add constraint site_events_device_known check (device in ('phone', 'tablet', 'computer')) not valid,
  add constraint site_events_visit_shape check (visit_id ~ '^[a-f0-9]{32}$') not valid,
  add constraint site_events_visitor_shape check (visitor_id ~ '^[a-f0-9]{32}$') not valid,
  -- jsonb always prints as {"key": value, "key": value}, so one pattern checks
  -- the keys, the values and that nothing is nested. Same rule as cleanProps.
  add constraint site_events_props_shape check (
    length(props::text) <= 1024
    and props::text ~ $re$^\{("[a-z][A-Za-z0-9_]{0,30}": (true|false|-?[0-9]{1,7}|"[A-Za-z0-9 &'_:.,-]{1,40}")(, |(?=\})))*\}$$re$
  ) not valid;

create index if not exists site_events_time on public.site_events (created_at);
create index if not exists site_events_event_time on public.site_events (event, created_at);

-- ── Who may do what ─────────────────────────────────────────────────────────
-- Supabase grants everything on a new public table to anon and authenticated;
-- take it all back, then give the one thing the site needs.
alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;
grant insert on public.site_events to anon, authenticated;

drop policy if exists "site_events_insert" on public.site_events;
create policy "site_events_insert" on public.site_events
  for insert to anon, authenticated with check (true);

-- ── How much may arrive ─────────────────────────────────────────────────────
-- Three limits, because this table lives beside the app's own, and a full
-- database stops the app from saving anything:
--   - 50 MB for the whole table, indexes included. Past that, nothing more is
--     counted, silently, until old rows are deleted and VACUUM FULL has run
--     (deleting alone does not make the table smaller). About 350,000 rows.
--   - 600 rows a minute from everybody together (about 150 visits a minute).
--     Past that, inserts are refused until the minute has moved on.
--   - 50 rows in one insert. The site sends a handful.
-- A refusal is an HTTP 429. The site drops that batch and carries on.
--
-- This stops a script from filling the disk in an afternoon, or sending one
-- enormous insert. It does NOT tell a real visitor from a script: someone
-- who keeps the table at its limit crowds out real visits, and can still
-- write some 860,000 rows a day, until the 50 MB are full. Inserts landing at the same instant do not
-- see each other, so the limit is rough. If it is ever abused:
--   revoke insert on public.site_events from anon, authenticated;
-- and the site goes on working, uncounted.
--
-- security definer, because the browser's roles cannot read the table.
create or replace function public.site_events_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if pg_total_relation_size('public.site_events') > 50 * 1024 * 1024 then
    raise exception 'site_events: the table is full' using errcode = 'PT429';
  end if;
  if (select count(*) from (
        select 1 from public.site_events
        where created_at > now() - interval '1 minute' limit 600
      ) recent) >= 600 then
    raise exception 'site_events: too many rows this minute' using errcode = 'PT429';
  end if;
  return null;
end;
$$;
drop trigger if exists site_events_limit on public.site_events;
create trigger site_events_limit before insert on public.site_events
  for each statement execute function public.site_events_limit();

-- Row by row, so a huge insert stops at its 51st row instead of being written
-- and thrown away. now() is the same for every row of one insert.
create or replace function public.site_events_stamp()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.site_events where created_at = now()) >= 50 then
    raise exception 'site_events: too many rows in one insert' using errcode = 'PT429';
  end if;
  new.created_at := now();
  return new;
end;
$$;
drop trigger if exists site_events_stamp on public.site_events;
create trigger site_events_stamp before insert on public.site_events
  for each row execute function public.site_events_stamp();

-- ── Thirteen months, then gone ──────────────────────────────────────────────
-- Long enough to compare a month with the same month last year.
create or replace function public.site_events_prune()
returns void language sql set search_path = '' as $$
  delete from public.site_events where created_at < now() - interval '13 months';
$$;
revoke all on function public.site_events_limit() from public, anon, authenticated;
revoke all on function public.site_events_stamp() from public, anon, authenticated;
revoke all on function public.site_events_prune() from public, anon, authenticated;

select cron.schedule('site-events-prune', '20 6 * * *', $$select public.site_events_prune();$$);

commit;
