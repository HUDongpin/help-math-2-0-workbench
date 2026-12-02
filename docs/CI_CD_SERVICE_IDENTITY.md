# HELP Math CI/CD service-identity successor

Policy status: **active**, with observed provider IDs. Workflow execution remains disabled while the repository activation variable is absent. The former prepared-not-activated state is retained only in negative-test fixtures. This successor covers 29 lessons / 1,751 placements, 58 bilingual course routes, two roots and six negative routes (66 total). It preserves the existing Vercel for GitHub event-origin checks, exact project/SHA/deployment response provenance, Trusted Sources OIDC and read-only postflight. A passing static CI job is package validation, not proof that remote activation or deployment succeeded.

Observed installation ID: 145587056. The Owner explicitly authorized scoped reuse of its existing All repositories installation on 2026-09-28; do not narrow shared installation access or touch other repositories. Repository ID 1325197994 and owner ID 47708816 were observed through GitHub. Vercel now reports the exact repository and immutable owner IDs on the helpmath-web Git link. The policy records the observed installation and immutable IDs.

The repository Actions variable HELP_MATH_CICD_IDENTITY_ACTIVATED remains absent. Activation requires exact repository_id, repository_owner_id and workflow_ref claims, production environment, main ref and repository_dispatch event in the project-only Trusted Sources rule. No stored provider secret, protection bypass, Owner launcher or control-plane API belongs in the workflows.

The proposed apps/web/next.config.ts change supplies build-fixed project ID, deployment URL and Git SHA headers. Missing or invalid provider fields remain unavailable and fail the smoke check. The Owner approved this exact successor inventory on 2026-09-28. Preserve protected Preview, independent final-HEAD approval, last-push approval, stale-review dismissal and required GitHub App checks.

Keep production automatic alias assignment disabled during bootstrap. Vercel Deployment Checks must require the exact production-smoke status before any public promotion. A first status-seeding build may not receive production domains. If the provider cannot establish the required check without an unguarded alias window, stop that dependent transition. Never force-promote or weaken provenance to get a green result.

After the approved application and service package are reviewed and merged, verify main, build inventory, project Git binding and protection before activation. Configure only this project's Trusted Sources and Deployment Checks. Candidate smoke checks all 66 routes and protected noindex; postflight binds all response provenance to the promoted event and verifies the apex redirect. Keep the previous production deployment for scoped rollback.

Neither package tests nor deployment evidence establishes lesson publication, Flash fidelity, listening, strict completion or Nova acceptance. Report missing authorization, identity, source, binding or protection checks individually and continue independent authorized work.

Exact proposed upload inventory: `73f4b73d96d2fbd3f1e0585ce7cce09ea53dd29ae956df8f95e25c4aac930d32`, 16,825 files, 1,811,016,466 bytes. The policy digest is an admission constraint; the release operator must independently rehash the full upload inventory and join it to provider source metadata. A static digest comparison alone is not remote source proof.

The project-only Trusted Sources rule was saved and read back with all nine policy claims plus an additional exact immutable subject: `repo:HUDongpin@47708816/help-math-2-0-workbench@1325197994:environment:helpmath-production`. The prefix came from GitHub's repository OIDC configuration API (`use_immutable_subject=true`); only Production is targeted. Domain auto-assignment remains off. No successful end-to-end OIDC dispatch or Deployment Checks promotion is claimed until actual protected-main runs pass.

## Real provider event contract repair

Run 36424817371 proved that Actions receives no `github.event.installation.id`. Runtime origin validation now requires the GitHub-authenticated event sender ID `35613825`, login `vercel[bot]`, and type `Bot`, plus the existing immutable repository/workflow context. Client payload fields cannot supply these identities. If an installation ID is present it must match; if absent the receipt explicitly records null. Configured installation `145587056` remains an operator-verified repository/project binding, not per-event installation evidence. No Vercel token or stored GitHub credential is added.

The candidate schema matches the captured `ready` / `before_alias` event and validates optional alias metadata without following or assigning it. Promotion continues to require the separate promoted event, exact current main, OIDC candidate verification, protected noindex, deployment response provenance and public-domain postflight. Protected noindex here is the candidate-deployment smoke, before promotion. It does not describe crawl policy on `https://www.helpmath.ai`. That host is indexable under the decision in merged PR #36: `robots.txt` allows crawling, and HTML is indexable, except the draft legal pages, which stay `noindex`. See `README.md`. Issue #67 confirms the public route surface and is not a finding that this indexing is a misconfiguration. The real captured event is a regression fixture; sender spoofing, payload-injected installation evidence, wrong phase and malformed aliases fail closed. A local test is not live OIDC or promotion proof.

## Runner OIDC request endpoint repair

Real production dispatch run `36443492803`, at main `1258c3f664496f9164720215054165d303b0be25`, passed event validation but stopped before token retrieval with `GitHub OIDC request origin drifted`. The old test incorrectly used the JWT issuer as the request endpoint. GitHub supplies `ACTIONS_ID_TOKEN_REQUEST_URL` independently; its [runner network reference](https://docs.github.com/en/actions/reference/runners/github-hosted-runners#communication-requirements-for-github-hosted-runners) documents `*.actions.githubusercontent.com` for token retrieval. The [official toolkit](https://github.com/actions/toolkit/blob/main/packages/core/src/oidc-utils.ts) consumes the response `value` field.

Only HTTPS runner-provided endpoints under that exact DNS suffix are accepted, with no credentials, non-default port, fragment or redirects. The JWT issuer remains exactly `https://token.actions.githubusercontent.com`, and all nine repository, environment, workflow and audience claims remain mandatory. Response metadata cannot substitute for a valid JWT. Tests cover the separate endpoint/issuer, metadata, lookalike hosts, insecure transport, redirects, missing JWT and issuer drift. Endpoint fixtures are synthetic contract tests, not captured runtime requests. Live OIDC success is still required before promotion; no token or credential-bearing request URL is recorded.

## Preview dispatch routing repair

Vercel sends `vercel.deployment.ready` for Preview deployments too, and the candidate workflow used a workflow-level concurrency group in front of the Owner-approved `helpmath-production` environment. On 2026-10-30 that meant:

- A Preview-triggered run from 2026-10-20 (`39386711393`) waited 10 days for approval, and every later run queued behind it.
- After the run was cancelled, Preview dispatches displaced the queued production dispatch for `b4411bb` (run `41090131278`, cancelled at 16:27:58 UTC). The run that was then approved was a Preview payload and correctly stopped with `dispatch environment is not production`.

The candidate job now runs only when `client_payload.environment` is `production`, and its concurrency group is on the job. Preview dispatches are skipped before the protected environment and never enter the queue.

The condition only routes events. A forged `production` payload still faces the Owner approval and the full GitHub-envelope, sender, project, branch, SHA and OIDC validation. The static verifier rejects a missing filter or a workflow-level queue.
