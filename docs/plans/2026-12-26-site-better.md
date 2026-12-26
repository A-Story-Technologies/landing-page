# The site will show the app, say what is true, and ask for one thing

*26 December 2026 · Claude for Daniel · branch `claude/site-better`, from `origin/main` b0e98e0 · local only*

**Approval:** Daniel, 26 Dec: “you have full permission tonight -> start reviewing deeply everything and propose a local new website for me to compare and reflect”. That covers building it here. Pushing, merging and publishing still need a separate yes.

## Problems, ranked by what they cost

“Live” is astoryapp.com, last published 7 November. “Main” is what would go live next. Pictures are in `qa/site-better/evidence/`.

| # | Problem | Who it loses | Where | Evidence |
|---|---|---|---|---|
| 1 | The home page never shows the app: 8.9 laptop screens, 10.7 phone screens, no app screen among them | YC partner, buyer | Live, main | `home-laptop-full.jpg`, `home-phone-full.jpg` |
| 2 | The button says “Get the iPhone app”, but the app is not in the App Store (Apple’s lookup for 6787438875 returned 0 results on 26 Dec). It opens a form asking for an invite | Everyone | Live, main | `live-pricing-and-get-the-app.jpg` |
| 3 | The live site sells four plans ($19.99 a month to $229 a year) and six book editions up to $499. The app is free, sells nothing, and has printed orders switched off | Buyer, Apple’s reviewer | Live | live `/pricing/`; app `printLaunch.js` |
| 4 | Main promised every question, unlimited photos and 150 minutes a month. The app gives 3 questions a day, 5 photos a week and 5 minutes a day | Buyer | Main | app `docs/APP-STORE-TEXT.md`, `firstCall.js`. **Fixed** |
| 5 | The strongest thing in the app, the parent’s own voice, is called “in development”. The December app keeps and plays it | Buyer, YC partner | Live, main | `HowItWorks.tsx`; app `MemoryScreen.js` `ClipList` |
| 6 | Screens and film show the November app, so the site and the product look like two companies | YC partner | Live, main | `app-on-site-november.jpg` beside `app-december.jpg` |
| 7 | A group call for four phones is offered. The app ships with it off | Buyer | Live, main | app `serverFeatures.js`, `familyCall: false`. **Fixed** |
| 8 | Every family photograph is AI-made, and the only notice is inside a closed fold in the footer | Careful visitor | Live, main | `Footer.tsx` “About the examples” |
| 9 | No real person appears on the home page: not a founder, not a family | Everyone | Live, main | home page |
| 10 | The first line is a feeling. What the company is comes second, in smaller type | YC partner | Live, main | `home-first.jpg` |
| 11 | An invite request writes a database row and, in this repo, alerts nobody. Ten people asked and got no invite until the 24 December apology | Buyer | Live, main | `lib/leads.ts`; memory `paid-customers-promises` |
| 12 | Shared links show a different brand: other fonts, a teal logo, the label “HOME”, and “send the link” for a feature that is off | Anyone sent a link | Live, main | `share-cards.jpg` |
| 13 | How it works is 14.5 phone screens and explains the same call three times | Buyer | Live, main | `how-it-works-full.jpg` |
| 14 | Questions still answered “What happens if I cancel?” for plans that no longer exist | Buyer | Main | `faqData.ts`. **Fixed** |
| 15 | On a slow phone the largest item is often the linen texture; Our story takes 6.7 s | Phone visitor | Live | `speed-axe.mjs` |

**What is already good:** no broken pages, no sideways scroll, no automatic accessibility failures (axe, six live pages), every page has its own title and address.

## Goal

A stranger knows in ten seconds what A Story is, sees the real app, and can ask for an invite, with nothing on the page the app does not do.

## Pass or fail

1. The first screen at 1440 and 390 px says “AI biographer”, shows the app, says it is free and by invite, and has one main button.
2. Home is at most 7 laptop screens and 9 phone screens.
3. How it works is at most 9 phone screens.
4. Every app picture is from the December set. No November screen and no old film is reachable from any page.
5. No page contains: 150 minutes, a plan price, “four phones”, “in development”, “Get the iPhone app”.
6. The AI-made photographs are labelled in plain sight on the home page.
7. Both founders appear on the home page, with facts already on Our story.
8. The film has a reserved place that shows nothing until the new film is approved.
9. `npm run check` passes; no sideways scroll; no axe failure on any page at 390 and 1440 px.
10. A fresh reviewer who has not read this plan scores home at 8 or more as buyer, YC partner and careful visitor.

## Tasks

- [x] 1. Wrong facts (problems 4, 7, 14), with the legal text from `policy-dec-25`.
- [x] 2. December app screens into `public/app-dec/`, with their source written down.
- [x] 3. Home: first screen, one call shown in three real screens, the everyday, the family, the book, the founders, where A Story is today.
- [x] 4. How it works: six steps on December screens, one sample call, no old film.
- [x] 5. One switch, `APP_IN_STORE`, that turns “Ask for an invite” into “Get the iPhone app” on release day.
- [x] 6. Invite page, Free page, Families, Questions and organization pages follow the same facts.
- [x] 7. Share cards in the site’s own type.
- [ ] 8. Speed: the linen no longer holds up the first view.
- [x] 9. Checks, fresh reviewer, fixes, side-by-side page.

## Result, 26 December 2026 (local only)

| # | Pass or fail | Result |
|---|---|---|
| 1 | First screen says what, shows the app, free, by invite, one button | Pass |
| 2 | Home at most 7 laptop and 9 phone screens | **Miss: 7.9 laptop** (was 8.9), 9.1 phone (was 10.7) |
| 3 | How it works at most 9 phone screens | Pass: 7.4 (was 14.5) |
| 4, 5 | No November screen, old film or old claim in any built page | Pass (text search of `dist`) |
| 6, 7, 8 | Photographs labelled, founders shown, film place reserved | Pass (`FILM_READY` in `src/lib/film.ts`) |
| 9 | `npm run check`, no sideways scroll, axe | Pass; axe clean on 40 of 40 page views (`qa/site-better/axe-all.mjs`) |
| 10 | Fresh reviewer, home at 8 or more from all three | **Miss.** First review: buyer 8, YC partner 7, careful visitor 7. Second reviewer, after the fixes: 8, 7.5, 7; their findings were then fixed and not scored again. The partner’s point: no real family shown yet |

Task 8 is half done. On a slow phone the words are readable at about 2.5 s, but the browser still counts the linen as the largest item at 6.2 s on the invite page and 7.8 s on Our story.

A fault found on the way: on a slow phone the home words vanished after about 8 s and replayed their entrance. They now stay still (`alreadyRead` in `src/lib/scrollMotion.ts`).

Old test that no longer fits: `qa/tester-1107/steps.mjs` looks for sections this plan removed. `promises.mjs` still passes.

## Not in this plan

Prices, new promises, customer quotes, a funeral home page, any change to the app, and publishing.

## Waiting on others

| Who | What |
|---|---|
| Bao | The AWS role; nothing can be published without it |
| Film session | The new film |
| Mason | Real families’ words (28 Dec to 3 Jan) |
| Long | One phone check that a parent’s voice plays back, before the voice line is published |
| Daniel | Funeral homes are the Q1 sales bet and the site does not mention them: add a page or keep it private? Who answers invite requests, and how fast? Are the founder titles right? |
