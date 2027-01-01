# HELP Math 2.0 project memory

## My Lesson 2.0 layout regression — 2026-12-26

A Spanish mobile capture of G4 L3 showed a blue source banner and orange
Flash controls inside the modern page. The old resolver treated an absent
environment flag as a request for the composite. The custom player accepted
that result despite its modern-only registration. Generic players could also
open a duplicate map from the stale preference. Uncommitted fixes in other
worktrees and launchers forcing the flag hid the defect from some checks.

Use the shared resolver in `apps/web/lib/whole-lesson-host-presentation.ts`.
The registered descriptor sets the allowed layouts. A modern-only registration
wins over every flag or caller. Only historical descriptors that declare both
layouts may opt into the composite. The G4 L3 player crops the 800 × 600 source
to its 800 × 415 teaching band (109 above, 76 below). Source geometry and
internal renderer names such as `legacy-shell` do not authorize legacy UI.

When branching or resuming, check the actual checkout and local build.
Run the host-presentation tests under `apps/web/tests` for that catalog.
Check the ordinary and classroom entry paths where available, including
`/courses/4/3?mode=focus` and `/es/courses/4/3?mode=focus`, with no layout
flag. Confirm one modern toolbar, visible section navigation, real lesson
drawing, working navigation and modern exit. Reject source chrome, old hit
targets, duplicate controls and automatic maps even on HTTP 200. Verify
false/invalid flags and stale props too. Never skip the modern assertions
because the observed layout is legacy. For a frozen run, keep its source and
evidence intact and apply the fix to the next compatible development revision.

## Grade 5 Lesson 1 · Place Value / Valor posicional — 2027-01-01

Use **Place Value** in English and **Valor posicional** in Spanish for Grade 5
Lesson 1 across student and teacher views, My Lesson, previews, accessible
labels, reports and Nova. Resolve the title through [`lessonDisplay(5, 1)`](apps/web/lib/lesson-display.ts).
Keep Grade 5 Lesson 2 as **Percents / Porcentajes**. Other grades and modules
may share the historical title, so apply this rule only to Grade 5 Lesson 1.

The source XML says “Working with Decimals and Percents”. The opening says
“Place Value: Your World”. The English and Spanish narration on page 6 asks
how place value helps learners read, write and round whole numbers and decimals.
Preserve the original XML and audio, all 82 placements, `g05-l01`, the release ID,
`/courses/5/1` and `/es/courses/5/1`, and the existing progress key.
Check both languages and [the original lesson binding](apps/web/tests/g5-l1-page-only-course-descriptor.test.ts)
when changing course labels.
