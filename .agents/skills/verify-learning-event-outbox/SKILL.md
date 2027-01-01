---
name: verify-learning-event-outbox
description: "Checks the HELP Math learning-event outbox so a crash or a second tab cannot acknowledge an event without its expiry, revive an acknowledged event, or lose a different event an old tab just committed. Use when editing apps/web/lib/learning-event-outbox.ts, legacy localStorage delivery, settle/retry/ack, or when a change can drop or resurrect a queued learning event."
---

# Verify the learning-event outbox

A test checks schedules someone wrote down. This check runs the real outbox functions and tries every interleaving, inside the bounds below, of the storage calls that commit or revive a learning event. Run it when a change touches the covered functions. A pass means those properties hold for the bytes that ran. It does not mean the whole lesson player is correct.

## Covered code

- File: `apps/web/lib/learning-event-outbox.ts`
- Functions: `removeEvent`, `loadLearningEventOutbox`, `settleLearningEventOutbox`, `enqueueLearningEvent` (only as the old tab's whole-array rewrite), `withRetry`, `applyLearningEventDeliveryOutcomes` (the retryable branch, through `settleLearningEventOutbox`)
- Sync SHA-256: `7c8465210dc182c66b80dac387ce913976c70aa2835855b14ca10d3971bc771a`
- Git HEAD when this hash was recorded: `9303afdaa83b1c69572477cd0b42cec904f6d417`
- That commit does not contain these bytes. The working tree was dirty. Do not move the sync commit to that HEAD.

The checker prints the live file hash. Exit 0 only when the properties pass and the hash still equals the sync SHA-256. Exit 1 is a property failure. Exit 3 means the properties passed on different bytes: re-read the file before treating the check as current. Move the sync commit forward only after a commit's blob hash equals the recorded SHA-256, or after you re-read the file, update this check if a step changed, rerun, and record the new hash and commit here.

## Properties

Each name is what the checker prints. The harm is what a student loses or what gets recorded twice.

- `ack-without-expiry`: a legacy ack marker exists only when its expiry key exists. Harm: a crash between those two writes can acknowledge an event that has no retention bound.
- `acknowledged-revived`: if the legacy ack marker is set and the per-event slot is gone, a fresh load does not return that event, even when the old whole-array blob still contains it. Harm: an event the server already stored is delivered again.
- `stored-settle-undone`: after `settleLearningEventOutbox` with status `stored` has finished, that event is not pending. Harm: a late retry write puts a finished event back in the queue.
- `legacy-enqueue-lost`: after the old tab's whole-array commit that added event B has finished, a fresh load still returns B. Harm: one tab settling A drops a different event the other tab already wrote.
- `retry-metadata-recreated`: a retry key alone, with no event slot, does not make load return that event. Harm: retry bookkeeping is treated as the event itself.
- `unrelated-key-removed`: the storage key `unrelated` stays `keep`. Harm: outbox maintenance deletes some other localStorage entry.

## Command

From the repository root:

```bash
node --import tsx apps/web/verification/learning-event-outbox/check.mjs
```

The run takes about a minute. It needs Node and `tsx` (already used by `apps/web`). It does not need TLA+. No TLA+ tools were installed; a separate model would stay green when this TypeScript changed, so the checker executes `settleLearningEventOutbox`, `loadLearningEventOutbox`, and `enqueueLearningEvent` and preempts them at storage calls.

Exit 0 prints `PASS`. Exit 1 prints `PROPERTY FAIL` and a schedule. Read the schedule top to bottom: each line is one actor's storage call. `settle-stored` is the tab acknowledging event A. `rewrite-legacy` is the old tab writing the whole-array blob that includes event B. `settle-retryable` is the tab writing retry metadata for A.

## Bounds

- Two events, A `11111111-1111-4111-8111-111111111111` and B `33333333-3333-4333-8333-333333333333`.
- Clock frozen at `2026-08-14T01:02:03.000Z`, inside the 7-day retention window. Expiry cleanup does not run.
- Two actors. The 200-record cap is not reached.
- A step is one `getItem`, `setItem`, or `removeItem` on the legacy blob, an event slot, a retry slot, a legacy ack, or a legacy ack expiry. `length` and `key()` are not preemption points.
- The observer is a new `loadLearningEventOutbox` on a copy of storage after that step. A load that already parsed the blob does not have to see a key committed mid-scan.
- Creation run on 2026-10-20: `stale-legacy-rewrite` 655 states, `late-retry` 34745 states, then `PASS`.

## When a failure is a bug

Replay the printed calls against the TypeScript. If a line is a storage call that function does not make, the checker is wrong. Fix the checker and say what was wrong. If every line can happen, it is a bug in the product code. Report the counterexample in those calls. Do not weaken the property, delete a scenario, or edit product code unless the user asks.

These scratches failed on 2026-10-20 and were reverted. Use them only as a private check that the checker can still fail, and do not leave them in the tree:

- In `removeEvent`, write the legacy ack before the expiry: `ack-without-expiry`.
- In the retryable branch of `settleLearningEventOutbox`, also `setItem` the event slot: `stored-settle-undone`.
- In `loadLearningEventOutbox`, stop copying legacy-array records into the result: `legacy-enqueue-lost`.
- Make `loadLearningEventOutbox` return an event for a bare retry key: `retry-metadata-recreated`.

## Not covered

`queueLearningEvent`, `installLearningEventOnlineRetry`, corrupt JSON, the clock passing expiry, two old tabs overwriting the same whole-array blob, and interleaving inside `key()` scans. `queueLearningEvent` can write a new slot for an id that load no longer returns; that re-queue is a separate check, not this one.

After edits that skipped this skill, use `/maintain-formal-verification-skill`.
