# Two-lesson classroom: getting to a real teacher pilot

Status: draft for Owner review, 2026-12-31. This plan approves nothing by itself:
no provider setup, database, deployment or real account.

Read with `docs/REAL_ACCOUNTS_PLAN.md`, which covers accounts, privacy and Texas
requirements. This document covers the classroom version itself.

## Purpose

The HELP Math 2.0 MVP will be shown to Pearson Ventures, for investment, and to
Sunburst, for a distribution deal with a possible advance against royalties.
Both need to see a product that works, not only screens.

## Short answer

The classroom workflow is built and passes its local tests. It cannot run on
helpmath.ai yet: it is switched off on hosted servers, stores its data in a file
on one Mac, and has no way to set up a class.

Take it in three steps, each useful on its own:

| Step | Who uses it | Real student data? | What it proves |
| --- | --- | --- | --- |
| A. Investor demo | Us, with Pearson Ventures and Sunburst | No | The full teaching loop works on a real website |
| B. Teacher trial | A few invited teachers, with made-up students | No | Teachers understand it and want it |
| C. Classroom pilot | One Texas school, real students | Yes | It works in a real class |

A and B do not wait for the student-privacy and parental-consent work, because
no child uses them. C does.

## What works now

On branch `codex/classroom-p0-20261226` (commit `2acd3db70`), in English and
Spanish, for Grade 4 Lesson 3 (Negative Numbers) and Data Analysis Lesson 7
(predictions and conclusions):

1. The teacher assigns a lesson. The student sees it and opens the real lesson.
2. The student answers two practice questions, with hints and retries.
3. The teacher reviews the answers, then reteaches or releases a two-question
   check that has no hints.
4. After reteaching, the teacher can release two new questions.
5. The teacher confirms the result and archives the assignment.

The server decides who is a teacher, marks the answers, and keeps classes apart.

Checked on 2026-12-31: 28 of 28 classroom tests and the type check pass. The
full browser walkthrough was last recorded on 2026-12-26. It was not repeated
for this review.

## What is missing

| Gap | What the code does today | Needed for |
| --- | --- | --- |
| Hosting | `classroom-access.ts` turns the classroom off on Vercel | A |
| Data storage | A SQLite file on the Mac. The site needs a hosted database | A |
| Live version | The branch is based on older code. The merge has many conflicts, including the home page, both lesson players and request routing | A |
| Demo reset | No one-click way to return the demo class to its starting point | A |
| Sample screens | The live teacher console shows invented numbers beside working-looking buttons | A |
| Teacher sign-in | Real sign-in works only in local development. The live sign-in is a demo | B |
| Class setup | No screen to create a class or add students | B |
| Student names | Students are stored by ID only, with no display name | B |
| Late joiners | A student added after an assignment starts does not receive it | B |
| Several classes | Each account can belong to only one class | B, if a teacher has more than one |
| Student accounts | No student logins, password resets or consent record | C |
| Deletion and backup | No tested way to delete, export or restore class data | C |
| Privacy notice | The live notice is marked as a draft, says there are no accounts, and describes eight lessons | C, but correct it before A |

Two limits to state honestly:

- Each lesson has six questions in total. That supports a teacher's judgment. It
  does not measure mastery, and should not be presented as adaptive learning.
- The recorded checks used made-up students. There is no evidence yet about
  learning results, or about use by a real class.

## Step A: investor demo

1. Start from the current live code and bring over only the classroom changes.
   Do not merge the whole branch: it carries unrelated lesson work.
2. Move storage to a hosted Postgres database, keeping the current rules and
   tests. Include two people acting at the same moment.
3. Add a hosted demo mode, separate from real accounts, with fixed fictional
   people and a private invitation link. Visitors must not be able to change
   role or reach another demo class.
4. Add a reset button, and give each meeting its own copy of the class.
5. In the demo, hide or clearly label screens that still use sample data.
6. Rehearse on a protected preview: teacher and student on two devices, in both
   languages, then a lost connection and a reset.

**Done when:** someone outside the project completes the whole loop on two
devices without help, twice in a row.

Suggested demo: assign Negative Numbers, open the lesson in Spanish as the
student, get a question wrong, review it as the teacher, reteach, release new
questions, and confirm the result.

## Step B: teacher trial

1. Add real teacher sign-in, by invitation only.
2. Build class setup with display names, and fix late joiners.
3. Have a mathematics teacher review all 12 questions, and a fluent Spanish
   speaker review the Spanish.
4. Ask 3 to 5 teachers to run a lesson with made-up students. Record where they
   get stuck and whether they would use it in class.
5. Give teachers a one-page guide and a named support contact.

Teachers' names and email addresses are still personal data, so the privacy
notice and terms must cover them first.

**Done when:** most of the teachers finish without help and say they would use
it with a class.

## Step C: classroom pilot

Complete stages 1 to 5 of `docs/REAL_ACCOUNTS_PLAN.md`, then:

1. Confirm the school, the classes, the dates and the devices they use.
2. Test a full class of 25 to 30 students working at once. Open pages check for
   updates every ten seconds.
3. Test deletion, export, backup and restore, and the switch that turns accounts
   off.
4. Agree what to measure: lessons finished, time to set up, sign-in failures,
   support requests, and the teacher's view.

**Done when:** the school has signed its agreements, consent is recorded, and no
serious security or privacy finding is open.

Start the school, legal and consent work early. It depends on other people and
is the part we control least.

## Decisions needed from the Owner

| Decision | Recommendation |
| --- | --- |
| Which step comes first? | A, because it serves both meetings |
| Hosted database? | Managed Postgres, one for demos and a separate one for real accounts |
| Is Nova in the demo? | Only in the presenter's lesson, with a tested fallback |
| Meeting dates? | Needed to decide how much of B fits before them |
| Who will the trial teachers be? | 3 to 5 teachers you already know |
| Which Texas school? | Start the conversation during step A |

## Approval needed

Local work with made-up data can start now. Creating a hosted database,
publishing a preview, changing the live site and adding real accounts each need
explicit Owner approval.
