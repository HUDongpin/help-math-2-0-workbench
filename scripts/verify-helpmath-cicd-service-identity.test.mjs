import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import {fileURLToPath} from "node:url";
import {
  validateServiceIdentityDocuments,
  validateCourseInputs,
  publicElementaryRecordings,
  verifyHelpmathCicdServiceIdentity,
} from "./verify-helpmath-cicd-service-identity.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function checkedInDocuments() {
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
  return Object.fromEntries(await Promise.all(Object.entries(files).map(async ([key, relative]) => [
    key,
    await readFile(path.join(projectRoot, relative), "utf8"),
  ])));
}

test("checked-in service identity package is secretless and activation-gated", async () => {
  const result = await verifyHelpmathCicdServiceIdentity(projectRoot);
  assert.equal(result.policy.status, "active");
  assert.equal(result.summary.storedProviderSecrets, 0);
  assert.equal(result.summary.vercelControlPlaneTokens, 0);
  assert.equal(result.summary.trustedOidcHeader, true);
  assert.equal(result.summary.dispatchOriginBound, true);
  assert.equal(result.summary.immutableGithubIdentity, true);
  assert.equal(result.summary.releaseCheckSeparateFromWorkbench, true);
});

test("static verifier requires a source-independent release check", async () => {
  const base = await checkedInDocuments();
  const withoutReleaseJob = base.ciWorkflow.replace(
    /  cicd-service-identity:\n[\s\S]*?(?=\n  workbench:\n)/u,
    "",
  );
  assert.throws(
    () => validateServiceIdentityDocuments({...base, ciWorkflow: withoutReleaseJob}),
    /must isolate the service-identity job/u,
  );
});

test("static verifier requires an exact event-to-public-deployment evidence join", async () => {
  const base = await checkedInDocuments();
  const withoutObservedIdentity = base.core.replace(
    "observedDomainDeploymentIdentity",
    "removedObservedDomainDeploymentIdentity",
  );
  assert.throws(
    () => validateServiceIdentityDocuments({...base, core: withoutObservedIdentity}),
    /omitted observedDomainDeploymentIdentity/u,
  );
});

test("static verifier rejects a Vercel token fallback", async () => {
  const base = await checkedInDocuments();
  assert.throws(
    () => validateServiceIdentityDocuments({...base, candidateWorkflow: `${base.candidateWorkflow} VERCEL_TOKEN`}),
    /must not use a Vercel token/u,
  );
});

test("static verifier rejects a stored GitHub secret and a promotion CLI", async () => {
  const documents = await checkedInDocuments();
  assert.throws(
    () => validateServiceIdentityDocuments({
      ...documents,
      candidateWorkflow: `${documents.candidateWorkflow}\nrun: \${{ secrets.DEPLOY_TOKEN }}`,
    }),
    /stored GitHub secrets/u,
  );
  assert.throws(
    () => validateServiceIdentityDocuments({
      ...documents,
      candidateWorkflow: `${documents.candidateWorkflow}\nrun: vercel promote production`,
    }),
    /must not invoke a Vercel mutation CLI/u,
  );
});


test("service identity requires the clean-checkout asset restoration", async () => {
  const base = await checkedInDocuments();
  const withoutRestore = base.ciWorkflow.replace("node scripts/prepare-site-ci-assets.mjs", "removed-restore-command");
  assert.throws(() => validateServiceIdentityDocuments({...base, ciWorkflow: withoutRestore}), /omitted node scripts\/prepare-site-ci-assets/u);
});

test("the independent release job must verify coverage of both course bands", async () => {
  const base = await checkedInDocuments();
  const command = "npm run verify:course-coverage --workspace @helpmath/web";
  const ciWorkflow = base.ciWorkflow.replace(command, "echo coverage-skipped");
  assert.notEqual(ciWorkflow, base.ciWorkflow);
  assert.throws(
    () => validateServiceIdentityDocuments({...base, ciWorkflow}),
    /omitted npm run verify:course-coverage/u,
  );
});

test("release documentation must count the complete bilingual sweep", async () => {
  const base = await checkedInDocuments();
  for (const [current, obsolete] of [
    ["146 bilingual course routes", "58 bilingual course routes"],
    ["304 total", "66 total"],
    ["217 resource checks", "0 resource checks"],
  ]) {
    const identityDoc = base.identityDoc.replaceAll(current, obsolete);
    assert.notEqual(identityDoc, base.identityDoc);
    assert.throws(
      () => validateServiceIdentityDocuments({...base, identityDoc}),
      new RegExp("omitted " + current, "u"),
    );
  }
});

test("candidate smoke skips preview dispatches before the protected environment", async () => {
  const base = await checkedInDocuments();
  const withoutProductionFilter = base.candidateWorkflow.replace(
    " && github.event.client_payload.environment == 'production'",
    "",
  );
  assert.throws(
    () => validateServiceIdentityDocuments({...base, candidateWorkflow: withoutProductionFilter}),
    /omitted github\.event\.client_payload\.environment == 'production'/u,
  );
});

test("candidate smoke keeps its concurrency queue on the production-only job", async () => {
  const base = await checkedInDocuments();
  const workflowLevelQueue = base.candidateWorkflow.replace(
    "jobs:\n",
    "concurrency:\n  group: helpmath-vercel-production-smoke\n  cancel-in-progress: false\n\njobs:\n",
  );
  assert.notEqual(workflowLevelQueue, base.candidateWorkflow);
  assert.throws(
    () => validateServiceIdentityDocuments({...base, candidateWorkflow: workflowLevelQueue}),
    /queue only production runs with job-level concurrency/u,
  );
});

test("only the two metadata documents may enter the shared inputs tree", () => {
  const allowed = ["apps/web/.g678-preview-inputs/REGISTERED-COURSES.json",
    "apps/web/.g678-preview-inputs/assets/MANIFEST.json"];
  validateCourseInputs(allowed);
  assert.throws(() => validateCourseInputs(allowed.slice(1)), /locked shared/u);
  for (const file of ["apps/web/.g678-preview-inputs/assets/objects/ab/private",
    "apps/web/server-assets/math-corrections/objects/private", "packages/demos/src/private.mp3",
    "packages/demos/.g678-glossary/shared-geo001-l12.json",
    "apps/web/public/flash-assets/courses/private"]) {
    assert.throws(() => validateCourseInputs([...allowed, file]), /locked shared|Private course media/u);
  }
});

test("neither a source-only CI run nor a document-only deployment can pass", async () => {
  const base = await checkedInDocuments();
  for (const [key, line] of [["ciWorkflow", "node scripts/verify-compiled-courses.mjs"],
    ["core", "await sweep(assets, inspectAsset)"]]) {
    const changed = base[key].replace(line, "");
    assert.throws(() => validateServiceIdentityDocuments({...base, [key]: changed}), /omitted/u);
  }
});

test("only the approved G3 L1 and G4 L2 recordings are public", async () => {
  const pins = new Set();
  for (const kind of ["lesson", "quiz"]) {
    const file = path.join(projectRoot, "packages/demos/src", `math-${kind}-readings.json`);
    const readings = JSON.parse(await readFile(file, "utf8"));
    for (const [key, row] of Object.entries(readings)) {
      assert.match(key, kind === "quiz" ? /^courses\/course-g03-l01-fq-00[23]\/audio\//u
        : /^courses\/course-g04-l02-(?:in|ti)-[0-9]{3}\/audio\//u);
      pins.add(`apps/web/server-assets/math-revisions/${row.sha256}.mp3`);
    }
  }
  const approved = publicElementaryRecordings([...pins]);
  assert.equal(approved.length, 73);
  const extra = "apps/web/server-assets/math-revisions/" + "a".repeat(64) + ".mp3";
  for (const denied of [[], approved.slice(1), [...approved, extra], [...approved.slice(1), extra]]) {
    assert.throws(() => publicElementaryRecordings(denied), /membership changed/u);
  }
  const locked = ["apps/web/.g678-preview-inputs/REGISTERED-COURSES.json",
    "apps/web/.g678-preview-inputs/assets/MANIFEST.json"];
  validateCourseInputs([...locked, ...approved]);
  assert.throws(() => validateCourseInputs([...locked, ...approved, "packages/demos/src/unapproved.mp3"]),
    /Private course media/u);
});
