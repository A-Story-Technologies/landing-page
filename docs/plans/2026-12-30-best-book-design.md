# Carolyn’s book should show her life in photographs and full stories

30 December 2026 · Internal · Approved by Daniel on 30 December 2026 · Follows [the review](2026-12-30-best-book-review.md)

**Ask (verbatim):** “actually review the book we have on the website. Design the best version for it, and also find realistic problems from our product to that book, feel like a lot is still missing.” Then, with a video of a book: “Check on this kind of quality”.

**The answer.** The book in the video is *Ăn: To Eat* by Helene and Jacqueline An (Running Press, 2016). It feels rich because a photograph or a full page of story meets you at every turn. Ours has 4 photographs and many half-empty pages. We should keep our linen and typeface, and rebuild Carolyn’s book around large photographs and whole stories.

![Today’s spread, then five proposed spreads](../../qa/best-book/design-spreads.jpg)

*Top left: the live sample. The other five are a first drawing, using Carolyn’s existing words. The lake, dough and mixing-bowl photographs are stand-ins from our approved library.*

## Six things that book does, and what ours does

| *Ăn: To Eat* | Our sample today | The new Carolyn |
|---|---|---|
| Opens on one old street photograph across both pages, with no words | Opens on type | One photograph of her place across both pages, no words |
| A chapter opens on a full dark page with one word | Cream page, large blue number, label, list | Full-page photograph with the chapter’s name |
| The daughter’s essay starts with a larger, indented paragraph, then smaller text in columns | Same small size throughout; some last lines spill onto an empty page | Same idea in our typeface; every story ends on its own page or spread |
| Recipes sit beside a full-page photograph | Recipe card, no photograph | Recipe beside a full-page photograph |
| Four family photographs, old and new, fill one page | One small photograph at a time | One page of family photographs across the years |
| Titles, dates and captions are quiet | Date, “asked by”, scene line, highlight, bar and code on one story | Title and date. The code moves to the end of each chapter |

**What we leave alone.** Its black cover, lowercase modern lettering and green pattern belong to that book. Ours stays linen, cream paper and EB Garamond. We copy none of its words, photographs or artwork.

## Goal
A visitor turns ten pages of Carolyn’s book and feels they know her, and wants the same for their own parent.

## Not doing
- Tom, which gets its own session.
- App or server code. The gaps go to the app team as a list.
- “We asked”, lesson boxes or stats. “What Carolyn learned” goes too, because the app cannot make it.
- Publishing, or anything outside the samples files.

## Acceptance criteria
1. Carolyn has at least 20 memories, the app’s own mark for a book (12 today), and at least 5,000 of her own words (1,889 today).
2. She has at least 20 photographs (4 today), covering parents, childhood, wedding, work and the present day.
3. No story leaves fewer than 60 words alone on a page, and no two pages in a row lack both a photograph and a full story.
4. Chapters go from 8 to 5 or 6, each with at least 3 memories.
5. No sentence longer than six words appears twice, except on the cover.
6. At 390 px wide, story text is at least 16 px without an extra tap, and photographs fill the width.
7. At 1440 px wide, nothing overflows and page numbers match the contents.
8. The book is clearly labelled as a sample with AI-made photographs.
9. Every page type is marked “the app can print this today” or “the app must learn this”.
10. Daniel approves the before and after pictures.

## Tasks
- [x] 1. Write the new memories: school, sister Anne, money, friends, faith, ordinary days, a quarrel left unresolved. Files: `public/samples/books/carolyn.js`. Done when criteria 1, 4 and 5 pass.
- [ ] 2. (Places and objects done; faces waiting, see 2026-12-30-carolyn-photographs.md) Gather the photographs and show Daniel one contact sheet before they go in. Done when Daniel says yes to the faces.
- [x] 3. Build the page types above. Files: `public/samples/index.html`. Done when Raymond and Tom still pass their checks unchanged.
- [x] 4. Lay out Carolyn on a laptop. Done when criteria 3 and 7 pass.
- [x] 5. Make the phone version its own design: one column, one photograph or story at a time. Done when criterion 6 passes.
- [x] 6. Add criteria 1 and 3 to 6 to the two samples checks, so they run every time.
- [x] 7. Before and after pictures, laptop and phone, and the list for the app team.

## Built on 30 December 2026, without faces
Daniel has no pictures of people to give, so the book is built with 35 photographs of places and objects. Faces can replace any of them later: change one line in `carolyn.js`.

![Laptop, before and after](../../qa/best-book/before-after-laptop.jpg)
![Phone, before and after](../../qa/best-book/before-after-phone.jpg)

| Criterion | Result, passed only locally |
|---|---|
| 1, 4, 5 | Pass: 24 memories, 5,013 words, 6 chapters, no repeated sentence |
| 2 | **Partly:** 35 photographs, none of people |
| 3, 6, 7 | Pass at 1280 and 390 px; looked at by eye at 1440 |
| 8 | Pass: colophon on laptop, title page on phone |
| 9 | Pass: table below |
| 10 | Pass: Daniel approved Carolyn’s book on 30 December 2026 |

Three changes from the plan. Chapter photographs cross both pages. The listening code sits under its own story, because a page of codes would break the pattern of story and photograph. There is no page of family photographs until there are faces.

The four undocumented photographs are out of the new book and its cover.

## Raymond’s book now matches Carolyn’s, and Daniel approved it
Built on 31 December 2026 (UTC). Raymond went from 13 stories to 23, with 5,241 of his own words in 6 chapters. All 35 photographs are AI-made pictures of places and objects.

![Raymond, laptop, before and after](../../qa/best-book/raymond-before-after-laptop.jpg)
![Raymond, phone, before and after](../../qa/best-book/raymond-before-after-phone.jpg)

| Check | Result, passed only locally |
|---|---|
| Data check, all three books | Pass |
| Overflow check, all three books | Pass; Carolyn’s and Tom’s book files are unchanged |
| Every laptop spread at 1440 px, every phone screen at 390 px | Looked at by eye |
| Daniel’s yes | Approved on 30 December 2026; publishing not yet approved |

- **Ledger page.** `full.js` now sets a ledger as a table facing its photograph. The drawn cover needed no change.
- **Shared change.** The code on the last phone screen is now centred, in Carolyn’s book too.
- **Older stories.** Several were trimmed to fit one page, and lines in the “not X, it’s Y” pattern were reworded.
- **Draft number.** March 9, 1951 drew 278 and the highest number called was 125 (Selective Service, sss.gov).

## Verification
| # | Check | Where it runs | Evidence |
|---|---|---|---|
| 1, 4, 5 | `node scripts/qa/samples-check-data.mjs public/samples/books/carolyn.js`, extended in task 6 | Local | Script output |
| 2, 8 | Count in the data file; look at the page | Local | Contact sheet |
| 3, 6, 7 | `node scripts/qa/samples-overflow.mjs <url>`, extended in task 6 | Local, 1440 and 390 px | Script output, pictures |
| 9 | Compare with `legacyBook.js` | App code, read only | Table in this plan |
| 10 | Daniel looks | Laptop and phone | Daniel’s yes |

The real target is astoryapp.com. Until Daniel approves publishing, results are “passed only locally”.

## What the app would have to learn
| Page | Today |
|---|---|
| Title, dedication, contents, little questions, people | Yes, the app can print these; its contents have no page numbers |
| A letter from the teller | Not found in the app’s book code |
| One story on one page, with its size chosen to fit | No |
| Whole photograph on its own page | Small, or cropped to a strip when there are two |
| Photograph across two pages | No |
| Captions and page numbers | No |
| A page of family photographs | No |
| Larger first paragraph, two columns | No |
| Recipe page | No; a photograph of the card comes close |

The first row matters most: large, uncropped photographs would lift every real family’s book.

## Claims that need a source
- “Laid out the way yours will be” is live and not yet true. Daniel decides whether to change it now.
- Carolyn is fictional. New dates and ages must agree with her birth year; the data check covers this.

## Risks
- **Faces that do not match.** Four photographs of Carolyn exist. New ones must look like the same person at each age. Task 2 stops for Daniel’s yes.
- **Photographs too small.** The beach pictures are 371 and 440 px wide, too small for a full page on a good screen. A printed page 8.5 in wide needs about 2,550 px at 300 dots per inch. We need larger originals or replacements.
- **A better sample widens the gap with the app.** The page-type list in criterion 9 keeps it honest.

## Assumptions
- Carolyn goes first.
- **Photographs.** Places, hands and objects come from our approved library. Her family needs new AI-made pictures, which `docs/photo-library.md` forbids today, so **approving this plan approves that one exception**. A real family’s photographs, with permission, would be better still.
- The video shows about a dozen pages clearly. The rest is flicked through, so this plan learns from layout and rhythm, not from reading the text.

## Sources
Daniel’s video (33 seconds, 30 December 2026). Publisher and year: Internet Archive catalogue record. Word, page and photograph counts: `public/samples/books/carolyn.js` and the review.

## Next steps
| What | Who | When |
|---|---|---|
| Say yes or no to publishing Carolyn, and to the line “laid out the way yours will be” | Daniel | Next |
| Say yes or no to publishing Raymond | Daniel | Next |
| Tom in the same design, in a fresh session | New session | After Raymond is approved |
| Photographs of people for Carolyn, if a source is found | Daniel | Open |

## Tom: how to repeat this
1. Add `standard: "full"` to the book’s data file. The checks then hold it to criteria 1 to 6.
2. Write the missing stories: Tom has 12 and needs at least 20, with at least 5,000 of his own words, in 5 or 6 chapters.
3. Show Daniel the photograph sheet before laying the book out. Every story, chapter and closing page needs one photograph, about 35 in all. Places and objects only.
4. `public/samples/full.js` lays out the book. It handles recipes, ledgers and drawn covers. Check Tom’s own object pages (letter, calendar).
5. Run both samples checks and look at every spread, laptop and phone.
6. Show before and after, and stop for Daniel’s yes.
