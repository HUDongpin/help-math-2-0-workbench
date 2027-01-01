# Texas TEKS classroom service

The [server handler](../apps/web/lib/texas-school.server.ts) processes one request at a time against a verified course version. The public self-study player has no classroom credentials or gradebook access. No hosted classroom endpoint or database is enabled by this change.

## Connecting a school

Call `executeTexasSchool({session, pilot, store}, input)` from a server route. Obtain the session with server authentication, load the validated full course on the server and inject the school's transactional store. The current [Clerk session reader](../apps/web/lib/clerk-auth-session.server.ts) is for local authentication. A production route needs a verified school identity source and a roster mapping the provider subject to the school, class, role and a class-local member ID. A client may select a school and class but cannot assert an identity or role. Never reuse a member ID for a different learner.

Accept only bounded JSON from an authenticated, same-origin request with CSRF protection. Return the handler's status and body with private, no-store caching. Do not log request bodies, responses, subject IDs or student submissions. Bind each deployment to the correct identity provider instance and storage environment. Missing storage returns 503. An unsigned session, revoked membership or wrong role returns 403. Malformed commands return 400. Stale versions and out-of-order work return 409 and require a fresh report before retrying.

## Operations

Every command includes `school`, `classroom` and `type`. Start with `report` to retrieve the server's course `revision`, active topic and `assignmentVersion`. Include the revision and assignment version on each subsequent command. A teacher can choose a new assignment if a revision changes. Previous work remains isolated by revision.

| Type | Who | Fields and result |
|---|---|---|
| `report` | Enrolled student | Only the learner's own current assignment, resume position, draft, practice statistics, per-step TEKS codes, sample match and teacher feedback |
| `report` | Enrolled teacher | Current class roster by local member ID with practice statistics, submissions and feedback for this assignment |
| `assign` | Teacher | Set `topic` to a path ID or null to withdraw it. Reassigning the same path and revision resumes existing work |
| `plan` | Teacher | Set `step` to an assigned step ID for bilingual objectives, teaching notes, questions, answers and retest rubric |
| `record` | Student | Send the latest `progressVersion` and a single `event` from the [request schema](../apps/web/lib/texas-school.server.ts). The server derives the student and topic, enforces the learning order and accepts only one complete retest submission |
| `feedback` | Teacher | Send `student` (class-local ID), `step`, the learner's current `progressVersion` and a decision of `advance`, `explain` or `reteach` for a submitted retest |

A submitted retest advances the sequence under the existing course rules. A numerical match to a sample answer does not establish mastery. Evaluate estimates, drawings and reasoning separately. Students receive no answer keys or teacher rubrics from this service.

## Storage and validation

Implement `TexasSchoolStore.transact` as one serializable operation. Check active enrollment for the authenticated subject, read the current assignment and load work for the same school, class, course revision, topic and member. Students can load only their own work. Teachers can load work only for the current class roster. Apply the handler's mutation in that transaction and return success only after commit. Preserve earlier versions. Enforce revocation on the next call. A second session must reread progress after a conflicting update.

The [SQLite fixture](../apps/web/tests/texas-school-sqlite.ts) is test-only. It uses a temporary database with synthetic enrollments and two connections. It is never a production storage fallback. From `apps/web`, run the local checks with Node 24.

```sh
node --conditions=react-server --import tsx --test tests/texas-school.server.test.ts
node --import tsx --test tests/texas-pilot.test.ts
```

The [integration tests](../apps/web/tests/texas-school.server.test.ts) exercise all 56 paths and 270 steps with synthetic submissions. They also cover cross-school and cross-class isolation, denial of forged roles, revoked users, duplicate submissions, conflicting writes, teacher-only plans, curriculum changes and rollback. Actual school sign-in, remote persistence, device synchronization, classroom UI and LRS delivery still need separate implementation and verification before school deployment.
