# G3–G8 Typography Plan: one full train every day

Written by Claude for Peter on 2027-01-01 (Taipei time). Peter approved it the same evening (section 8). Late that evening he named the writers: Codex is the main night writer and Claude is the second writer.

**Goal:** at least 40 pages counted per day, every day, across Grades 3–8. The plan is sized for 80 per day so that 40 is the floor, not the hope.

**Short answer:** Peter is right. The same pages are being checked many times over, and most of the daily time does not depend on how many pages are added. The fix is to run one large batch (a "train") each night and to stop re-doing work for pages that did not change.

---

## 1. Where things stand tonight

| | Grades 3–5 | Grades 6–8 | Total |
|---|---:|---:|---:|
| Active lesson pages | 1,751 | 2,282 | 4,033 |
| Counted as implemented (formal ledger) | 476 | 0 (no ledger yet) | 476 |
| Built and checked as a candidate, waiting to be counted | 714 | 1,783 | 2,497 |
| No candidate yet | 561 | 499 | 1,060 |
| Full technical check passed | 0 | 0 | 0 |
| Human review passed | 0 | 0 | 0 |

Sources: `work/typography-g38-20261229/LESSONS.md` and `queue.json` (snapshot 2027-01-01 18:25), and the Grades 3–5 ledger in the counting checkout.

Two things stand out.

1. **Writing pages is not the slow part.** In three days (Dec 29 to Jan 1) the candidate work produced 714 Grade 3–5 pages and 1,783 Grade 6–8 pages. In the same three days the formal count moved by 22.
2. **The formal count has averaged 19 pages a day** since Dec 20 (226 to 476 in 13 days). The best day was 55.

## 2. Why it is slow (measured)

These numbers come from the counting log and the batch receipts for v838 to v865.

| # | What costs the time | Measured | Depends on the number of new pages? |
|---|---|---|---|
| 1 | **Counting step re-checks every earlier counted page.** The same earlier records are read in six places: eligibility, record preparation, relations, write check, full recount, final check. | 4 to 6 hours per batch. It took 3 h 55 m even for a one-page batch (v855). | No. It grows with the total: the recount alone went from 62 min at 388 pages to 96 min at 476. |
| 2 | **Small batches.** Of 21 counted batches, 12 added 9 pages or fewer. v865 is 4 pages. | Each one pays the full cost of row 1, plus a build. | No |
| 3 | **Stops and handoffs.** | About 71 of the last 139.5 hours had no work between a stop and a resume. Five stops killed a long job mid-run (one lost 82 minutes). Seven handoff folders in seven days. | No |
| 4 | **Rehearsals repeat the real run.** Pages are fully tested on a test copy, then tested again on the real build. | v862: three full rehearsals, about 6 h 20 m. v864: four rehearsal rounds. | Partly |
| 5 | **Old pages re-tested in the browser.** | v862: 26 of 52 tested pages were already counted (71 of 120 page-minutes). v861: 35 of 66. | No |
| 6 | **Browser start/stop and build re-check around every small group.** | v862: 130 of 250 minutes (52%). The whole build (75,018 files) was re-read before and after each two-page group. | No |
| 7 | **Waiting in the shared queue** (one browser, one heavy job, 10-minute turns). | About 95 min (v863) and 112 min (v864) per batch. Long jobs were suspended 8 to 11 times each. | No |
| 8 | **Build failures.** | v864 needed 9 build attempts (memory limit). v863 needed 3. | No |
| 9 | **Two procedures for the same pages.** The candidate track and the formal track each prepare, build and check a page with different tools. | 714 Grade 3–5 pages have been through the first and must still go through the second. | Yes |
| 10 | **One-off scripts.** The shared work folder holds about 4,300 code files. At least 517 carry a page or version number (for example `course-receiver-2` to `-17`). | Not timed. | Yes |

What actually scales with pages is small: **testing one new page in four views takes about 2 minutes of browser time** (v862: 96 views in 46.5 minutes; v863: 172 views in 95 minutes including overhead).

So the arithmetic is simple. A batch costs roughly 10 to 12 fixed hours plus 2 minutes per page. Four pages cost about 10 hours. Eighty pages cost about 13.

**Proof that 40 a day is reachable with today's tools:** v863 counted 42 pages in about 13 hours of working time. One such batch every day, with no stops in the middle, is already 42 a day.

## 3. The new way of working

### Rule 1. One train a day, and it leaves full

- A **train** is one batch: one install, one build, one browser session, one review, one counting step.
- **One train every night.** Never more than one counting step per day, because that step is the fixed cost.
- **Minimum load: 40 new pages. Normal load: the cap** (50 today, 100 after step L2-1 below).
- A train with fewer than 40 ready pages does not run. Its pages wait for the next night. The only exception is the last train of a grade band.
- v865 (4 pages) is not run as its own batch. Its four pages ride on the first full train, and its rehearsal records are kept and reused where nothing changed.

### Rule 2. Fixed daily timetable (Taipei time)

| Time | What runs | Machine load |
|---|---|---|
| 08:00–18:00 | Prepare pages for tonight and tomorrow. Source checks, page data, in-memory checks, fixes for held pages. Several agents in parallel. | Light only. No build, no browser session for counting. |
| 18:00 | **Freeze.** Tonight's page list is final. No more edits to those pages or to shared code. | |
| 18:00–06:00 | **The train.** Compile, build, browser, review, count. One writer. | Heavy window reserved for typography. |
| 06:00–08:00 | Morning note written. Held pages listed with the reason. | Light |

Other projects (math audit, Texas pilot, audio) use the heavy slot in the daytime. This removes most queue waiting (row 7).

### Rule 3. No stops in the middle of a step

- Each train step ends at a **boundary** where stopping is free: after compile, after build, after each browser group, after review, after the write, after the recount.
- If Peter needs the Mac, the request is "pause at the next boundary". That is at most about 30 minutes away, except during the recount.
- "Stop now" still works at any time. It is the exception, because it throws away the running step.
- A pause needs no handoff folder. The status file (Rule 9) is the handoff.

### Rule 4. A page is built once, checked once, counted once

- The candidate track and the formal track become **one line**. A page enters the line as a candidate and leaves it counted. No page is prepared twice with two sets of tools.
- The 714 + 1,783 existing candidates are loaded onto trains lesson by lesson through **one converter** (candidate file list to train part). No hand steps per page.
- **No separate full rehearsal.** In the daytime each page passes the in-memory checks (text against source, math, timing, glossary links, audio binding). At night the page is visited in the real browser once. If it fails, it is **held**: it leaves the train, the train carries on, and the page comes back another night.
- A held page never blocks the train and never forces a new revision of the whole batch.

### Rule 5. Work that did not change is not repeated

| Today | From now on | Safety kept |
|---|---|---|
| Every batch re-reads all earlier counted pages (476 now) in six places. | Check the ledger file's hash once. Re-check only pages whose own files changed tonight. | A full recount of everything once a week (Sunday daytime), and before any release. |
| Counted pages are re-tested in the browser in each batch. | Re-test a counted page only if one of its files changed. | Two fixed control pages per train, plus the weekly full recount. |
| The whole build is re-read before and after each browser group. | Check the build once before the first group and once after the last. Make the build folder read-only in between. | Any change to the build fails the whole session, as now. |
| Five separate independent reviews per batch (plan, source, visual, pre-anchor, implementation). | One independent review per train that covers the same five questions for every new page. The reviewer is never the agent that built the pages. | Same questions, same independence. One pass instead of five. |
| A whole-project check runs before install and can fail on unrelated old files (v862 waited 3 hours). | Run only the checks that touch tonight's files. | Whole-project check moves to the weekly slot. |

### Rule 6. Shared code changes once a week

- Fonts, shared page components, the player and the check tools change only in the **Sunday slot**, together with the weekly full recount.
- During the week a train adds pages and page data only. This is what makes Rule 5 safe: if shared code does not change, old pages cannot change.
- An urgent shared fix mid-week is allowed, and it costs what it costs: every page that uses the changed file is re-tested that night.

### Rule 7. Families first, pages second

- Pages are grouped by **what they do on screen**, not by lesson: vocabulary card, step-by-step explanation, four-step problem, single-question practice, quiz, real-world picture page, lesson opening, game.
- One shared component per family. Each page supplies **data only** (its words, timings, positions, glossary targets, audio), generated from the original file.
- A page gets its own code only when it is on the written exception list with the reason.
- **Third-use rule:** the third time the same mechanism is needed, it moves into the shared component. No more copies.
- No numbered copies of tools (`receiver-17`). Change the one tool and keep its history in Git.
- Vocabulary pages already work this way and need no page-specific test driver. For explanation pages (the largest group) and real-world pages, no general shared component was found in the counting checkout. Building those two is the most valuable implementation work.

### Rule 8. One table for all 4,033 pages

- One file, one row per page: lesson, page, family, state (no candidate, candidate, on tonight's train, held with reason, counted, technical passed, human passed), and the train that last touched it.
- It replaces the hand-kept groups in `queue.json`. Every count in a report comes from this table.
- The daily number is read from the ledger and the table. Nobody adds numbers by hand.

### Rule 9. Short records

- **One status file**, `work/typography-g38-20261229/NOW.md`, at most 60 lines: tonight's train, its step, its page list, held pages, what is next. A new session reads this file first and normally nothing else.
- **One log line per finished step.** About 15 lines per train. (On Dec 28 the log grew by 526 entries in one day. The two live logs are now 600 KB and 150 KB, and each new session pays to read them.)
- Old logs and handoffs are kept as history. They are searched, not read through.
- Evidence (receipts, screenshots, hashes) stays complete. Only the prose around it shrinks.

### Rule 10. What "a page done today" means

The three gates stay exactly as they are, and are reported separately every day:

1. **Implemented.** The six implementation checks pass and the page is in the formal ledger. **The daily target of 40 is counted here.** This is the same gate as today's 476.
2. **Technically verified.** The six technical checks pass on the full device list.
3. **Human passed.** A named person reviewed it. AI cannot sign.

A page is complete only when all three are true on the same version. Tool work, candidates and prepared review packs count as zero.

## 4. How the speed is reached, in three levels

### Level 1. No new tools (from the first night)

Only Rules 1, 2, 3 and 9. Use the existing batch kit exactly as it is, with full batches from the 714-page backlog.

- Expected: **40 to 50 pages a night.**
- First train: the 27 remaining pages of Grade 4 Lessons 7, 8 and 9 (v865's four pages are among them; this completes three lessons), filled to 50 with whole-lesson groups from the backlog.

### Level 2. Six bounded tool changes (first week, daytime only)

Each change is done once, tested against a closed batch, and must give the same page list and the same totals as the old tool on the same input. None of them earns page credit. Each has a time limit. If it is not done in time, the old way stays and trains continue.

| Step | Change | Time limit | Removes |
|---|---|---|---|
| L2-1 | Raise the caps: 100 new pages per train, 200 pages on the test host. New versions of the installer and host. The old ones stay for old records. | 1 day | Row 2 |
| L2-2 | Converter: candidate file list to train part, one lesson at a time. | 1 day | Row 9 |
| L2-3 | Build checked once per browser session, folder read-only in between. | half a day | Row 6 |
| L2-4 | Counting step checks only changed pages. Weekly full recount. Long steps save their position so a pause loses nothing. | 2 days | Row 1 |
| L2-5 | One combined review form per train. | half a day | Part of row 1 |
| L2-6 | The page table (Rule 8) and a Grade 6–8 ledger that uses the same reader and the same six checks. | 2 days | Grades 6–8 cannot be counted without it |

- Expected after Level 2: **80 to 100 pages a night.** A 100-page train is about 3.5 to 4 hours of browser time, one build, and a counting step that should be under one hour.

### Level 3. Pages with no candidate (from day 3, daytime, in parallel)

| Family | Grades 3–5, no candidate | Approach |
|---|---:|---|
| Explanation (IN) | 164 | Build the shared explanation component first. Then data only. |
| Vocabulary (VB) | 143 | Shared component exists. Data only. Do these first. |
| Practice (TI) | 95 | Turn the existing practice compiler (`crayons.py`) into the maintained shared tool. |
| Real-world (RW) | 83 | Build one shared picture-and-text component. |
| Four-step (TS) | 38 | Shared component exists. |
| Games (GS) | 30 | Exceptions. Last. |
| Quiz (FQ), Opening (IR) | 8 | Quiz has a shared component. Openings follow the 22 already built. |
| **Grades 3–5 total** | **561** | |
| Grades 6–8 | 499 | 387 keep the older reading layer and need review. 112 need individual work. |

Preparation target: 60 or more new candidates a day, so the night train never runs short.

## 5. Schedule

Remaining to count: 3,557 pages (1,275 in Grades 3–5 and 2,282 in Grades 6–8).

| Dates | Nights | Work | Count at the end (implemented) |
|---|---|---|---|
| Jan 2–5 | 4 | Level 1 trains of about 50 from the Grade 3–5 backlog. Level 2 tool work in the daytime. | about 670 |
| Jan 6–12 | 7 | Trains of 80 to 100. Grade 3–5 backlog finished. Grade 6–8 ledger ready. | about 1,250 |
| Jan 13 onward | | Trains of 80 to 100, mixing Grade 6–8 candidates with new pages from Level 3. | |

When everything would be counted as implemented, by average nightly rate from Jan 2:

| Average per night | Nights needed | Finished about |
|---:|---:|---|
| 40 | 89 | March 31 |
| 60 | 60 | March 2 |
| 80 | 45 | February 15 |
| 100 | 36 | February 6 |

These are capacity figures, not promises. The MVP date of February 15 needs an average of 80. The real rate will be known after the first five trains, and this table is then replaced with measured numbers.

**Technical and human gates.** Both are at zero today, and both are large:

- Full technical check: the device list is longer than the four views used for counting. Recommended: from the third week, collect the technical views **in the same browser visit** as the counting views, so a page is visited once, not twice. First technical train: Grade 4 Lessons 3 and 4 (93 pages, already prepared).
- Human review: about 2 minutes a page is 134 hours for 4,033 pages. Each train produces a review pack per lesson automatically. Who reviews, and how much, is Peter's decision, and it does not hold up the nightly count.

## 6. What is measured every morning

One line per train, added to `NOW.md`:

| Number | Target |
|---|---|
| Pages on the train / counted / held | at least 40 counted |
| First-pass rate (counted ÷ on the train) | at least 85% |
| Machine minutes per counted page | 10 or less; 6 or less after Level 2 |
| Counting step, total minutes | 60 or less after L2-4 |
| Idle minutes inside the heavy window | 30 or less |
| Candidates ready for tomorrow | at least 80 |

If a train counts fewer than 40, the morning note names the one cause and the one change for the next night.

## 7. What does not change

- Original Flash files, audio and all existing evidence stay untouched. No old receipt or hash is rewritten.
- The six implementation checks, four views per new page in the real browser, and an independent review of every new page all stay.
- The three gates stay separate. AI never signs human review.
- One browser and one heavy job at a time on this Mac.
- One writer per checkout. Claude and Codex never write in the same tree at the same time.
- Local only. No commit, push, deployment or release without Peter's word.
- `accepted-user-plan.md` in the counting checkout is never edited: 3,628 evidence files depend on its exact bytes. Its "at most 50 pages, one lesson per batch" line is replaced by this plan, as a new decision, not by editing the old file.

## 8. Decisions Peter is asked to make

**Approved.** Peter approved all five on 2027-01-01 at about 19:35 Taipei ("Approve all five"). At about 23:15 he named the writers: Codex is the main night writer and Claude is the second writer; both work on the train, and only one writes in the counting checkout at a time (the line in `NOW.md` says who). The approved limits are written out in `work/typography-g38-20261229/NOW.md`.

| # | Decision | Recommended | Why |
|---|---|---|---|
| 1 | Resume under this plan, and name the one writer for the night train. | Yes | Without one writer and one nightly train, the fixed cost repeats. |
| 2 | Reserve 18:00–06:00 for the train, with a standing 12 GB limit for its one build. | Yes | The 12 GB approval so far covers only v864 and v865. The build does not fit in 6 GB (peak measured: 6,687 MiB). |
| 3 | Put v865's four pages on the first full train. | Yes | A 4-page batch costs about the same 10 hours as a 50-page one. |
| 4 | Allow a local Git commit in the counting checkout after each train (no push). | Yes | That checkout has 4,881 uncommitted changes and its last commit is from September. A commit per train gives an easy way back and makes "what changed" a one-line question. |
| 5 | Use "pause at the next boundary" as the normal way to stop. | Yes | Five recent stops each threw away a long running job. |

## 9. Risks

| Risk | What happens then |
|---|---|
| The converter (L2-2) turns out harder than a day. | Trains continue with hand-prepared parts at the cap of 50. The backlog still drains, in 15 nights, not 8. |
| The counting change (L2-4) does not match the old totals. | It is not used. The old counting step stays. Trains stay near 50, because a 100-page train would then run past 06:00. |
| The build needs more than 12 GB as pages are added. | Stop and report the peak. Do not raise the limit without Peter. |
| Many pages of one family fail the same way. | Fix the shared component in the Sunday slot. Hold the family until then. Other families continue. |
| The external drive disconnects (it did on Jan 1). | Steps save their position (L2-4). Resume from the last boundary. |
| Typography code is not in the product checkout. The counting checkout has 864 modern-lesson entries; the product checkout has none in that folder. | Counting does not put pages on helpmath.ai. Landing counted lessons in the product branch is a separate step that needs its own plan before the MVP date. |

## 10. Where the numbers come from

- Batch history and stage times: `G35-Typography-AD-v837-20261220/work/typography-v1/ad-migration-20261220/CONTINUE-P0-P6.md` and each batch folder's `POSTFLIGHT-D2.json`.
- v862 browser timing: `…/work/typography-v1/codex-timing-analysis/`.
- Lesson table and candidate counts: `work/typography-g38-20261229/LESSONS.md`, `queue.json`.
- Caps: `…/batch-kit-r1/batch-tool/install-ad-d2-compatible-batch.py` line 58 and `…/batch-kit-r1/README.md`.
- Resource limits: `Scratch/HM-math-final-20261222/browser-slots/README.md` and `gate.sh`.

Not measured, and stated as unknown: the time to convert one candidate page into a train part; the share of "working time" that was unlogged waiting; the browser time for the full technical device list.

The earlier plan, `docs/G3-G8-Typography-Plan.md` (2026-12-29), still holds for scope, design standards and the meaning of the three gates. This plan replaces its sections on scheduling, batch size, order of work and speed.
