# The sample is a fine short book, and the app cannot make it yet

30 December 2026 · Internal · For Daniel · Step 1 and 2 of 4. The design waits for Daniel’s reference book.

**The answer.** The three samples are well written and carefully set, but each is thin: 1,900 to 2,900 of the person’s own words over 56 to 58 pages. They also promise something the app does not deliver. The page says “laid out the way yours will be”. The same words through the app’s print code come out plainer, and an ordinary unedited call comes out as a raw transcript under a chapter called “More stories”.

“The book on the website” is read here as the sample books at /samples: Carolyn Bennett, Raymond Ortiz and Thomas Kessler. All three are fictional.

![Sample, the app’s version of the same words, and a simulated call](../../qa/best-book/sample-vs-app.jpg)

*Left: the live sample. Middle: the same words and photos through the app’s real print code. Right: a call written for this test, with a summary in the shape the server’s prompt asks for. No real family’s data and no AI model was used.*

## 1. As a book: strong lines, too little life

### What to keep
- The small true things: the umbrella, the crooked R, the caliper, the raw turkey in a laundry basket.
- Family members who disagree (“It was eighteen pounds”). These are the liveliest pages.
- The quiet type, the linen covers and the recipe card and ledger.

### What is weak, worst first

| # | Weakness | Where to see it |
|---|---|---|
| 1 | **There is not enough of the person.** Carolyn has 1,889 words in 12 memories; the shortest is 60 words. School, siblings, faith, money, friends and ordinary days are a line or absent. | Word counts from `public/samples/books/*.js` |
| 2 | **Few photographs.** Carolyn 4, Raymond 3, Tom none. No parents, childhood, wedding or present-day face in any book. | Colophons; contact sheets |
| 3 | **Empty pages set the pace.** Carolyn has 8 chapters, 7 holding a single memory, each behind a full opener page. Many pages then hold two to six lines. | Carolyn pp. 9, 11, 12, 19, 28, 35, 42 |
| 4 | **Three people sound like one writer.** Most memories finish on a polished saying, and little is left unresolved. | “The first day is a party and the second day is the truth”; “It was a trap with a nice paint job” |
| 5 | **The best lines are used up.** The same sentence can appear in the memory, the epigraph, “What Carolyn learned”, the people pages and the back cover. | Umbrella; kitchen table |
| 6 | **The recording shows through.** The italic lines describe the call (“the first of the eleven conversations”) when the reader wants the place and time. | Under almost every title |
| 7 | **Little questions look like an app.** White rounded cards, slightly tilted, in the middle of a book. | Carolyn pp. 38–39; Tom pp. 12–13 |
| 8 | **On a phone the page is too small to read.** Body text is 8.6 px and the “asked by” line 4.9 px. “Read in large type” solves it, but as a second step. | Measured at 390 px |

`sample-books-v3` (3 Nov) is not newer overall. It has a good “life in short” page and family tree, but it lacks Raymond’s last rewrite and photos.

## 2. From call to print: the gaps, ranked

Rank weighs how often it will happen against how much it hurts the book. Likelihood is a judgement from the code; there are no usage numbers behind it. “Ran” means it was reproduced with the app’s code on this computer. Paths are in `phone-app` unless marked AI.

### The app makes it, but badly

| # | What the family gets | Evidence | Likely | Hurt | Smallest fix |
|---|---|---|---|---|---|
| 1 | **A transcript instead of a story.** “Oh. Um, yeast.” “Yes. All of us.” Answers lose their question; repeats and false starts stay. | Ran. AI `prompts.py` rule 10 asks for exact words; `quoteText.js` cleans only some fillers | Every unedited call | High | Offer a light edit that only removes and joins her words, shown beside the original, kept only when a person approves |
| 2 | **One chapter called “More stories”.** The server never returns a chapter. | Ran. AI `prompts.py` rule 8; `callSummary.js` `draftFromSummary` | Every free call nobody files | High | Ask the server for a chapter from the app’s list; let the family confirm it |
| 3 | **False dates.** “Sixty six?” prints as “1966-01-01 · aged 6”. | Ran. AI `prompts.py` rule 12; `legacyBook.js` `datelineFor` | Every call where only a year or month is known | High | Keep how exact the date is; print “1966” or “June 1982” |
| 4 | **“A Story asked: …” printed inside her words** when the summary failed. | Ran. `callSummary.js` `buildDrafts` | When the server is down or slow and no later summary lands | High | Leave our turns out of the printed text |
| 5 | **Calls nobody has read go into the book.** | Ran. `callAutoKeep.js:136` saves `reviewed: false`; neither the book nor `preflight.js` checks it | Common | High | List unread memories before a book can be approved |
| 6 | **Faces cropped.** Two photos in one memory become 42 mm strips with heads cut off. | Ran, see `qa/best-book/app-photos-cropped.jpg`. `legacyBook.js:1476` | Any memory with two or more photos | High | Show the whole photo; stack them |
| 7 | **Names misheard.** The live call is not given the family’s names. | AI `app.py` `realtime_session_body` sends model and language only. Not tested with audio | Likely with unusual names | High | Send the tree’s names and places as hints; flag unknown names at review |
| 8 | **Several stories fused under one title and date** when the summary arrives late. | `callSummaryLater.js:67` `fieldsFromSummary` | Sometimes | Medium | Keep them as separate memories |
| 9 | **Two people “remember it too” even when they disagree**, and the note numbers can land mid-phrase (“two-pound¹ turkey²³”). | Ran. `legacyBook.js:290` | Whenever relatives add versions | Medium | Allow “remembers it differently”; put the marks at the end of a sentence |
| 10 | **Ages can be a year out.** The app has only a birth year: Carolyn is 28 in the sample, 29 in the app. | Ran. `timeline.js:128` | Often | Low | Use the birthday when known; otherwise print the year alone |
| 11 | **Too few memories to fill a book.** The app’s own mark for a book is 20 memories. The samples have 12 or 13. | `bookProgress.js:17`; Carolyn’s words made 24 pages, exactly Lulu’s minimum | Most new families | High | Say what is missing by part of life, and ask for that next |

### The sample shows it, and the app cannot make it

| # | In the sample | In the app today | Smallest honest fix |
|---|---|---|---|
| 12 | Page numbers and running heads | None. The contents list shows how many memories a chapter has, which reads as a page number | Number pages after the PDF is made; until then remove the counts |
| 13 | Photo captions | None. A photo is stored as a link with no words | Add one caption field |
| 14 | A code beside each recorded memory | One code per chapter when the reading link is on | Show chapter codes in the sample |
| 15 | “What Carolyn learned” | Switched off on phones (`serverFeatures.js:71`) | Cut it from the sample |
| 16 | Letter, recipe card, ledger, calendar | No such page | A photo of the real object with a caption gives most of this |
| 17 | Scene line under the title | A field exists for a summary; calls do not fill it | Cut it, or use a place and date |
| 18 | Square book, EB Garamond, drop caps | 6 × 9 in, Georgia | Put the brand typeface into the print file; choose one size |

### Print is not ready, and the app rightly says so
Ordering is off (`printLaunch.js:11`). Some printer product codes are still placeholders, and several page limits are marked as assumptions in the code. I found no record of a physical proof, or of a printed code playing a parent’s voice on a real phone.

### What already works
The summary never replaces her words. Private memories stay out, and the storyteller’s “Not for the book” holds. Relatives’ words print only once approved. Life in short, the tree and the people pages are built.

## 3. What I would do next

1. Send the first six app fixes to the app team. They change the book more than any new design would.
2. Make the best sample from pages the app can print, plus a short named list of pages the app must learn.
3. Change “laid out the way yours will be” until that is true. This is live copy, so it needs Daniel’s decision.

| Decision or step | Who | When |
|---|---|---|
| Send the reference book (title, link, PDF or phone photos of 6 to 10 spreads) | Daniel | Next |
| Say which sample to make excellent first. I suggest Carolyn: she has the most photos of the three | Daniel | With the book |
| Study the book, then write the design plan for approval | This session | After it arrives |

## What was and was not checked
- Passed locally: `samples-check-data.mjs` on all three books and `samples-overflow.mjs` on all three, at laptop and phone size.
- The app’s pages were printed with Chromium. An iPhone uses a different engine, so line and page breaks will differ.
- App code read at `phone-app` `bd1fbc72`; AI server from its local checkout. What is deployed was not checked.
