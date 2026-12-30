-- The App Store waitlist (30 December 2026).
-- Adds three tables, one view and three functions, all named launch_waitlist*.
-- Touches nothing that already exists; the older waitlist_signups table stays.
-- Safe to run again. To take it all out: supabase/launch-waitlist-undo.sql.
--
-- Nobody but the server can read it: row security is on with no policies, and
-- the public roles hold no rights on any of it. The website reaches it only
-- through the edge function supabase/functions/waitlist.

create table if not exists public.launch_waitlist (
  id            uuid primary key default gen_random_uuid(),
  first_name    text not null check (length(first_name) between 1 and 80),
  email         text not null unique check (email = lower(email) and length(email) <= 254),
  phone         text check (phone ~ '^\+[0-9]{8,15}$'),
  reason        text check (reason in ('own-story','parent-or-grandparent','someone-who-has-died','organization')),
  source        text not null check (source in ('waitlist','home','memorial-guest')),
  page          text not null default '',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- One line for each yes: the exact words, the address or number it covers,
-- the time and the page. A later yes adds a line; it never rewrites one.
create table if not exists public.launch_waitlist_consents (
  id            bigint generated always as identity primary key,
  signup_id     uuid not null references public.launch_waitlist(id) on delete cascade,
  channel       text not null check (channel in ('email','text')),
  sent_to       text not null,
  wording       text not null,
  source        text not null,
  page          text not null default '',
  agreed_at     timestamptz not null default now(),
  unique (signup_id, channel, sent_to, wording)
);

-- Rate limits. `who` is a keyed hash, never an address. Emptied after a day.
create table if not exists public.launch_waitlist_hits (
  who           text not null,
  at            timestamptz not null default now()
);
create index if not exists launch_waitlist_hits_who_at on public.launch_waitlist_hits (who, at);

alter table public.launch_waitlist          enable row level security;
alter table public.launch_waitlist_consents enable row level security;
alter table public.launch_waitlist_hits     enable row level security;
revoke all on public.launch_waitlist, public.launch_waitlist_consents, public.launch_waitlist_hits from public, anon, authenticated;
grant all on public.launch_waitlist, public.launch_waitlist_consents, public.launch_waitlist_hits to service_role;

-- True when this caller may go on. 20 an hour from one connection (a whole
-- service can share one Wi-Fi), 500 an hour in all.
create or replace function public.launch_waitlist_allow(p_who text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare mine int; everyone int;
begin
  delete from public.launch_waitlist_hits where at < now() - interval '1 day';
  select count(*) filter (where who = p_who), count(*) into mine, everyone
    from public.launch_waitlist_hits where at > now() - interval '1 hour';
  if mine >= 20 or everyone >= 500 then return false; end if;
  insert into public.launch_waitlist_hits (who) values (p_who);
  return true;
end $$;

-- One person, one row, however many times they send the form.
create or replace function public.launch_waitlist_join(
  p_first_name text, p_email text, p_phone text, p_reason text, p_source text, p_page text,
  p_email_wording text, p_text_wording text
) returns void language plpgsql security invoker set search_path = '' as $$
declare v_id uuid;
begin
  if p_email_wording is null and p_text_wording is null then raise exception 'no consent'; end if;
  if (p_text_wording is null) <> (p_phone is null) then raise exception 'a text needs a number and a yes'; end if;
  insert into public.launch_waitlist as w (first_name, email, phone, reason, source, page)
    values (p_first_name, p_email, p_phone, p_reason, p_source, p_page)
    on conflict (email) do update set
      first_name = excluded.first_name,
      phone      = coalesce(excluded.phone, w.phone),
      reason     = coalesce(excluded.reason, w.reason),
      updated_at = now()            -- source and page stay as first recorded
    returning id into v_id;
  if p_email_wording is not null then
    insert into public.launch_waitlist_consents (signup_id, channel, sent_to, wording, source, page)
      values (v_id, 'email', p_email, p_email_wording, p_source, p_page) on conflict do nothing;
  end if;
  if p_text_wording is not null then
    insert into public.launch_waitlist_consents (signup_id, channel, sent_to, wording, source, page)
      values (v_id, 'text', p_phone, p_text_wording, p_source, p_page) on conflict do nothing;
  end if;
end $$;

-- Leaving deletes the person's row and every line of consent with it.
create or replace function public.launch_waitlist_leave(p_email text)
returns void language sql security invoker set search_path = '' as $$
  delete from public.launch_waitlist where email = p_email;
$$;

revoke all on function public.launch_waitlist_allow(text) from public, anon, authenticated;
revoke all on function public.launch_waitlist_join(text,text,text,text,text,text,text,text) from public, anon, authenticated;
revoke all on function public.launch_waitlist_leave(text) from public, anon, authenticated;
grant execute on function public.launch_waitlist_allow(text) to service_role;
grant execute on function public.launch_waitlist_join(text,text,text,text,text,text,text,text) to service_role;
grant execute on function public.launch_waitlist_leave(text) to service_role;

-- The list to export:  select * from launch_waitlist_export;
-- may_email / may_text are true only for the address or number on the row now.
-- A name that a spreadsheet would run as a formula gets a leading apostrophe.
create or replace view public.launch_waitlist_export with (security_invoker = true) as
select
  case when w.first_name ~ '^[=+@\-\t\r]' then '''' || w.first_name else w.first_name end as first_name,
  case when w.email      ~ '^[=+@\-\t\r]' then '''' || w.email      else w.email      end as email,
  e.id is not null as may_email,
  case when t.id is not null then '''' || w.phone end as mobile,
  t.id is not null as may_text,
  w.reason, w.source, w.page, w.created_at as joined_at,
  e.wording as email_wording, e.agreed_at as email_agreed_at,
  t.wording as text_wording,  t.agreed_at as text_agreed_at
from public.launch_waitlist w
left join lateral (select * from public.launch_waitlist_consents c
  where c.signup_id = w.id and c.channel = 'email' and c.sent_to = w.email order by c.agreed_at desc limit 1) e on true
left join lateral (select * from public.launch_waitlist_consents c
  where c.signup_id = w.id and c.channel = 'text' and c.sent_to = w.phone order by c.agreed_at desc limit 1) t on true
order by w.created_at;
revoke all on public.launch_waitlist_export from public, anon, authenticated;
grant select on public.launch_waitlist_export to service_role;
