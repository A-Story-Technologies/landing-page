# What changed on astoryapp.com, 30 December 2026

The site now says one thing: A Story is coming soon to the App Store, and you can join the waitlist.

- **Before:** tag `website-full-2026-12-29` and branch `website-full-launch`, commit 6c256a7, Amplify job 26. Pictures of every page are in `docs/website-2026-12-29/`.
- **After:** branch `waitlist`, merged to `main` on 30 December.  It starts from `claude/site-better` (26 December), which adds the December app screens and takes out claims we could not prove. Daniel had not yet approved that branch, so please look at it as well.

## Page by page

| Page | It said | It says now | Why | Before the old part returns |
|---|---|---|---|---|
| Every page | “Get the iPhone app”; calls “in a private beta” | “Join the waitlist”; “Coming soon to the App Store.” | Nobody can download it yet | Apple’s page for the app opens. Then set `APP_IN_STORE` to true and `START_HREF` to that page, in `src/lib/app.ts` |
| Home `/` | “Every life holds a story worth keeping.” and the long tour | What it is, who it is for, three steps, the everyday, one sample, privacy, waitlist | Shorter, each idea once. “In their own voice” is gone until playback is checked on a phone | Long’s check that a parent’s own voice plays back |
| Waitlist `/waitlist` | It did not exist | The form, and four doors for people already with us | The one action | Keep it until release day |
| `/get-the-app` | The invite form | Sends people to `/waitlist` | Old links keep working | Release day |
| Leave `/waitlist/leave` | It did not exist | Type your email and you are off the list | A way out | Keep it while the list exists |
| `/still-time` | It did not exist | Three questions to ask, then the form | For guests of a memorial. Linked from nowhere, kept out of search | A funeral home’s written yes, before any link to it |
| Pricing `/pricing` | “Free for the family. Plans for the calls.” with plans | “Planned prices. Nothing is on sale yet.” Four prices, no buttons to buy | Nothing can be bought | Buying works in the app, and each thing a plan includes has been seen working |
| How it works | “By invite”, “Print it at home, free” | Coming soon on iPhone; the book is a PDF | True today | Printing: a print company is set up and ordering is open |
| For families | A $79 one-time plan as the gift | Join the waitlist, set it up, choose a time | There is no gift to buy | Gifts can be bought and redeemed |
| Your own story | “What Free includes” | What the first version is planned to include | It is not out yet | Release day |
| Questions | Prices, private beta | Nothing on sale; “When will it be ready?” with no date | No date to promise | Release day |
| Care communities, Organizations | “Now in a private beta”; data stored in the United States | Coming soon; data stored in Mumbai, India, and processed in the United States | The app’s database is in Mumbai (Supabase, ap-south-1), seen 30 December | The database moves to the United States |
| Menu, home, footer | “For organizations”, “An organization”, two footer links | Two menu items; one footer line, “For an organization? Write to us” | One audience at a time: families first. Both pages still open by address, but are out of the sitemap and marked noindex | We are ready to serve organizations. Then one short page for that one kind of customer: take `hidden` off in `src/lib/sitePages.json` and add the link in `src/lib/nav.ts` |
| Privacy | No waitlist; storage in the United States | A waitlist section; storage in Mumbai | It has to match what we do | The database moves |
| Terms | Plans, the $1 and $29 places | Free in this version, no purchases | Already on `main` before tonight, now published | Plans go on sale |
| Sample books | “By invite”, printed editions from $39 | Join the waitlist; the book is a PDF | Nothing printed is on sale | Print ordering opens |
| Contact, Compare, Programs, Guides, Our story | Private beta | Coming soon | Same | Release day |

Sign in, invitation links, “Asked to tell your story”, Contact and the demo form work as before. Every old address still opens.

## Where the claims come from

| Claim | Source |
|---|---|
| Five minutes of calls a day | App repo, `DAILY_CALL_MINUTES = 5` |
| Three guided questions a day, five photos a week, PDF of the book | App Store text in the app repo, `docs/APP-STORE-TEXT.md` |
| Planned prices $119, $229, $79, $19.99 | `website-full-launch:src/lib/pricing.ts` |
| Data in Mumbai | Supabase dashboard, project region |

Not changed tonight: the app’s own privacy text. If it also says the United States, it needs the same correction.
