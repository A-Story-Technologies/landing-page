-- Takes out everything launch-waitlist.sql added. This deletes the waitlist:
-- export it first (select * from launch_waitlist_export).
drop view if exists public.launch_waitlist_export;
drop function if exists public.launch_waitlist_allow(text);
drop function if exists public.launch_waitlist_join(text,text,text,text,text,text,text,text);
drop function if exists public.launch_waitlist_leave(text);
drop table if exists public.launch_waitlist_consents, public.launch_waitlist_hits, public.launch_waitlist;
