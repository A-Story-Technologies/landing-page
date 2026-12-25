-- ============================================================================
-- A Story: visits to astoryapp.com
-- Run this in the Supabase Dashboard → SQL Editor → New query → Run, BEFORE
-- the site build that sends to it is published. Safe to re-run.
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
-- Because of that, every column is checked here, not only in the browser:
-- short fixed shapes, so the table cannot be used to store text.

create table if not exists public.site_events (
  id          bigint generated always as identity primary key,
  event       text not null,
  -- The route as the site registers it ("/guides/:slug"), never the address
  -- typed. An address the site does not have is "/404".
  path        text not null,
  props       jsonb not null default '{}'::jsonb,
  -- One page load, or the pages moved through without a reload. Random, made
  -- in memory, gone when the tab is: it cannot link two visits.
  visit_id    text not null,
  -- The as_visitor cookie, only for people who said yes to it.
  visitor_id  text,
  -- utm_source, or a short name for the referring site. 'site' is our own
  -- pages (coming back from /samples), so it is not counted as 'direct'.
  source      text not null,
  device      text not null,
  -- Set by the trigger below; what the browser sends is ignored.
  created_at  timestamptz not null default now(),

  constraint site_events_path_shape    check (path ~ '^/[a-z0-9:/-]{0,60}$'),
  constraint site_events_visit_shape   check (visit_id ~ '^[a-f0-9]{32}$'),
  constraint site_events_visitor_shape check (visitor_id ~ '^[a-f0-9]{32}$'),
  constraint site_events_source_shape  check (source ~ '^[a-z0-9_-]{1,24}$'),
  constraint site_events_device_known  check (device in ('phone', 'tablet', 'computer')),
  constraint site_events_props_small   check (jsonb_typeof(props) = 'object' and length(props::text) <= 1024),
  -- Flat, and any text is a short label: the same rule as cleanProps.
  constraint site_events_props_labels  check (not jsonb_path_exists(props,
    'strict $.* ? (@.type() == "object" || @.type() == "array"
      || (@.type() == "string" && !(@ like_regex "^[A-Za-z0-9 &''_:.,-]{1,40}$")))'))
);

-- Outside the table definition, so that re-running this file after the site
-- learns a new event updates the list. Same list as EVENTS in
-- src/lib/analytics.ts; `npm run test:visits` fails if they differ.
--
-- page_left can arrive more than once per page view: each row holds the
-- seconds seen since the last one, so SUM them, and count page_view for views.
alter table public.site_events drop constraint if exists site_events_event_known;
alter table public.site_events add constraint site_events_event_known check (event in (
  'page_view', 'page_left',
  'lead_submitted', 'lead_failed',
  'contact_sent', 'contact_failed', 'contact_mailto', 'contact_copy_email',
  'demo_requested', 'demo_failed',
  'collaboration_proposed', 'collaboration_failed',
  'film_play', 'film_complete',
  'account_created', 'account_failed', 'account_confirmed',
  'signed_in', 'signin_failed', 'signed_out', 'password_reset',
  'checkout_details', 'offer_click', 'offer_claimed_free', 'offer_share', 'founding_fit'
));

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

-- ── The time is ours ────────────────────────────────────────────────────────
create or replace function public.site_events_stamp()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.created_at := now();
  return new;
end;
$$;
drop trigger if exists site_events_stamp on public.site_events;
create trigger site_events_stamp before insert on public.site_events
  for each row execute function public.site_events_stamp();

-- ── Thirteen months, then gone ──────────────────────────────────────────────
-- Long enough to compare a month with the same month last year. The privacy
-- policy promises it, so something has to run it: once a day by pg_cron.
create or replace function public.site_events_prune()
returns void language sql set search_path = '' as $$
  delete from public.site_events where created_at < now() - interval '13 months';
$$;
revoke all on function public.site_events_prune() from public, anon, authenticated;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('site-events-prune', '20 6 * * *', $job$ select public.site_events_prune(); $job$);
  else
    raise notice 'pg_cron is off, so nothing deletes old site_events. Turn it on (Database → Extensions) and run this file again.';
  end if;
end;
$$;
