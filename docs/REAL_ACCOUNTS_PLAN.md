# Plan: real teacher and student accounts

Status: draft for Owner review, 2026-12-31. This plan approves nothing by itself:
no provider setup, database, deployment, or real account.

## Goal

A teacher signs in, creates a class, and gives each student a username and
password. A student signs in on any device and finds their own progress. The
first release is a small pilot with one Texas school. California follows.

Owner decision, 2026-12-31: the main markets are Texas and California, and Texas
is the pilot state. The district and school are not chosen yet.

## Where we are

| Area | Today |
| --- | --- |
| Live sign-in | Demo only. One public sample account per role, checked in the browser. |
| Clerk sign-in code | Built for local development and always off in production. |
| Clerk testing | English sign-up, email verification, sign-in and sign-out passed in a development test on 2026-08-15. Spanish, password recovery and session expiry are not verified. |
| Roles, classes, rosters | No real ones. The teacher class view uses invented sample data. |
| Lesson progress | Saved in the browser only. |
| Database | No database client is listed in the web app's dependencies. |
| Privacy notice | Says the site has no student or teacher accounts. |

Background: `docs/AUTH_PROVIDER_TRANSITION.md`.

## Teacher Console access

- **Today:** everyone can open the Teacher Console because it shows only made-up
  classes. Adding `?role=teacher` to the address is harmless.
- **With real sign-in on:** the server refuses the console for every account,
  whatever the address says. No account is stored as a teacher yet.
  See `apps/web/lib/teacher-console-access.ts`.
- **Still to build, in stage 2:** the stored role, and a server check of the
  class on every read and change. Build on the class record in the
  `claude/classroom-latest-20270101` branch, not a second one.
- **Before real students:** teacher notes now stay in one browser. They need a
  place in the privacy review, with rules for who can read and delete them.
- **IEP reports are not included.** Plan them separately with the district and
  the lawyer. The current progress report is not an IEP document.

## Recommended approach

1. **The school is the starting point.** We approve a school and invite its
   teachers. Teachers create student accounts. There is no public sign-up.
2. **Students do not need an email address.** They get a username and a
   password, and their teacher can reset it. We store as little as possible: a
   display name or nickname, class, language, and progress.
3. **Use Clerk for the pilot.** It is already built in and partly tested. The
   earlier decision was to move to Supabase Auth later. Do not schedule that
   move now; decide after the pilot, and before many real accounts exist.
4. **Keep roles, classes and progress in our own database.** Clerk only proves
   who is signing in. This also keeps a later provider change possible.
5. **Do not import HELP Math 1.0 accounts or passwords.** Everyone starts new.

## Stages

### 1. Decisions and privacy review

- Settle the decisions listed below.
- Have a qualified lawyer review COPPA, FERPA and Texas student-privacy law,
  using the Texas section below as a starting list.
- Choose the Texas district and ask for its app-approval steps, data privacy
  agreement, and sign-in requirements.
- Confirm that Clerk's current terms, data agreement and plan allow accounts for
  children under 13, and username accounts with no email address. If not,
  choose another provider before building further.
- Write the rules for retention, deletion, data export and incident response.

**Done when:** the decisions are recorded and the legal reviewer has approved
the data list and the consent process.

### 2. Accounts and permissions, built locally

- Add the database: schools, users, roles, classes, class membership, parental
  consent status, progress, and an audit record of account changes.
- Block a student account until the required consent is recorded.
- Extend the existing `AuthSession` layer to look up the role in our database.
  Never take the role from the browser or an editable profile.
- Enforce access on the server: students see only their own data, and teachers
  see only their own classes.
- Finish the Clerk checks still open: Spanish, password recovery, session
  expiry, and forced sign-out.

**Done when:** tests with made-up accounts show that one student or teacher
cannot read or change another's data.

### 3. Teacher and student screens

- Teacher: accept an invitation, create a class, add students, print login
  cards, reset a password, remove a student.
- Student: sign in with a username, change language, sign out on a shared
  computer.
- Replace the demo sign-in window and invented class data for real users. Keep
  a clearly labelled demo only if it is still wanted.
- Build everything in English and Spanish, for keyboard and mobile use.

**Done when:** a teacher and a student can complete every task in both languages
without help from us.

### 4. Progress that follows the student

- Save page position, visited and completed pages, and practice results to the
  student's account.
- Handle lost connections and two devices without losing completed work.
- Clear one student's browser data before the next student signs in on a shared
  computer.
- Do not automatically attach earlier anonymous browser progress to an account.
  On a shared computer it may belong to someone else.
- Decide whether learning events remain anonymous or are linked to the student.
  Linking them changes the privacy notice.

**Done when:** progress made on one device appears on another, and no progress
crosses between students on a shared computer.

### 5. Security and launch preparation

- Limit repeated sign-in attempts, and test account recovery and deletion.
- Test database backup and restore.
- Get an independent security review of permissions and student data.
- Review Nova Tutor separately. A signed-in student's messages could go to an
  outside AI provider, so keep Nova off for student accounts until approved.
- Update the privacy notice, terms, help pages and support process. Parts of the
  current site text say that no sign-in form or accounts exist.
- Build and test deletion of a student's, class's or district's data on request.
- Set up separate test and production services, then rehearse with made-up
  accounts on a protected preview.

**Done when:** no serious security finding is open, and rollback has been
rehearsed.

### 6. One-school pilot, then wider release

- Start with one Texas school and a few classes, behind a switch that can turn account
  access off.
- Watch sign-in failures, reset requests, lost progress and support questions.
- Fix what the pilot shows before inviting more schools.
- Complete a separate California review before inviting a California school.

**Done when:** the pilot school and the Owner agree it is ready to expand.

## Texas requirements to plan for

Working notes for the lawyer, not legal advice. The Education Code pages used
were marked verified on May 26, 2025, so current text must be confirmed.

| Topic | What we found | Effect on the plan |
| --- | --- | --- |
| Parental consent | State standards must require direct and informed parental consent for a student's use of a software application, except for certain required assessments (§32.1021). | Assume consent is needed before a student account works. Ask the district how it collects consent. |
| Data collection | The same standards must minimize student data collection (§32.1021). | Keep to the short data list in this plan. |
| Use of data | No targeted advertising based on student data, no student profiles except for a school purpose, and no sale or rental, with limited exceptions (§32.152). | No advertising or ad trackers in student areas. |
| Security | Reasonable security procedures are required (§32.155). | Covered by stage 5. |
| State student ID | Products approved or adopted by the Texas Education Agency (TEA) must use the state's unique student identifier (§32.155). | Ask whether this applies. Do not collect it otherwise. |
| Deletion | Data must be deleted within 60 days of a district's request, unless the contract or terms say otherwise or the family consents to keeping it (§32.156). | Deletion must work before launch. |
| Contract | Many Texas districts use a shared data privacy agreement, the TX-NDPA. | Prepare to sign the district's version. |

Still to confirm: TEA's current standards letter, which could not be opened, and
any Texas law passed in 2025 or later.

Under federal COPPA rules, the main compliance date for the 2025 changes was
April 22, 2026. The FTC did not add its proposed school-authorization exception
to the rule. The lawyer should confirm when a school may consent for parents.

**Lessons for Texas.** A Texas (TEKS) lesson pilot already exists for local use
only. Its code refuses to run on the hosted site or while Clerk is on. If the
school pilot uses it, making it work with accounts is extra work in stage 3.

## California, after Texas

- Districts need specific terms in contracts for software that holds student
  records (Education Code §49073.1).
- Vendors have separate duties under SOPIPA (Business and Professions Code
  §22584), including security and deletion.
- Use the same accounts system, with state-specific consent and contract rules.

Sources: Texas Education Code
[§32.1021](https://texas.public.law/statutes/tex._educ._code_section_32.1021),
[§32.152](https://texas.public.law/statutes/tex._educ._code_section_32.152),
[§32.155](https://texas.public.law/statutes/tex._educ._code_section_32.155),
[§32.156](https://texas.public.law/statutes/tex._educ._code_section_32.156);
[Texas agreements](https://sdpc.a4l.org/agreement_info.php?state=TX);
[COPPA rule](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule);
[California §49073.1](https://codes.findlaw.com/ca/education-code/edc-sect-49073-1/);
[SOPIPA summary](https://edlaw.eduverse.com/docs/jurisdiction/nat/us/state/ca/sopipa/).

## Not in the first release

Public sign-up, parent accounts, payments, school single sign-on (Google, Clever,
ClassLink), automatic roster import, formal grades, and 1.0 account migration.
If the pilot school requires single sign-on, move it into stage 3.

## Decisions needed from the Owner

| Decision | Recommendation |
| --- | --- |
| Who creates student accounts? | Teachers, at approved schools only |
| Which sign-in provider for the pilot? | Clerk, subject to the stage 1 check |
| Which database? | Managed Postgres; choose the vendor in stage 1 |
| Do visitors still get the 5-minute preview? | Yes, enforced separately from accounts |
| Is Nova available to signed-in students? | Not until its privacy review passes |
| Which state pilots? | **Decided: Texas first, then California** |
| Which Texas district and school? | Needed to settle consent, contract and sign-in requirements |
| Which lessons does the pilot use? | Decide with the school; see the Texas section |
| Who handles support and privacy requests? | A named person before any real account |

## Main risks

- **Children's privacy.** This is the launch gate. No real student account
  before the review is complete.
- **Parental consent.** Slow or missing consent forms could shrink the pilot.
  Agree on the process with the district before choosing a start date.
- **Data leaking between students or classes.** Covered by server-side checks,
  tests and an independent review.
- **Changing provider after launch.** It could force password resets and account
  matching, so settle the long-term choice early.
- **Teacher workload.** If creating classes or resetting passwords is slow,
  teachers will not use it. Test this with real teachers early.

## Approval needed

Stage 1 and local work with made-up data can be prepared without touching the
live site. Setting up Clerk production, creating a hosted database, deploying, or
adding real accounts each needs explicit Owner approval. The 2026-09-28 release
authorization excludes them.
