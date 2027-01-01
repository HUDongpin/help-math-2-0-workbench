---
name: lesson-typography
description: Run HELP Math G3–G8 lesson typography (modernization) as one full train every night. Use for typography batches, counting pages into the ledger, loading the candidate backlog, held pages, family components, daily status and resuming after a pause. Target is at least 40 pages counted per night.
---

# Lesson typography: one full train every day

The plan is `20270101_G3-G8 Typography Plan.md` in the project root. It has the measurements behind every rule here. Scope, design standards and the meaning of the three gates are in `docs/G3-G8-Typography-Plan.md`. This skill is the working procedure. Where an older typography instruction disagrees about batch size, order of work, rehearsals, re-checks or records, follow this skill.

Use `skills/flash-to-js/SKILL.md` for source and migration rules, and the project `AGENTS.md` for everything else.

## Start here

1. Read `work/typography-g38-20261229/NOW.md`. It is the only status file a new session needs.
2. Confirm that Peter has said to resume, who tonight's single writer is, and which approvals in "Approvals" below are in force.
3. Check the ledger summary and the shared gate (`browser-slots/README.md`, running jobs, queue). Do not start a second writer in a checkout that has one.
4. Do not read the long logs (`STATUS.md`, `CONTINUE-P0-P6.md`, old handoffs) from top to bottom. Search them for one fact when you need it.

## The three gates

Report them separately every day. Never let one stand in for another.

| Gate | Meaning | Counted by |
|---|---|---|
| Implemented | Six implementation checks pass; page is in the formal ledger | The ledger. **The daily target of 40 is counted here.** |
| Technically verified | Six technical checks pass on the full device list | Its own records |
| Human passed | A named person reviewed that version | That person. AI never signs. |

Tool work, candidates, rehearsals and review packs count as zero pages.

## The train

A train is one batch: one install, one build, one browser session, one review, one counting step.

- **One train a night. One counting step a day.** The counting step is the fixed cost, so never spend it on a small batch.
- **Load:** at least 40 new pages, normally the cap (50 with the current installer and host; 100 once their raised successors exist).
- **Fewer than 40 ready pages:** the train does not run. Those pages wait. The only exception is the last train of a grade band.
- **Fill with whole lessons or whole family groups** from the candidate backlog first, then new pages.
- **Freeze at 18:00 Taipei.** After the freeze, no edits to tonight's pages or to shared code.

### Timetable (Taipei)

| Time | Work |
|---|---|
| 08:00–18:00 | Light work only: prepare pages and page data, in-memory checks, fixes for held pages, bounded tool steps. Parallel agents are fine. |
| 18:00 | Freeze tonight's page list. |
| 18:00–06:00 | The train, one writer: compile, build, browser, review, count. |
| 06:00–08:00 | Morning line in `NOW.md`. Held pages listed with the reason. |

### Steps and boundaries

A pause is free only at a boundary. The boundaries are: after compile, after build, after each browser group, after review, after the ledger write, after the recount.

- "Pause at the next boundary" is the normal stop. Finish the running step, write one line in `NOW.md`, stop.
- "Stop now" from Peter is obeyed at once. Record what was lost.
- A pause needs no handoff folder and no snapshot of hashes unless a write was cut in the middle.

### Held pages

- A page that fails in the browser or in review is **held**: remove it from tonight's count, keep its failure evidence, carry on with the train.
- A held page never forces a new revision of the whole train.
- Fix it in the daytime. It rides a later train.
- After two failed nights for the same cause, park it with the cause and the next repair, and move on.

## Do not repeat work

| Do not | Do |
|---|---|
| Run a full rehearsal on a test copy and then the same visits on the real build | Pass the in-memory checks in the daytime; visit the page in the real browser once at night |
| Re-test counted pages in the browser | Re-test a counted page only when one of its own files changed tonight; keep two fixed control pages per train |
| Re-read every earlier counted page in the counting step | Check the ledger file's hash; re-check only pages whose files changed. Full recount weekly and before any release |
| Re-read the whole build before and after every browser group | Check the build before the first group and after the last; keep the build folder read-only in between |
| Write five separate reviews | Write one independent review per train that answers the same five questions for every new page |
| Run the whole-project check before install | Run the checks that touch tonight's files; whole-project check weekly |
| Prepare a page again with a second set of tools | One line: candidate, train, counted. Load candidates through the one converter |
| Open a new counting batch for a fix to a few pages | Put the fix on the next full train |

The old way stays in force for any row whose replacement tool has not yet matched the old tool's page list and totals on a closed batch. Say which rows are still on the old way in `NOW.md`.

The independent reviewer is never the agent that built the pages.

## Shared code changes once a week

- Fonts, shared components, the player and the check tools change in the Sunday slot, with the weekly full recount.
- On other days a train adds pages and page data only.
- An urgent shared fix mid-week is allowed. Re-test every page that uses the changed file that night.

## Prepare pages by family

- Group by what the page does on screen: vocabulary, explanation, four-step problem, practice, quiz, real-world, opening, game.
- One shared component per family. A page supplies data only, generated from the original file.
- Page-specific code only for pages on the written exception list, each with its reason.
- Third use of the same mechanism: move it into the shared component.
- No numbered copies of a tool. Change the tool and keep its history.
- Keep at least 80 candidates ready for the next night.
- Propose each train's list with `python3 work/typography-g38-20261229/trains/propose.py` (one family, whole lessons, a reserve of the same family). It checks each page's files against the candidate record and the counting checkout and notes pages that need attention. It is light and never writes in the counting checkout.

Check each page's words, math signs, timing, glossary targets and audio against the original file. Never edit original Flash files, audio or earlier evidence.

## Records

- `NOW.md`, at most 60 lines: tonight's train and step, page list, held pages with reasons, rows of "Do not repeat work" still on the old way, approvals in force, next action.
- One log line per finished step. About 15 lines per train.
- One morning line per train: pages on the train / counted / held, first-pass rate, machine minutes per counted page, counting-step minutes, idle minutes in the heavy window, candidates ready for tomorrow.
- If a train counts fewer than 40, name the one cause and the one change for the next night.
- Every reported count comes from the ledger or the page table. Do not add numbers by hand.
- Receipts, screenshots and hashes stay complete. Keep the prose short.

## Approvals

Approved by Peter on 2027-01-01 (details and limits in `NOW.md`):

- Work under this plan.
- Heavy window 18:00–06:00 Taipei for the train, and a standing 12 GB limit (12,288 MiB, whole process tree) for the train's one build. Stop the build if swap grows more than 4 GiB or the startup disk falls below 10 GB; start only with 20 GB free.
- v865's four pages ride on the first full train.
- One local Git commit in the counting checkout after each train. No push.
- "Pause at the next boundary" as the normal stop.

Writers, named by Peter on 2027-01-01:

- Codex is the main night writer. Claude is the second writer. Both work on the train.
- Only one writes in the counting checkout at a time. The line "Counting checkout writer now" in `NOW.md` says who. Codex holds it by default.
- The line changes only at a step boundary. Whoever takes it first checks that no job of the other is running there, then writes the line with the time.
- The one not holding the line prepares the next train's pages in the main checkout, does the train's one review (never of its own writing) and keeps `NOW.md` and the morning line.

Still Peter's word, never assumed:

- Any writer other than these two, or a change of the main writer.
- Push, deployment or release.
- Any machine limit above the ones in `NOW.md`.
- Resuming after Peter has said to stop.

Without an approval, do the work that does not need it and state plainly what is waiting.

## Never

- Never edit `work/typography-v1/accepted-user-plan.md` in the counting checkout, a sealed batch folder, or an old receipt. Thousands of evidence files depend on their exact bytes. Make a new dated file.
- Never count a page because a tool step passed, a build finished or a file exists.
- Never run two writers in one checkout, or more than one browser and one heavy job on the Mac.
- Never refresh an old hash to make an old run look as if it tested new code.

## Where things are

| What | Where |
|---|---|
| Counting checkout (Grades 3–5 ledger, batch kit) | `../G35-Typography-AD-v837-20261220` beside this project; kit guide at `work/typography-v1/batch-kit-r1/README.md` |
| Candidates, lesson table, status | `work/typography-g38-20261229/` (`LESSONS.md`, `queue.json`, `delivery/`, `assembly/`, `NOW.md`) |
| Shared machine rules | `Scratch/HM-math-final-20261222/browser-slots/README.md` and `gate.sh` |
| Codex typography skill | `~/.codex/skills/help-math-typography-iteration/` |
