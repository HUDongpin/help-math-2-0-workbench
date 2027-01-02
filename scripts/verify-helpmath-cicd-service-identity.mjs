#!/usr/bin/env node

import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {readFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {readPolicy} from "./lib/helpmath-vercel-ci.mjs";

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

function includesAll(text, fragments, label) {
  for (const fragment of fragments) invariant(text.includes(fragment), `${label} omitted ${fragment}`);
}

// Owner-approved public recordings, 2027-01-01. The fingerprint covers exactly
// the 73 sorted repository paths (one LF each), each named by its SHA-256.
// A new file cannot authorize itself by adding an entry to a playback manifest.
const recordingRoot = "apps/web/server-assets/math-revisions/";
const recordingSet = "eba6a941bd30b278b4d1a802442cdacc0b2dcc094b7ef16bfe722ceb6be98ea1";
const digest = bytes => createHash("sha256").update(bytes).digest("hex");

export function publicElementaryRecordings(files) {
  const selected = files.filter(name => name.startsWith(recordingRoot)).sort();
  invariant(selected.length === 73 && digest(selected.join("\n") + "\n") === recordingSet,
    "Public elementary recording membership changed");
  return selected;
}

// An explicit git add -f can bypass ignores. Never print private object names.
export function validateCourseInputs(files) {
  const allowed = [
    "apps/web/.g678-preview-inputs/REGISTERED-COURSES.json",
    "apps/web/.g678-preview-inputs/assets/MANIFEST.json",
  ];
  const inputs = files.filter(name => name.startsWith("apps/web/.g678-preview-inputs"));
  invariant(inputs.length === allowed.length && allowed.every(name => inputs.includes(name)),
    "Only the two locked shared course indexes may be tracked");
  const released = files.some(name => name.startsWith(recordingRoot))
    ? new Set(publicElementaryRecordings(files)) : new Set();
  invariant(!files.some(name => !released.has(name) && (
    name.startsWith("packages/demos/.g678-glossary/") ||
    /^apps\/web\/(?:server-assets\/math-corrections|candidate-assets|public\/current-js-preview-assets|(?:server-assets|public)\/flash-assets\/courses)\//iu.test(name) ||
    /^(?:apps\/web|packages\/demos)\/.*(?:\/objects\/|\.(?:mp3|m4a|wav|flac|ogg|mp4|swf|fla)$)/iu.test(name))),
  "Private course media must stay outside the public repository");
}

export function validateServiceIdentityDocuments(documents) {
  const {
    candidateWorkflow,
    ciWorkflow,
    core,
    deploymentDoc,
    identityDoc,
    ignore,
    postflightWorkflow,
    runner,
  } = documents;
  for (const [label, text] of Object.entries(documents)) {
    invariant(typeof text === "string" && text.length > 0, `${label} is empty`);
  }

  includesAll(candidateWorkflow, [
    "vercel.deployment.ready",
    "vars.HELP_MATH_CICD_IDENTITY_ACTIVATED == 'true'",
    "github.event.client_payload.environment == 'production'",
    "group: helpmath-vercel-production-smoke",
    "environment: helpmath-production",
    "HELP_MATH_VERCEL_EVENT_INSTALLATION_ID: ${{ github.event.installation.id }}",
    "HELP_MATH_VERCEL_SENDER_LOGIN: ${{ github.event.sender.login }}",
    "HELP_MATH_VERCEL_SENDER_ID: ${{ github.event.sender.id }}",
    "HELP_MATH_VERCEL_SENDER_TYPE: ${{ github.event.sender.type }}",
    "HELP_MATH_GITHUB_REPOSITORY_ID: ${{ github.repository_id }}",
    "HELP_MATH_GITHUB_REPOSITORY_OWNER_ID: ${{ github.repository_owner_id }}",
    "HELP_MATH_GITHUB_WORKFLOW_REF: ${{ github.workflow_ref }}",
    "actions: read",
    "contents: read",
    "id-token: write",
    "statuses: write",
    "actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803",
    "actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38",
    "actions/upload-artifact@330a01c490aca151604b8cf639adc76d48f6c5d4",
    "vercel/repository-dispatch/actions/status@61881006269f0b5ac2cb186b198c54be6afe90e1",
    "name: \"Vercel - helpmath-web: production-smoke\"",
    "github_token: ${{ github.token }}",
    "HELP_MATH_VERCEL_INSTALLATION_ID: ${{ steps.payload.outputs.installation_id }}",
    "HELP_MATH_VERCEL_SENDER_LOGIN: ${{ steps.payload.outputs.sender_login }}",
    "HELP_MATH_VERCEL_SENDER_TYPE: ${{ github.event.sender.type }}",
    "persist-credentials: false",
    "--mode candidate",
  ], "candidate workflow");
  includesAll(postflightWorkflow, [
    "vercel.deployment.promoted",
    "vars.HELP_MATH_CICD_IDENTITY_ACTIVATED == 'true'",
    "HELP_MATH_VERCEL_EVENT_INSTALLATION_ID: ${{ github.event.installation.id }}",
    "HELP_MATH_VERCEL_SENDER_LOGIN: ${{ github.event.sender.login }}",
    "HELP_MATH_VERCEL_SENDER_ID: ${{ github.event.sender.id }}",
    "HELP_MATH_VERCEL_SENDER_TYPE: ${{ github.event.sender.type }}",
    "HELP_MATH_GITHUB_REPOSITORY_ID: ${{ github.repository_id }}",
    "HELP_MATH_GITHUB_REPOSITORY_OWNER_ID: ${{ github.repository_owner_id }}",
    "HELP_MATH_GITHUB_WORKFLOW_REF: ${{ github.workflow_ref }}",
    "actions: read",
    "contents: read",
    "statuses: write",
    "vercel/repository-dispatch/actions/status@61881006269f0b5ac2cb186b198c54be6afe90e1",
    "name: \"Vercel - helpmath-web: production-postflight\"",
    "github_token: ${{ github.token }}",
    "persist-credentials: false",
    "--mode postflight",
    "vercel-production-postflight.json",
  ], "postflight workflow");

  for (const [label, text] of [
    ["candidate workflow", candidateWorkflow],
    ["CI workflow", ciWorkflow],
    ["postflight workflow", postflightWorkflow],
    ["runner", runner],
  ]) {
    invariant(!text.includes("${{ secrets."), `${label} must not use stored GitHub secrets`);
    invariant(!/VERCEL_(?:TOKEN|ACCESS_TOKEN|AUTH_TOKEN)/u.test(text), `${label} must not use a Vercel token`);
    invariant(!/\bvercel\s+(?:deploy|promote|rollback)\b/u.test(text), `${label} must not invoke a Vercel mutation CLI`);
    invariant(!text.includes("api.vercel.com"), `${label} must not call the Vercel control-plane API`);
    invariant(!text.includes("pull_request_target"), `${label} must not use pull_request_target`);
  }
  // Preview deployment.ready events skip the job, so they must not share a
  // workflow-level concurrency group where they would cancel the queued
  // production run.
  invariant(!/^concurrency:/mu.test(candidateWorkflow), "candidate must queue only production runs with job-level concurrency");
  invariant(!postflightWorkflow.includes("id-token: write"), "postflight must not request an OIDC token");
  invariant(!postflightWorkflow.includes("environment: helpmath-production"), "postflight must not request a second promotion approval");
  invariant((candidateWorkflow.match(/vercel\/repository-dispatch\/actions\/status@/gu) ?? []).length === 1, "candidate must register exactly one Vercel status action");
  invariant((postflightWorkflow.match(/vercel\/repository-dispatch\/actions\/status@/gu) ?? []).length === 1, "postflight must register exactly one Vercel status action");

  includesAll(core, [
    "x-vercel-trusted-oidc-idp-token",
    "active policy requires the exact immutable GitHub repository_id claim",
    "validateGithubOidcClaims",
    "repository_id",
    "workflow_ref",
    "GitHub OIDC ${name} claim drifted",
    "dispatch installation id drifted",
    "dispatch sender id drifted",
    "operator-verified-project-binding-not-event-proof",
    "service identity policy is not active",
    "redirect: \"manual\"",
    "https://token.actions.githubusercontent.com",
    "response body exceeded the bounded size",
    "containsOidcToken: false",
    "formalPublishedReleaseClaim",
    "x-helpmath-deployment-digest",
    "digest === expected",
    "x-helpmath-vercel-project-id",
    "x-helpmath-vercel-deployment-url",
    "x-helpmath-git-commit-sha",
    "eventDeploymentIdentity",
    "observedDomainDeploymentIdentity",
    "eventToObservedDomainExactMatch",
    "await sweep(assets, inspectAsset)",
    "await verifyAssetResponse(check, response",
    "countAssetChecks(assets)",
    "typeof actual === \"string\" && actual === expected",
  ], "CI core");
  includesAll(runner, [
    "ACTIONS_ID_TOKEN_REQUEST_URL",
    "ACTIONS_ID_TOKEN_REQUEST_TOKEN",
    "HELP_MATH_VERCEL_INSTALLATION_ID",
    "HELP_MATH_GITHUB_REPOSITORY_ID",
    "HELP_MATH_GITHUB_REPOSITORY_OWNER_ID",
    "HELP_MATH_GITHUB_WORKFLOW_REF",
    "OIDC request installation id drifted",
    "OIDC request sender login drifted",
    "OIDC request sender type drifted",
    "::add-mask::",
    "GITHUB_OUTPUT",
    "flag: \"wx\"",
  ], "CI runner");
  invariant(!runner.includes("whoami"), "CI runner must not inspect a personal Vercel session");
  invariant(!runner.includes("keychain"), "CI runner must not inspect a keychain");

  includesAll(ignore, [".github/", "docs/", "scripts/*", "!scripts/g678-release-local.mjs",
    "apps/web/.g678-preview-inputs/assets/*", "!apps/web/.g678-preview-inputs/assets/MANIFEST.json",
    "apps/web/server-assets/math-corrections/"], ".vercelignore");
  const siteJob = ciWorkflow.slice(ciWorkflow.indexOf("\n  site:\n"));
  includesAll(siteJob, [
    "name: Site workspace",
    "run: npm run test:e2e",
    "node scripts/g678-release-local.mjs build apps/web/.g678-preview-inputs",
    "node scripts/verify-compiled-courses.mjs",
  ], "site job");
  const serviceIdentityJobStart = ciWorkflow.indexOf("  cicd-service-identity:\n");
  const workbenchJobStart = ciWorkflow.indexOf("\n  workbench:\n", serviceIdentityJobStart);
  invariant(serviceIdentityJobStart >= 0 && workbenchJobStart > serviceIdentityJobStart, "CI workflow must isolate the service-identity job from Workbench");
  const serviceIdentityJob = ciWorkflow.slice(serviceIdentityJobStart, workbenchJobStart);
  includesAll(serviceIdentityJob, [
    "name: CI/CD service identity",
    "actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803",
    "actions/setup-node@249970729cb0ef3589644e2896645e5dc5ba9c38",
    "persist-credentials: false",
    "npm ci",
    "node --test scripts/helpmath-vercel-ci.test.mjs scripts/verify-helpmath-cicd-service-identity.test.mjs",
    "node scripts/verify-helpmath-cicd-service-identity.mjs",
    "npm run check:registry --workspace @helpmath/demos",
    "npm run verify:course-coverage --workspace @helpmath/web -- --load-renderers",
    "node scripts/prepare-site-ci-assets.mjs",
    "npm run verify:asset-profiles:deployment --workspace @helpmath/web",
  ], "CI/CD service-identity job");
  invariant(!serviceIdentityJob.includes("npm run verify:workbench"), "service-identity release check must not depend on the private source-complete Workbench gate");
  invariant(!serviceIdentityJob.includes("npm run verify:sources"), "service-identity release check must not require ignored private source archives");
  invariant(!serviceIdentityJob.includes("\n        run: npm test\n"), "service-identity release check must not substitute the source-complete Workbench suite");
  invariant(!ciWorkflow.includes("id-token: write"), "ordinary CI must not request a GitHub OIDC token");
  invariant(!ciWorkflow.includes("statuses: write"), "ordinary CI must not write commit statuses");
  includesAll(identityDoc, [
    "prepared-not-activated",
    "Vercel for GitHub",
    "Trusted Sources",
    "HELP_MATH_CICD_IDENTITY_ACTIVATED",
    "repository Actions variable",
    "repository_id",
    "workflow_ref",
    "146 bilingual course routes",
    "304 total",
    "217 resource checks",
  ], "service-identity documentation");
  includesAll(deploymentDoc, [
    "CI/CD service-identity successor",
    "HELP_MATH_CICD_IDENTITY_ACTIVATED",
    "repository Actions variable",
    "Vercel Deployment Checks",
  ], "deployment documentation");
  return Object.freeze({
    candidateWorkflow: true,
    dispatchOriginBound: true,
    releaseCheckSeparateFromWorkbench: true,
    postflightWorkflow: true,
    storedProviderSecrets: 0,
    vercelControlPlaneTokens: 0,
    trustedOidcHeader: true,
    immutableGithubIdentity: true,
  });
}

export async function verifyHelpmathCicdServiceIdentity(projectRoot) {
  const files = {
    candidateWorkflow: ".github/workflows/vercel-production-smoke.yml",
    ciWorkflow: ".github/workflows/ci.yml",
    core: "scripts/lib/helpmath-vercel-ci.mjs",
    deploymentDoc: "docs/DEPLOYMENT.md",
    identityDoc: "docs/CI_CD_SERVICE_IDENTITY.md",
    ignore: ".vercelignore",
    postflightWorkflow: ".github/workflows/vercel-production-postflight.yml",
    runner: "scripts/helpmath-vercel-ci.mjs",
  };
  const entries = await Promise.all(Object.entries(files).map(async ([key, relative]) => [
    key,
    await readFile(path.join(projectRoot, relative), "utf8"),
  ]));
  const filesInGit = execFileSync("git", ["ls-files", "-z", "--", "apps/web", "packages/demos"],
    {cwd: projectRoot, encoding: "utf8", maxBuffer: 8 * 1024 * 1024});
  const tracked = filesInGit.split("\0");
  validateCourseInputs(tracked);
  // Check the index as well as the checkout, including before a local commit.
  // Symlinks and LFS pointer files cannot match an approved audio digest.
  for (const name of publicElementaryRecordings(tracked)) {
    const sha = path.basename(name, ".mp3");
    const staged = execFileSync("git", ["show", ":" + name], {cwd: projectRoot});
    invariant(digest(staged) === sha && digest(await readFile(path.join(projectRoot, name))) === sha,
      "Public elementary recording bytes changed");
  }
  const policy = await readPolicy(path.join(projectRoot, ".github", "helpmath-vercel-production-policy.json"));
  const summary = validateServiceIdentityDocuments(Object.fromEntries(entries));
  return {policy, summary};
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const result = await verifyHelpmathCicdServiceIdentity(projectRoot);
  process.stdout.write(`${JSON.stringify({
    status: result.policy.status,
    repository: result.policy.repository,
    vercelAppInstallationId: result.policy.github.vercelApp.installationId,
    githubRepositoryId: result.policy.trustedSource.claims.repository_id,
    githubRepositoryOwnerId: result.policy.trustedSource.claims.repository_owner_id,
    vercelProjectId: result.policy.vercel.projectId,
    ...result.summary,
  }, null, 2)}\n`);
}
