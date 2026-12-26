# HELP Math Website Deployment

## CI/CD service-identity successor

Use the existing public `HUDongpin/help-math-2-0-workbench` repository and its protected `main` branch for both grade bands. The Vercel project is `helpmath-web`. The canonical origin is `https://www.helpmath.ai`. The apex redirects to it. No new repository, project or DNS setup is needed for course updates.

1. Open a pull request with the complete G3–G8 catalog. Keep `Site workspace` and `CI/CD service identity` required and up to date. Both run on **every** pull request. The separate `Workbench` job also tests migration tooling. Private source archives stay outside Git.
2. Keep both production profiles enabled. Set `HELP_MATH_1751_PUBLIC_PRODUCTION` to `current-js-1751-public-production-v1` and `CURRENT_JS_SHOWCASE_G5_L4_AUDIO_ENABLED` to `true`. Maintain the isolated production private store binding between `HELP_MATH_G678_PRODUCTION_STORE_ID` and `BLOB_STORE_ID`. Keep LRS and local authentication disabled for the public guest trial and teacher demo. Keep loopback flags off Vercel. Preview has its own protected settings.
3. The repository Actions variable `HELP_MATH_CICD_IDENTITY_ACTIVATED` activates the production workflow. Keep Vercel Deployment Checks and the `helpmath-production` environment review in place. Verify the checked-out main SHA, the Vercel event and the protected deployment before release. Run the same checks on the live domain after promotion. See [the release checks](CI_CD_SERVICE_IDENTITY.md) for the roster, resource checks and failure handling.

## Historical launch reference

The sections below describe the original launch and recovery setup. Use the current protected workflow above for routine course releases. Keep original files in the separate private archive described in [ARCHIVE.md](./ARCHIVE.md).

The original project settings are recorded below.

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Root Directory | `apps/web` |
| Include source files outside Root Directory | Enabled; required for the root lockfile, `catalog/`, and `packages/demos/` |
| Production Branch | `main` |
| Node.js | 24.x |
| Install Command | `npm ci` using the repository-root `package-lock.json` |
| Build Command | `npm run build` in `apps/web` |
| Output Directory | Next.js default; do not override |

The public application is an npm-workspace consumer of the generated dynamic
registry in `packages/demos/` and the catalog in `catalog/`, including
`catalog/lesson-releases.json` and `catalog/completion-ledger.json`. Vercel
therefore must include source files outside `apps/web`; the root
`.vercelignore` still excludes the legacy source archive, migrations,
full-frame evidence, Ruffle, and workbench-only files. Do not add a second
application lockfile or copy live migrations into the web app.
`catalog/completion-ledger.json` records strict migrations only. It does not
fail-close production. What `www.helpmath.ai` publishes is governed by
`catalog/lesson-releases.json` plus the existing showcase and environment
flags, which is a weaker gate. Rebuilding the completion ledger does not
publish or withdraw a lesson. See `README.md`. See Vercel's
[monorepo guide](https://vercel.com/docs/monorepos) and
[shared-package FAQ](https://vercel.com/docs/monorepos/monorepo-faq).

For a private repository owned by a GitHub organization, each commit author whose commit triggers a deployment must also be a member of the Vercel Pro team and have the GitHub identity connected to Vercel. Vercel documents this restriction in [Deploying private Git repositories](https://vercel.com/docs/git#deploying-private-git-repositories).

Enable **Standard Protection** with Vercel Authentication. It protects Preview deployments and generated deployment URLs while leaving the current production custom domain public. Password protection is not assumed because it requires an additional Pro add-on under Vercel's current policy. See [Deployment Protection](https://vercel.com/docs/deployment-protection).

## 3. Environment variables

Configure values in Vercel Project Settings, scoped separately to Production, Preview, and Development. Never copy `.env` files or secrets into Git.

| Variable | Production | Preview / Development |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://www.helpmath.ai` | Canonical production URL unless a feature explicitly needs its Preview origin |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Production widget key restricted to HELP Math hostnames | Cloudflare test key or a separate non-production widget |
| `TURNSTILE_SECRET_KEY` | Matching production secret | Matching test/non-production secret |
| `RESEND_API_KEY` | Production key with minimum required access | Separate restricted test key where available |
| `SUPPORT_TO_EMAIL` | `support@helpmath.ai` | A controlled test mailbox; never the live student-support queue |
| `SUPPORT_FROM_EMAIL` | `HELP Math <support@helpmath.ai>` after sender verification | Verified non-production sender |

Changing a Vercel variable affects only new deployments, so redeploy after every environment change. Vercel documents the environment scopes and behavior in [Environment variables](https://vercel.com/docs/environment-variables).

Before enabling Resend, inventory existing mail DNS. Add only the exact verification records supplied for the selected sending identity. Never replace the current apex MX, SPF, DKIM, DMARC, or mailbox-provider verification records. If a record conflicts, stop and coordinate with the mail administrator instead of merging or deleting it.

## 4. Preview and production release

Every pull request must receive a protected Vercel Preview. Verify the exact commit SHA, then run the launch acceptance suite against that URL:

- English and Spanish navigation, locale persistence, metadata, canonical and alternate-language links.
- Contact validation, Turnstile failure/success paths, delivery to the environment's test mailbox, and absence of student data storage.
- Approved demos, deterministic frame mode, Replay, keyboard use, reduced motion, responsive layouts, and no FLA/SWF/Ruffle requests.
- No serious axe findings, console errors, mixed content, broken internal links, or unexpected network destinations.
- Preview responses remain non-indexable and the protected URL is not publicly accessible without authorized Vercel access.
- Indexing on `https://www.helpmath.ai` is already open (merged PR #36). On that host, `robots.txt` allows crawling (`Allow: /`, with the non-public disallows in `apps/web/lib/search-indexing.ts`) and HTML is indexable. Draft `/privacy` and `/terms`, in English and Spanish, stay `noindex, follow` and out of the sitemap. Every other host stays non-indexable. Issue #67 confirms the public route surface; open indexing is the earlier decision, not a misconfiguration. The route list is in `README.md`. Do not change robots, the proxy allowlist, or launch gates from this runbook entry.

Accepted cache exception: content-hashed lesson backgrounds under `/lesson-backgrounds/` are served `public, max-age=31536000, immutable`. They are public, decorative bytes whose URL changes with their SHA-256, so a browser may keep a cached copy after a lesson is unpublished; the lesson page itself stays gated and no-store.

For the initial controlled-release period, keep `main` as the Production Branch but disable **Production → Branch Tracking → Auto-assign Custom Production Domains**. A merge then creates a staged production deployment with Production environment variables without moving `www.helpmath.ai`. After acceptance, select that exact deployment and **Promote** it. This is Vercel's documented [staged production deployment](https://vercel.com/docs/deployments/promoting-a-deployment#staging-and-promoting-a-production-deployment) flow.

When the owner decides automatic releases are mature, re-enable domain auto-assignment. Do not change that policy silently; record the date and approver in the launch log.

## 5. Namecheap DNS cutover

Do not change nameservers. At least 48 hours before cutover, export or screenshot the entire Namecheap Advanced DNS zone and record current answers:

```bash
dig +short A helpmath.ai
dig +short CNAME www.helpmath.ai
dig +short MX helpmath.ai
dig +short TXT helpmath.ai
dig +short TXT _dmarc.helpmath.ai
```

Lower the TTL only for the website records that will change. Do not alter MX or mail-related TXT/CNAME records.

1. Add both `www.helpmath.ai` and `helpmath.ai` to the Vercel project.
2. Make `www.helpmath.ai` primary and configure the apex domain to permanently redirect to `www` in Vercel Domains settings.
3. In Namecheap, set `www` to the exact CNAME target shown by this Vercel project. Set the apex `@` A record to the exact value Vercel shows. Do not copy addresses from an old runbook because Vercel can provide project-specific values.
4. Remove only conflicting old website A/AAAA/CNAME records after they have been captured in the rollback log. Leave MX, SPF, DKIM, DMARC, CAA, and ownership-verification records intact unless their responsible provider explicitly instructs otherwise.
5. Wait for Vercel to report valid configuration and issue TLS before declaring cutover complete.

Vercel recommends `www` as the primary domain with an apex redirect because a subdomain can use CNAME routing; see [Deploying and redirecting domains](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting). Namecheap's mail-authentication record format is documented in [TXT/SPF/DKIM/DMARC records](https://www.namecheap.com/support/knowledgebase/article.aspx/317/2237/how-do-i-add-txtspfdkimdmarc-records-for-my-domain/).

## 6. Post-cutover checks

Run these checks from at least two networks after DNS propagation:

```bash
curl -sS -I https://www.helpmath.ai/
curl -sS -I https://helpmath.ai/
curl -sS -I https://www.helpmath.ai/ruffle
curl -sS -I https://www.helpmath.ai/flash/example.swf
```

Acceptance requires:

- `www` returns `200` with a valid certificate and the expected release identifier.
- Apex returns a permanent `301` or `308` whose `Location` uses `https://www.helpmath.ai/` and preserves the path/query.
- Archive/Ruffle/SWF probes return `404`; inspect the deployment's Source view as an additional check.
- Contact mail reaches `support@helpmath.ai`; Reply-To is the submitter, while From remains the verified HELP Math sender.
- MX and mail-authentication answers match the pre-cutover inventory and a real inbound/outbound mailbox test succeeds.
- Vercel Runtime Logs show no new application errors, unexpected outbound endpoints, or secrets/PII.

Because there is currently no confirmed administrative control of `helpprogram.net`, this release is a new-domain launch, not a completed SEO domain migration. Keep the old-to-new URL map ready, but do not claim migration parity until the old host serves verified page-level permanent redirects.

## 7. Rollback

Before cutover, identify the last known-good production deployment and retain the previous website DNS answers.

- Application failure after promotion: use Vercel **Instant Rollback** to the recorded deployment, then repeat the production smoke checks. A rollback also pauses automatic production-domain assignment until a later deployment is promoted; do not assume subsequent pushes are live.
- DNS/TLS failure: restore only the prior website A/AAAA/CNAME records from the launch log. Do not roll back or edit mail records.
- Contact delivery failure: disable or replace the public contact call-to-action with the documented support fallback in a reviewed deployment; never expose an unverified sender or silently discard requests.

Vercel Pro can roll back to eligible deployments that previously served a production domain; details and caveats are in [Instant Rollback](https://vercel.com/docs/instant-rollback). Record incident time, release SHA, deployment IDs, DNS changes, decision owner, and verification evidence.
