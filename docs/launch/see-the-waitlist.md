# See the waitlist, or save it as a spreadsheet

1. Open the [SQL editor](https://supabase.com/dashboard/project/naxvjujewggrwflkvvzc/sql/new) of the app’s Supabase project.
2. Paste this and press Run:

```sql
select * from launch_waitlist_export limit 100000;
```

3. To save it, press **Export**, then **Download CSV**.

Email only people with `may_email` true, and text only people with `may_text` true. Keep the file private, and delete it when you are done.

To take one person off by hand, use https://astoryapp.com/waitlist/leave/.

How it works: `supabase/launch-waitlist.sql` (tables), `supabase/functions/waitlist` (the only way in), `supabase/launch-waitlist-undo.sql` (removes all of it, including everyone on the list).
