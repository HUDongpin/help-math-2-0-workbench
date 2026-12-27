# HELP Math CI/CD service-identity successor

## Complete course release

The 146 bilingual course routes cover **29 elementary lessons with 1,751 placements** and **44 shared middle school lessons with 2,282 placements**. Each of the 73 lessons must work in English and Spanish both directly and through the `?mode=focus` link on the lesson card. Shared courses use `/courses/shared/<module>/<lesson>` without a provisional grade assignment.

Every pull request runs both required checks. `CI/CD service identity` validates the release roster, ordered page IDs including legitimate reuse, all 4,031 distinct renderer imports, the locked asset inputs and the smoke tests. `Site workspace` runs the elementary suite and a combined production-mode build on loopback. The combined suite checks the rendered HTML, exercises every grade filter in both languages after hydration, samples elementary first paint and observes all 88 shared opening data requests in Chromium. It stops those requests in the browser because private objects are absent on the runner.

The protected production candidate and public postflight use the same checks.

- **304 total route checks** cover two home pages, two directories with exactly 73 open localized links each, 292 course requests and eight negative routes. A 200 response must contain the expected language and rendered player, release, page count, availability and first animation. Each lesson must open in the modern player with the course map closed and legacy hit targets inactive. G4 L3 must reference its content-hashed background. A reference in an inline script cannot satisfy that check.
- **217 resource checks** cover 29 opening scripts, 64 elementary audio files, the embedded G4 L3 canvas script and background, 44 shared data files, 42 available opening streams, 24 opening images, eight reviewed recordings and four cross-lesson denials. The first pages of GEO001 lessons 6 and 7 have no opening stream. Read the manifest from the exact checkout, compare byte counts and SHA-256 while streaming, and retain only counts. Each request uses the same bound origin with redirects disabled. Shared assets and the G4 L3 host script require `no-store` and `noindex`. The G4 L3 background uses its exact content-hashed path. All protected responses require `noindex`.
- Require the exact event deployment URL, project ID and Git SHA on each of the 521 responses. Retry a transport timeout or connection reset once against the same origin and record the count. Any HTTP status, hash, authorization or provenance mismatch fails immediately. The public postflight additionally requires the apex 308 redirect to preserve the path and query. Only the candidate workflow receives a short-lived OIDC token. Keep independent production review, Vercel for GitHub, Trusted Sources, the immutable `repository_id` and `repository_owner_id`, and exact `workflow_ref`. Keep the repository Actions variable `HELP_MATH_CICD_IDENTITY_ACTIVATED` enabled. The prepared-not-activated fixture is used for negative tests.

### Shared lesson startup

The combined build loads the shared player with the classroom route. Only the browser build needs the 2,282 lazy renderer imports. Server projections retain their original glossary definitions. `packages/demos/scripts/build-glossary-chunks.mjs` verifies the source and data hashes of the 1,795 reviewed Canvas bindings, then emits temporary per-lesson chunks. The loader must prepare the correct definitions before a wrapper runs. The 44 opening pages have no such bindings. The host waits for a playback report before warming the next page, so the next glossary cannot compete with the current opening. Keep the generated directory out of Git and direct uploads.

Direct classroom requests issue hints in the initial HTML. On a directory click the browser must first commit the course URL, so its same-lesson Referer can authorize the media. The combined job checks both navigation methods, including six real directory clicks. The shared course document hints the first page's data, enabled audio and images through the same lesson-scoped asset handler. The hints contain only route names. They do not grant access or change the private store, digest checks, cache policy or cross-lesson denial. Concurrent requests can share the same locked metadata verification. A new file identity or a failed check triggers fresh verification.

Run `npm run verify:course-coverage --workspace @helpmath/web -- --load-renderers` to check the browser registry and every page. The combined browser job withholds private bytes. It requires the correct renderer to mount, report unavailable data and expose the exact fetch and image hints for each of the 88 localized openings. It rejects any individual opening script over 3 MiB decoded. This size check avoids depending on runner network speed. Production candidate and postflight still fetch and verify actual assets.

### Updating a course

Run `npm run check:registry --workspace @helpmath/demos` and `npm run verify:course-coverage --workspace @helpmath/web -- --load-renderers` from a clean Node 24 checkout after `npm ci`. Then run `node --test scripts/helpmath-vercel-ci.test.mjs scripts/verify-helpmath-cicd-service-identity.test.mjs`. A single-band edit must preserve the other band. Compare any intentional catalog change against the approved source, update the corresponding policy rows, ordered roster digests and tests together, and review the diff. Never calculate the expectations from the running website or reduce the expected counts just to pass a check.

Keep the two approved JSON indexes under `apps/web/.g678-preview-inputs/` and the original media and reviewed recordings in private storage. A missing object, changed bytes, wrong profile or lost lesson stops the protected check. Investigate the named course and resource type on that same candidate. Do not mark a pending or failed check as passed. These checks cover course availability and opening assets. They do not certify every page interaction, language rendering or recording.

The restored baseline was published separately via CLI at source `34dad4a3de13d468ea897e2a21f1daa97041921c`. Its 21,694-file input digest is recorded as `restoreInventorySha256` for provenance. Each Git release uses the actual checked-out main commit and the matching provider event and response fields. A CLI build cannot supply Git provenance or inherit the prior exception for manual promotion.

Observed installation ID: 145587056. The Owner explicitly authorized scoped reuse of its existing All repositories installation on 2026-09-28; do not narrow shared installation access or touch other repositories. Repository ID 1325197994 and owner ID 47708816 were observed through GitHub. Vercel now reports the exact repository and immutable owner IDs on the helpmath-web Git link. The policy records the observed installation and immutable IDs.

Production delivery requires the protected `helpmath-production` environment and the exact project status `Vercel - helpmath-web: production-smoke`. Keep the previous deployment available for rollback. Never bypass a missing, failed or pending check. A successful smoke does not grant Flash fidelity, formal lesson publication, listening review or permission to activate Nova, LRS or contact.

## Real provider event contract repair

Run 36424817371 proved that Actions receives no `github.event.installation.id`. Runtime origin validation now requires the GitHub-authenticated event sender ID `35613825`, login `vercel[bot]`, and type `Bot`, plus the existing immutable repository/workflow context. Client payload fields cannot supply these identities. If an installation ID is present it must match; if absent the receipt explicitly records null. Configured installation `145587056` remains an operator-verified repository/project binding, not per-event installation evidence. No Vercel token or stored GitHub credential is added.

The candidate schema matches the captured `ready` / `before_alias` event and validates optional alias metadata without following or assigning it. Promotion continues to require the separate promoted event, exact current main, OIDC candidate verification, protected noindex, deployment response provenance and public-domain postflight. The real captured event is a regression fixture; sender spoofing, payload-injected installation evidence, wrong phase and malformed aliases fail closed. A local test is not live OIDC or promotion proof.

## Runner OIDC request endpoint repair

Real production dispatch run `36443492803`, at main `1258c3f664496f9164720215054165d303b0be25`, passed event validation but stopped before token retrieval with `GitHub OIDC request origin drifted`. The old test incorrectly used the JWT issuer as the request endpoint. GitHub supplies `ACTIONS_ID_TOKEN_REQUEST_URL` independently; its [runner network reference](https://docs.github.com/en/actions/reference/runners/github-hosted-runners#communication-requirements-for-github-hosted-runners) documents `*.actions.githubusercontent.com` for token retrieval. The [official toolkit](https://github.com/actions/toolkit/blob/main/packages/core/src/oidc-utils.ts) consumes the response `value` field.

Only HTTPS runner-provided endpoints under that exact DNS suffix are accepted, with no credentials, non-default port, fragment or redirects. The JWT issuer remains exactly `https://token.actions.githubusercontent.com`, and all nine repository, environment, workflow and audience claims remain mandatory. Response metadata cannot substitute for a valid JWT. Tests cover the separate endpoint/issuer, metadata, lookalike hosts, insecure transport, redirects, missing JWT and issuer drift. Endpoint fixtures are synthetic contract tests, not captured runtime requests. Live OIDC success is still required before promotion; no token or credential-bearing request URL is recorded.

## Preview dispatch routing repair

Vercel sends `vercel.deployment.ready` for Preview deployments too, and the candidate workflow used a workflow-level concurrency group in front of the Owner-approved `helpmath-production` environment. On 2026-10-30 that meant:

- A Preview-triggered run from 2026-10-20 (`39386711393`) waited 10 days for approval, and every later run queued behind it.
- After the run was cancelled, Preview dispatches displaced the queued production dispatch for `b4411bb` (run `41090131278`, cancelled at 16:27:58 UTC). The run that was then approved was a Preview payload and correctly stopped with `dispatch environment is not production`.

The candidate job now runs only when `client_payload.environment` is `production`, and its concurrency group is on the job. Preview dispatches are skipped before the protected environment and never enter the queue.

The condition only routes events. A forged `production` payload still faces the Owner approval and the full GitHub-envelope, sender, project, branch, SHA and OIDC validation. The static verifier rejects a missing filter or a workflow-level queue.
