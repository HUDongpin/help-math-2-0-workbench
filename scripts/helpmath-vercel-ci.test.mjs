import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {countAssetChecks, lessonBackground, openingAssets} from "./lib/helpmath-course-assets.mjs";
import {readFile} from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";
import {
  DEPLOYMENT_DIGEST_HEADER,
  checkLessonResponse,
  requestGithubOidcToken,
  runSmoke,
  validateDispatch,
  validateGithubOidcClaims,
  validatePolicy,
} from "./lib/helpmath-vercel-ci.mjs";

const checkedInPolicy = validatePolicy(JSON.parse(await readFile(
  new URL("../.github/helpmath-vercel-production-policy.json", import.meta.url),
  "utf8",
)));
const preparedFixture = structuredClone(checkedInPolicy);
preparedFixture.status = "prepared-not-activated";
preparedFixture.github.vercelApp.installationId = null;
preparedFixture.trustedSource.claims.repository_id = null;
preparedFixture.trustedSource.claims.repository_owner_id = null;
const policy = validatePolicy(preparedFixture);

const nextConfigSource = await readFile(
  new URL("../apps/web/next.config.ts", import.meta.url),
  "utf8",
);
const activePolicy = validatePolicy({
  ...structuredClone(policy),
  status: "active",
  github: {
    ...structuredClone(policy.github),
    vercelApp: {
      ...structuredClone(policy.github.vercelApp),
      installationId: "12345678",
    },
  },
  trustedSource: {
    ...structuredClone(policy.trustedSource),
    claims: {
      ...structuredClone(policy.trustedSource.claims),
      repository_id: "987654321",
      repository_owner_id: "1234567",
    },
  },
});

const gitSha = "b2263fad156054239a74acdbf4b94048c9a45f69";
const deploymentId = "dpl_2YL2yrWS3618VGQB36nusPt7yLhB";
const deploymentUrl = "https://helpmath-example-team.vercel.app";

function provenanceHeaders(overrides = {}) {
  const provenance = {
    projectId: activePolicy.vercel.projectId,
    deploymentUrl,
    gitSha,
    ...overrides,
  };
  return {
    [DEPLOYMENT_DIGEST_HEADER]: createHash("sha256").update(JSON.stringify([
      provenance.projectId, provenance.deploymentUrl, provenance.gitSha,
    ])).digest("hex"),
  };
}

function workflowContext(overrides = {}, mode = "candidate") {
  return {
    eventName: "repository_dispatch",
    ref: "refs/heads/main",
    repository: activePolicy.repository,
    repositoryId: activePolicy.trustedSource.claims.repository_id,
    repositoryOwner: activePolicy.trustedSource.claims.repository_owner,
    repositoryOwnerId: activePolicy.trustedSource.claims.repository_owner_id,
    workflowRef: mode === "candidate"
      ? activePolicy.github.candidateWorkflowRef
      : activePolicy.github.postflightWorkflowRef,
    ...overrides,
  };
}

function jwt(payload) {
  const header = Buffer.from(JSON.stringify({alg: "RS256", typ: "JWT"})).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.test-signature`;
}

function payload({mode = "candidate", overrides = {}} = {}) {
  const value = {
    environment: "production",
    git: {ref: "main", sha: gitSha, shortSha: gitSha.slice(0, 9)},
    id: deploymentId,
    project: {id: activePolicy.vercel.projectId, name: activePolicy.vercel.projectName},
    state: mode === "candidate" ? {type: "ready", detail: "before_alias"} : {type: "promoted"},
    url: deploymentUrl,
  };
  return Object.assign(value, overrides);
}

test("policy fixes one secretless Vercel Git and GitHub OIDC boundary", () => {
  assert.equal(policy.status, "prepared-not-activated");
  assert.equal(policy.github.vercelApp.installationId, null);
  assert.equal(policy.trustedSource.claims.repository_id, null);
  assert.equal(policy.trustedSource.claims.repository_owner_id, null);
  assert.equal(policy.activationVariableScope, "repository-actions-variable");
  assert.equal(policy.github.environment, "helpmath-production");
  assert.equal(policy.trustedSource.claims.workflow_ref, "HUDongpin/help-math-2-0-workbench/.github/workflows/vercel-production-smoke.yml@refs/heads/main");
  assert.equal(policy.trustedSource.header, "x-vercel-trusted-oidc-idp-token");
  assert.equal(policy.schemaVersion, 4);
  assert.equal(policy.releaseBoundary.restoreInventorySha256, "7452aaba3bb963d56800c9a2adce6f025b2164b4594b4c84ac66f82a0bbdd41c");
  assert.equal(policy.releaseBoundary.currentJsLessons, 73);
  assert.equal(policy.releaseBoundary.currentJsPagePlacements, 4033);
  assert.deepEqual(
    Object.values(policy.releaseBoundary).filter((value) => typeof value === "boolean"),
    [false, false, false, false, false],
  );
});

test("the restored roster preserves every grade and shared module, including nonconsecutive lesson numbers", () => {
  const courses = policy.routes.courses;
  assert.equal(courses.length, 73);
  assert.equal(new Set(courses.map(row => row.releaseId)).size, 73);
  assert.equal(new Set(courses.map(row => row.firstAnimationId)).size, 73);
  const twelve = Array.from({length: 12}, (_, index) => index + 1);
  for (const [group, lessons, pages] of [
    ["3", [1, 2, 3, 4, 5, 6, 8, 9], 546],
    ["4", twelve, 645],
    ["5", [1, 2, 3, 4, 5, 6, 7, 8, 13], 560],
    ["shared/alg001", twelve, 647],
    ["shared/dat001", twelve.slice(0, 8), 402],
    ["shared/geo001", twelve, 595],
    ["shared/nms002", twelve, 638],
  ]) {
    const prefix = `/courses/${group}/`;
    const rows = courses.filter(row => row.path.startsWith(prefix));
    assert.deepEqual(rows.map(row => row.path).sort(), lessons.map(number => prefix + number).sort());
    assert.equal(rows.reduce((sum, row) => sum + row.pageCount, 0), pages, group);
  }
  assert.equal(policy.routes.forbidden.length, 8);
  for (const prefix of ["", "/es"]) {
    assert.ok(policy.routes.forbidden.includes(prefix + "/courses/shared/dat001/9"));
  }
});

test("application responses expose only fail-closed build provenance fields", () => {
  assert.match(nextConfigSource, /source: '\/:path\*'/u);
  assert.match(nextConfigSource, new RegExp(DEPLOYMENT_DIGEST_HEADER, "iu"));
  assert.doesNotMatch(nextConfigSource, /X-Helpmath-(?:Vercel-Project-ID|Vercel-Deployment-URL|Git-Commit-SHA)/iu);
  assert.match(nextConfigSource, /process\.env\.VERCEL_PROJECT_ID/u);
  assert.match(nextConfigSource, /process\.env\.VERCEL_URL/u);
  assert.match(nextConfigSource, /process\.env\.VERCEL_GIT_COMMIT_SHA/u);
  assert.match(nextConfigSource, /'unavailable'/u);
});

test("policy cannot activate without all three observed provider identity IDs", () => {
  const activationBase = {
    ...structuredClone(policy),
    status: "active",
    github: {
      ...structuredClone(policy.github),
      vercelApp: {
        ...structuredClone(policy.github.vercelApp),
        installationId: "12345678",
      },
    },
  };
  assert.throws(() => validatePolicy(activationBase), /repository_id claim/iu);
  activationBase.trustedSource.claims.repository_id = "987654321";
  assert.throws(() => validatePolicy(activationBase), /repository_owner_id claim/iu);
});

test("candidate dispatch binds the exact project, production main SHA, and deployment", () => {
  const result = validateDispatch({
    action: "vercel.deployment.ready",
    payload: payload(),
    checkoutSha: gitSha,
    eventOrigin: {installationId: "12345678", senderId: "35613825", senderLogin: "vercel[bot]", senderType: "Bot"},
    workflowContext: workflowContext(),
    mode: "candidate",
    policy: activePolicy,
  });
  assert.deepEqual(result, {
    deploymentId,
    deploymentUrl,
    githubAppInstallationId: "12345678",
    eventInstallationId: "12345678",
    githubAppSenderId: "35613825",
    githubAppSenderLogin: "vercel[bot]",
    gitRef: "refs/heads/main",
    gitSha,
    projectId: activePolicy.vercel.projectId,
    projectName: activePolicy.vercel.projectName,
  });
});

test("postflight dispatch requires the promoted event and state", () => {
  const result = validateDispatch({
    action: "vercel.deployment.promoted",
    payload: payload({mode: "postflight"}),
    checkoutSha: gitSha,
    eventOrigin: {installationId: "12345678", senderId: "35613825", senderLogin: "vercel[bot]", senderType: "Bot"},
    workflowContext: workflowContext({}, "postflight"),
    mode: "postflight",
    policy: activePolicy,
  });
  assert.equal(result.deploymentId, deploymentId);
});

test("dispatch validation rejects project, branch, SHA, environment, URL, and state drift", () => {
  const cases = [
    {pattern: /project/iu, mutate: (value) => { value.project.id = "prj_other"; }},
    {pattern: /ref|main/iu, mutate: (value) => { value.git.ref = "feature"; }},
    {pattern: /SHA/iu, mutate: (value) => { value.git.sha = "a".repeat(40); value.git.shortSha = "a".repeat(9); }},
    {pattern: /environment/iu, mutate: (value) => { value.environment = "preview"; }},
    {pattern: /URL/iu, mutate: (value) => { value.url = "https://example.com"; }},
    {pattern: /state/iu, mutate: (value) => { value.state.type = "success"; }},
  ];
  for (const item of cases) {
    const value = payload();
    item.mutate(value);
    assert.throws(() => validateDispatch({
      action: "vercel.deployment.ready",
      payload: value,
      checkoutSha: gitSha,
      eventOrigin: {installationId: "12345678", senderId: "35613825", senderLogin: "vercel[bot]", senderType: "Bot"},
      workflowContext: workflowContext(),
      mode: "candidate",
      policy: activePolicy,
    }), item.pattern);
  }
});

test("dispatch validation rejects inactive policy and event-origin drift before OIDC", () => {
  const common = {
    action: "vercel.deployment.ready",
    payload: payload(),
    checkoutSha: gitSha,
    workflowContext: workflowContext(),
    mode: "candidate",
  };
  assert.throws(() => validateDispatch({
    ...common,
    eventOrigin: {installationId: "12345678", senderId: "35613825", senderLogin: "vercel[bot]", senderType: "Bot"},
    policy,
  }), /not active/iu);
  for (const eventOrigin of [
    {installationId: "87654321", senderId: "35613825", senderLogin: "vercel[bot]", senderType: "Bot"},
    {installationId: "12345678", senderId: "35613825", senderLogin: "attacker[bot]", senderType: "Bot"},
    {installationId: "12345678", senderId: "35613825", senderLogin: "vercel[bot]", senderType: "User"},
  ]) {
    assert.throws(() => validateDispatch({...common, eventOrigin, policy: activePolicy}), /dispatch (installation id|sender)/iu);
  }
});

test("dispatch validation rejects immutable repository identity and workflow_ref drift", () => {
  const common = {
    action: "vercel.deployment.ready",
    payload: payload(),
    checkoutSha: gitSha,
    eventOrigin: {installationId: "12345678", senderId: "35613825", senderLogin: "vercel[bot]", senderType: "Bot"},
    mode: "candidate",
    policy: activePolicy,
  };
  assert.throws(
    () => validateDispatch({...common, workflowContext: workflowContext({repositoryId: "111111111"})}),
    /repository id drifted/iu,
  );
  assert.throws(
    () => validateDispatch({...common, workflowContext: workflowContext({repositoryOwnerId: "2222222"})}),
    /repository owner id drifted/iu,
  );
  assert.throws(
    () => validateDispatch({...common, workflowContext: workflowContext({workflowRef: "attacker/repo/.github/workflows/pwn.yml@refs/heads/main"})}),
    /workflow_ref drifted/iu,
  );
});

function lessonCard(course, locale) {
  const href = (locale === "es" ? "/es" : "") + course.path + "?mode=focus";
  return `<a class="lessonTile" href="${href}">` +
    `<span data-lesson-card-copy="true"><strong>${course.releaseId}</strong></span>` +
    `<span data-lesson-card-status="true"><svg></svg>${locale === "es" ? "Abrir" : "Open"}</span></a>`;
}

function currentLessonCard(course, locale) {
  const href = (locale === "es" ? "/es" : "") + course.path + "?mode=focus";
  return `<a class="lessonTile currentLesson" data-current-lesson="true" href="${href}">` +
    `<span><strong>${course.releaseId}</strong></span><span>${locale === "es" ? "Comenzar" : "Start"}</span></a>`;
}

function lessonHost(course) {
  const background = course.path === "/courses/4/3"
    ? `<img class="lesson-shell2__source-background-text-image" src="${lessonBackground}">` +
      '<div class="lesson-shell2__stage" data-loaded-swf-host-composite="true"></div>' : "";
  const player = `<main class="whole-lesson-page lesson-shell2" data-current-animation-id="${course.firstAnimationId}" ` +
    `data-current-js-pages="${course.pageCount}" data-release-id="${course.releaseId}" ` +
    'data-host-presentation="modern-wide" data-map-open="false" data-legacy-hit-control-mode="inert-modern-surface" ' +
    `data-runtime-available="true">HELP Math${background}</main>`;
  if (!course.path.startsWith("/courses/shared/")) return player;
  const [, , , moduleCode, lesson] = course.path.split("/");
  return `<div data-g678-course-lesson="${lesson}" data-g678-course-module="${moduleCode.toUpperCase()}" ` +
    `data-g678-hfr-pages="${course.pageCount}" data-g678-unavailable-count="0" ` +
    `data-g678-current-js-experience="true">${player}</div>`;
}

function responseFor(rawUrl, {candidate, provenance = {}, change}) {
  const url = new URL(rawUrl);
  if (url.origin === "https://helpmath.ai") {
    const location = `https://www.helpmath.ai${url.pathname}${url.search}`;
    const response = new Response(null, {status: 308, headers: {location}});
    Object.defineProperty(response, "url", {value: url.href});
    return response;
  }
  const locale = url.pathname === "/es" || url.pathname.startsWith("/es/") ? "es" : "en";
  const path = locale === "es" ? url.pathname.slice(3) || "/" : url.pathname;
  const course = activePolicy.routes.courses.find(row => row.path === path);
  let body;
  if (path === "/" && !url.search) body = "<main>HELP Math</main>";
  if (path === "/" && url.search === "?screen=lessons") {
    const cards = activePolicy.routes.courses.map(row => lessonCard(row, locale)).join("");
    body = `<section data-workspace-screen="lessons">${cards}</section>`;
  }
  if (course && (!url.search || url.search === "?mode=focus")) body = lessonHost(course);
  const missing = body === undefined;
  const headers = {
    "content-type": "text/html; charset=utf-8",
    ...(provenance === null ? {} : provenanceHeaders(provenance)),
  };
  if (candidate || missing || path.startsWith("/courses/shared/")) headers["x-robots-tag"] = "noindex, nofollow";
  const page = {
    body: `<!DOCTYPE html><html lang="${locale}"><head><title>HELP Math</title></head><body>${body ?? "<main>Not found</main>"}</body></html>`,
    status: missing ? 404 : 200,
    headers,
  };
  change?.(page);
  page.headers["content-length"] = String(Buffer.byteLength(page.body));
  const response = new Response(page.body, {status: page.status, headers: page.headers});
  Object.defineProperty(response, "url", {value: url.href});
  return response;
}

const releasedAssets = await openingAssets(activePolicy.routes.courses);
const testBytes = Buffer.from("small synthetic fixture");
const fixtureAssets = releasedAssets.map(check => check.kind === "denied" ? check :
  {...check, bytes: testBytes.length, sha256: createHash("sha256").update(testBytes).digest("hex")});

function isAsset(url) {
  return url.pathname === lessonBackground ||
    (url.pathname.startsWith("/flash-assets/") && !url.pathname.includes("not-authorized"));
}

function assetFixture(url, options, change) {
  const asset = fixtureAssets.find(row => row.path === url.pathname + url.search &&
    options.headers.referer === url.origin + row.course + "?mode=focus");
  assert(asset, "unexpected asset URL or course referer");
  assert.equal(options.redirect, "manual");
  assert.equal(options.headers["sec-fetch-site"], "same-origin");
  assert.equal(options.headers["sec-fetch-dest"], asset.kind === "hostScript" ? "script"
    : ["sharedImage", "hostBackground"].includes(asset.kind) ? "image" : "empty");
  const page = {
    status: asset.kind === "denied" ? 404 : 200,
    body: asset.kind === "denied" ? null : testBytes,
    headers: {...provenanceHeaders(), "x-robots-tag": "noindex", "cache-control": "private, no-store",
      "content-type": ["script", "hostScript"].includes(asset.kind) ? "text/javascript"
        : asset.kind === "hostBackground" ? "image/svg+xml" : asset.kind === "data" ? "application/json"
        : asset.kind === "sharedImage" ? (asset.path.endsWith(".png") ? "image/png" : "image/jpeg") : "audio/mpeg"},
  };
  change?.(asset, page);
  const response = new Response(page.body, {status: page.status, headers: page.headers});
  Object.defineProperty(response, "url", {value: url.href});
  return response;
}

test("the release uses real manifest entries for every opening and probes cross-lesson denial", () => {
  const files = releasedAssets.filter(row => row.kind !== "denied");
  assert.equal(new Set(files.map(row => row.path)).size, 213);
  const special = files.filter(row => row.course === "/courses/4/3" && row.kind.startsWith("host"));
  assert.equal(special.find(row => row.kind === "hostBackground").path, lessonBackground);
  assert(special.find(row => row.kind === "hostScript").path.includes("ir-001-loaded-swf-canvas-renderer.js?sha256="));
  for (const {path} of activePolicy.routes.courses) {
    const lesson = files.filter(row => row.course === path);
    const shared = path.startsWith("/courses/shared/");
    const opening = lesson.filter(row => row.kind === (shared ? "data" : "script"));
    assert.equal(opening.length, 1, path);
    if (!shared) assert(lesson.filter(row => row.kind === "elementaryAudio").length >= 2);
    assert(lesson.every(row => row.bytes > 0 && /^[a-f0-9]{64}$/u.test(row.sha256)));
  }
  assert.throws(() => countAssetChecks(releasedAssets.slice(1)), /asset matrix/u);
});

test("missing resources, same-size substitutions, redirects, wrong deployments and broken privacy block release", async () => {
  const cases = [
    ["hostScript", page => { page.status = 404; }, /hostScript status/u],
    ["hostBackground", page => { page.body = Buffer.alloc(testBytes.length); }, /SHA-256 mismatch/u],
    ["hostBackground", page => { page.headers["content-type"] = "text/html"; }, /content type/u],
    ["hostScript", page => { page.headers["content-type"] = "image/svg+xml"; }, /content type/u],
    ["hostScript", page => { page.headers["cache-control"] = "public"; }, /must be private/u],
    ["hostScript", page => { delete page.headers["x-robots-tag"]; }, /missing noindex/u],
    ["script", page => { page.status = 404; }, /script status/u],
    ["elementaryAudio", page => { page.body = Buffer.alloc(testBytes.length); }, /SHA-256 mismatch/u],
    ["elementaryAudio", page => { page.headers["cache-control"] = "public"; }, /must be private/u],
    ["elementaryAudio", page => { delete page.headers["x-robots-tag"]; }, /missing noindex/u],
    ["data", page => { page.status = 302; page.headers.location = "https://attacker.invalid"; }, /data status/u],
    ["data", page => { page.headers["content-type"] = "text/html"; }, /data content type/u],
    ["data", page => { page.body = Buffer.alloc(testBytes.length + 1); }, /oversized response/u],
    ["data", page => { page.headers["cache-control"] = "public"; }, /must be private/u],
    ["sharedAudio", page => { delete page.headers["x-robots-tag"]; }, /missing noindex/u],
    ["reading", page => { page.headers[DEPLOYMENT_DIGEST_HEADER] = "0".repeat(64); }, /provenance digest/u],
    ...["x-helpmath-vercel-project-id", "x-helpmath-vercel-deployment-url", "x-helpmath-git-commit-sha"].map(name =>
      ["script", page => { page.headers[name] = "unexpected"; }, /leaked deployment metadata/u]),
    ["sharedImage", page => { page.status = 404; }, /sharedImage status/u],
    ["sharedImage", page => { page.headers["content-type"] = "image/svg+xml"; }, /content type/u],
    ["denied", page => { page.status = 200; }, /denied status/u],
  ];
  for (const [i, [kind, change, pattern]] of cases.entries()) {
    const candidate = i % 2 === 0;
    await assert.rejects(runSmoke({
      policy: activePolicy,
      mode: candidate ? "candidate" : "postflight",
      deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
      oidcToken: candidate ? "x".repeat(160) : undefined,
      loadAssets: () => fixtureAssets,
      fetchImpl: async (url, options) => isAsset(url)
        ? assetFixture(url, options, (asset, page) => { if (asset.kind === kind) change(page); })
        : responseFor(url, {candidate}),
    }), pattern, kind);
  }
});

test("a broken focus link fails even when the direct course URL works", async () => {
  await rejectChangedPage("candidate", "/es/courses/5/4?mode=focus", page => {page.status = 404;});
  await rejectChangedPage("postflight", "/courses/shared/geo001/6?mode=focus", page => {page.status = 404;});
});

function assertCompleteSweep(receipt) {
  const routes = [
    "/", "/es", "/?screen=lessons", "/es?screen=lessons",
    ...activePolicy.routes.courses.flatMap(row => [row.path, "/es" + row.path, row.path + "?mode=focus", "/es" + row.path + "?mode=focus"]),
    ...activePolicy.routes.forbidden,
  ];
  assert.equal(receipt.schemaVersion, 4);
  assert.equal(receipt.checks.routeCount, 304);
  assert.equal(receipt.checks.passed, 304);
  assert.deepEqual(receipt.checks.assets, {passed: 217, byKind: {
    script: 29, elementaryAudio: 64, hostScript: 1, hostBackground: 1, data: 44, sharedAudio: 42, sharedImage: 24, reading: 8, denied: 4,
  }});
  assert.equal(JSON.stringify(receipt).includes("small synthetic fixture"), false);
  assert.equal(JSON.stringify(receipt).includes("/hfr/"), false);
  assert.deepEqual(receipt.checks.results.map(row => row.path).sort(), routes.sort());
  assert.equal(JSON.stringify(receipt).includes("<html"), false);
}

test("candidate smoke checks all 304 protected routes and emits no token or response body", async () => {
  const secret = `header.${"x".repeat(180)}.signature`;
  const receipt = await runSmoke({
    policy: activePolicy,
    mode: "candidate",
    deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
    oidcToken: secret,
    loadAssets: () => fixtureAssets,
    fetchImpl: async (url, options) => {
      assert.equal(url.origin, deploymentUrl);
      assert.equal(options.headers[activePolicy.trustedSource.header], secret);
      assert.equal(options.redirect, "manual");
      if (isAsset(url)) return assetFixture(url, options);
      return responseFor(url, {candidate: true});
    },
    now: () => new Date("2026-08-29T08:00:00.000Z"),
  });
  assertCompleteSweep(receipt);
  assert.equal(receipt.checks.apexRedirect, null);
  assert.deepEqual(receipt.eventDeploymentIdentity, {
    projectId: activePolicy.vercel.projectId,
    deploymentId,
    deploymentUrl,
    gitSha,
  });
  assert.deepEqual(receipt.observedDomainDeploymentIdentity, {
    digest: provenanceHeaders()[DEPLOYMENT_DIGEST_HEADER],
    origin: deploymentUrl,
    projectId: activePolicy.vercel.projectId,
    deploymentUrl,
    gitSha,
    routeResponseCount: 304,
    consistentAcrossRouteSweep: true,
  });
  assert.equal(
    receipt.checks.results.every((result) => result.deploymentProvenanceMatch === true),
    true,
  );
  assert.equal(receipt.vercel.accessIdentity, "github-actions-oidc-trusted-source");
  assert.deepEqual(receipt.githubServiceIdentity, {
    appSender: "vercel[bot]",
    configuredInstallationId: "12345678",
    eventInstallationId: null,
    senderId: "35613825",
    originEvidence: "github-authenticated-event-envelope",
    installationEvidence: "operator-verified-project-binding-not-event-proof",
    storedCredential: false,
  });
  assert.equal(JSON.stringify(receipt).includes(secret), false);
  assert.equal(receipt.privacy.containsResponseBody, false);
});

test("a connection reset can retry once, but a lost lesson or second failure stops the check", async () => {
  for (const mode of ["once", "twice", "missing"]) {
    let count = 0;
    const run = runSmoke({
      policy: activePolicy, mode: "candidate",
      deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
      oidcToken: "x".repeat(160),
      loadAssets: () => fixtureAssets,
      fetchImpl: async (url, options) => {
        assert.equal(url.origin, deploymentUrl);
        if (url.pathname + url.search === fixtureAssets[0].path) {
          count++;
          if (mode === "missing") return assetFixture(url, options, (_, page) => {page.status = 404;});
          if (count === 1 || mode === "twice") throw new TypeError("fetch failed", {cause: {code: "ECONNRESET"}});
        }
        return isAsset(url)
          ? assetFixture(url, options) : responseFor(url, {candidate: true});
      },
    });
    if (mode === "once") assert.equal((await run).checks.transportRetries, 1);
    else await assert.rejects(run, mode === "missing" ? /script status/u : /fetch failed/u);
    assert.equal(count, mode === "missing" ? 1 : 2);
  }
});

test("candidate smoke fails closed without protected noindex evidence", async () => {
  await assert.rejects(
    runSmoke({
      policy: activePolicy,
      mode: "candidate",
      deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
      oidcToken: `header.${"x".repeat(180)}.signature`,
      fetchImpl: async (url) => responseFor(url, {candidate: false}),
    }),
    /noindex/u,
  );
});

// Only a failure at the modified URL counts as a detected regression.
async function rejectChangedPage(mode, target, change) {
  const candidate = mode === "candidate";
  let changed = false;
  await assert.rejects(runSmoke({
    policy: activePolicy,
    mode,
    deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
    oidcToken: candidate ? `header.${"x".repeat(180)}.signature` : undefined,
    fetchImpl: async url => {
      if (url.pathname + url.search !== target) return responseFor(url, {candidate});
      return responseFor(url, {
        candidate,
        change(page) {
          const before = JSON.stringify(page);
          change(page);
          changed = JSON.stringify(page) !== before;
        },
      });
    },
  }), error => error.message.includes(target));
  assert.ok(changed, `fixture did not change ${target}`);
}

test("the five-lesson elementary regression fails even if all shared lesson cards survive", async () => {
  const previous = new Set(["/courses/3/2", "/courses/4/3", "/courses/5/3", "/courses/5/4", "/courses/5/5"]);
  const restored = policy.routes.courses.filter(row => !row.path.startsWith("/courses/shared/") && !previous.has(row.path));
  assert.equal(restored.length, 24);
  await rejectChangedPage("candidate", "/?screen=lessons", page => {
    for (const course of restored) page.body = page.body.replace(lessonCard(course, "en"), "");
  });
  await rejectChangedPage("candidate", "/courses/3/1", page => {page.status = 404;});
});

test("a directory needs 73 distinct, open, localized links inside the lessons screen", async () => {
  for (const [original, replacement] of [
    ["/es/courses/shared/dat001/8?mode=focus", "/es/courses/shared/dat001/7?mode=focus"],
    ["/es/courses/5/13?mode=focus", "/courses/5/13?mode=focus"],
    ["/es/courses/4/11?mode=focus", "/es/courses/4/11"],
    ['data-workspace-screen="lessons"', 'data-workspace-screen="today"'],
    ["data-lesson-card-copy", "data-inactive-card-copy"],
    ["data-lesson-card-status", "data-inactive-card-status"],
    ["Abrir", "Open"],
    ["Abrir", "Muy pronto"],
  ]) {
    await rejectChangedPage("candidate", "/es?screen=lessons", page => {
      page.body = page.body.replace(original, replacement);
    });
  }
  const card = lessonCard(policy.routes.courses.find(row => row.path === "/courses/shared/geo001/11"), "en");
  await rejectChangedPage("postflight", "/?screen=lessons", page => {
    page.body = page.body.replace(card, `<script type="text/plain">${card}</script>`);
  });
});

test("the directory may repeat one released lesson as the student's own, and nothing else", async () => {
  const check = (locale, extra, drop = "") => {
    const cards = policy.routes.courses.map(row => lessonCard(row, locale)).join("").replace(drop, "");
    const path = (locale === "es" ? "/es" : "/") + "?screen=lessons";
    checkLessonResponse(
      {path, status: 200, directory: true, marker: 'data-workspace-screen="lessons"'},
      `<html lang="${locale}"><section data-workspace-screen="lessons">${extra}${cards}</section></html>`,
      new Headers({"content-type": "text/html; charset=utf-8"}), policy.routes.courses,
    );
  };
  const course = policy.routes.courses.find(row => row.path === "/courses/4/3");
  for (const locale of ["en", "es"]) {
    const current = currentLessonCard(course, locale);
    const other = currentLessonCard(course, locale === "es" ? "en" : "es");
    check(locale, "");
    check(locale, current);
    for (const extra of [
      current + current,
      other,
      current.replace("/courses/4/3", "/courses/4/99"),
      current.replace("?mode=focus", ""),
      current.replace("<a ", '<a aria-disabled="true" '),
      current.replace(' data-current-lesson="true"', ""),
      current.replace('data-current-lesson="true"', 'data-current-lesson="false"'),
    ]) assert.throws(() => check(locale, extra), /unexpected, locked or duplicate/u);
    // The repeated card cannot stand in for that lesson's own place in the list.
    assert.throws(() => check(locale, current, lessonCard(course, locale)), /missing 1 cards/u);
  }
});

test("a successful HTTP response needs the exact rendered course host and locale", async () => {
  for (const [original, replacement] of [
    ['lang="es"', 'lang="en"'],
    ["lesson-shell2", "lesson-shell2__placeholder"],
    ["modern-wide", "legacy-composite"],
    ['data-map-open="false"', 'data-map-open="true"'],
    ["inert-modern-surface", "active-visible-stage"],
    [lessonBackground, "/lesson-backgrounds/unknown.svg"],
    ['data-loaded-swf-host-composite="true"', 'data-loaded-swf-host-composite="false"'],
    ['data-current-js-pages="39"', 'data-current-js-pages="38"'],
    ["lesson-g04-l03-negative-numbers", "lesson-g04-l04-addition-subtraction-page-only"],
    ["course-g04-l03-ir-001-341242cc", "course-g04-l03-ir-001-deadbeef"],
    ['data-runtime-available="true"', 'data-runtime-available="false"'],
  ]) {
    await rejectChangedPage("candidate", "/es/courses/4/3", page => {
      page.body = page.body.replace(original, replacement);
    });
  }
  await rejectChangedPage("postflight", "/courses/4/3?mode=focus", page => {
    const image = page.body.match(/<img\b[^>]*>/u)[0];
    page.body = page.body.replace(image, "").replace("</main>", "</main>" + image);
  });
  await rejectChangedPage("candidate", "/courses/5/13", page => {
    page.body = page.body.replace(/<main.*?<\/main>/u, '<script type="text/plain">$&</script>');
  });
  await rejectChangedPage("postflight", "/courses/3/8", page => {
    page.body = page.body.replace(/<main.*?<\/main>/u, "<!--$&-->");
  });
});

test("shared routes bind the module, lesson, complete renderer count and public experience", async () => {
  for (const [original, replacement] of [
    ["modern-wide", "legacy-composite"],
    ['data-map-open="false"', 'data-map-open="true"'],
    ['data-g678-course-module="ALG001"', 'data-g678-course-module="GEO001"'],
    ['data-g678-course-lesson="1"', 'data-g678-course-lesson="2"'],
    ['data-g678-hfr-pages="56"', 'data-g678-hfr-pages="55"'],
    ['data-g678-unavailable-count="0"', 'data-g678-unavailable-count="1"'],
    ['data-g678-current-js-experience="true"', 'data-g678-current-js-experience="false"'],
    ["shared-alg001-l01-p001", "shared-alg001-l01-p002"],
  ]) {
    await rejectChangedPage("candidate", "/es/courses/shared/alg001/1", page => {
      page.body = page.body.replace(original, replacement);
    });
  }
  await rejectChangedPage("postflight", "/courses/shared/nms002/12", page => {page.status = 404;});
});

test("public postflight requires noindex for shared lessons and unavailable routes", async () => {
  for (const path of ["/courses/shared/geo001/11", "/es/courses/shared/dat001/9"]) {
    await rejectChangedPage("postflight", path, page => {delete page.headers["x-robots-tag"];});
  }
  await rejectChangedPage("candidate", "/courses/shared/dat001/9", page => {page.status = 200;});
});

test("candidate smoke does not follow a redirect carrying its OIDC token", async () => {
  await assert.rejects(
    runSmoke({
      policy: activePolicy,
      mode: "candidate",
      deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
      oidcToken: `header.${"x".repeat(180)}.signature`,
      fetchImpl: async (url, options) => {
        assert.equal(options.redirect, "manual");
        const response = new Response(null, {
          status: 302,
          headers: {location: "https://attacker.invalid/collect"},
        });
        Object.defineProperty(response, "url", {value: url.href});
        return response;
      },
    }),
    /returned 302/iu,
  );
});

test("candidate smoke rejects an oversized response before retaining its body", async () => {
  await assert.rejects(
    runSmoke({
      policy: activePolicy,
      mode: "candidate",
      deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
      oidcToken: `header.${"x".repeat(180)}.signature`,
      fetchImpl: async (url) => {
        const response = new Response("x", {
          status: 200,
          headers: {
            "content-length": String((5 * 1024 * 1024) + 1),
            "content-type": "text/html; charset=utf-8",
            "x-robots-tag": "noindex",
            ...provenanceHeaders(),
          },
        });
        Object.defineProperty(response, "url", {value: url.href});
        return response;
      },
    }),
    /content-length/iu,
  );
});

test("public postflight checks routes plus exact apex path and query preservation", async () => {
  const receipt = await runSmoke({
    policy: activePolicy,
    mode: "postflight",
    deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
    loadAssets: () => fixtureAssets,
    fetchImpl: async (url, options) => {
      assert.equal(options.headers[activePolicy.trustedSource.header], undefined);
      if (isAsset(url)) return assetFixture(url, options);
      return responseFor(url, {candidate: false});
    },
    now: () => new Date("2026-08-29T08:01:00.000Z"),
  });
  assertCompleteSweep(receipt);
  assert.deepEqual(receipt.checks.apexRedirect, {
    status: 308,
    location: "https://www.helpmath.ai/courses/4/5?probe=ci-service-identity",
    pass: true,
  });
  assert.equal(receipt.vercel.accessIdentity, "public-domain");
  assert.deepEqual(receipt.observedDomainDeploymentIdentity, {
    digest: provenanceHeaders()[DEPLOYMENT_DIGEST_HEADER],
    origin: "https://www.helpmath.ai",
    projectId: activePolicy.vercel.projectId,
    deploymentUrl,
    gitSha,
    routeResponseCount: 304,
    consistentAcrossRouteSweep: true,
  });
  assert.deepEqual(receipt.deploymentBinding, {
    comparedFields: ["projectId", "deploymentUrl", "gitSha"],
    eventToObservedDomainExactMatch: true,
    responseCount: 521,
  });
});

test("public postflight rejects missing or mismatched deployment provenance", async () => {
  const cases = [
    {
      label: "missing",
      provenance: null,
      pattern: /provenance digest drifted/iu,
    },
    {
      label: "wrong project",
      provenance: {projectId: "prj_wrong"},
      pattern: /provenance digest drifted/iu,
    },
    {
      label: "same SHA but wrong deployment",
      provenance: {deploymentUrl: "https://different-deployment.vercel.app"},
      pattern: /provenance digest drifted/iu,
    },
    {
      label: "right deployment but wrong SHA",
      provenance: {gitSha: "a".repeat(40)},
      pattern: /provenance digest drifted/iu,
    },
  ];
  for (const item of cases) {
    await assert.rejects(
      runSmoke({
        policy: activePolicy,
        mode: "postflight",
        deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
        fetchImpl: async (url) => responseFor(url, {
          candidate: false,
          provenance: item.provenance,
        }),
      }),
      item.pattern,
      item.label,
    );
  }
});

test("public postflight rejects an alias change during the route sweep", async () => {
  let publicRouteResponses = 0;
  await assert.rejects(
    runSmoke({
      policy: activePolicy,
      mode: "postflight",
      deployment: {deploymentId, deploymentUrl, gitSha, githubAppInstallationId: "12345678", githubAppSenderId: "35613825", eventInstallationId: null},
      fetchImpl: async (url) => {
        const parsed = new URL(url);
        if (parsed.origin === "https://helpmath.ai") {
          return responseFor(url, {candidate: false});
        }
        publicRouteResponses += 1;
        return responseFor(url, {
          candidate: false,
          provenance: publicRouteResponses === 1
            ? {}
            : {deploymentUrl: "https://replacement-deployment.vercel.app"},
        });
      },
    }),
    /provenance digest drifted/iu,
  );
  assert.equal(publicRouteResponses, 2);
});

test("OIDC exchange uses the runner endpoint, fixed audience and validated JWT", async () => {
  let observed;
  const tokenValue = jwt({
    iss: activePolicy.trustedSource.issuer,
    ...activePolicy.trustedSource.claims,
  });
  const token = await requestGithubOidcToken({
    requestUrl: "https://example.run.actions.githubusercontent.com/request?job=1",
    requestToken: "ephemeral-request-token-value",
    issuer: activePolicy.trustedSource.issuer,
    claims: activePolicy.trustedSource.claims,
    fetchImpl: async (url, options) => {
      observed = {url: url.href, authorization: options.headers.authorization, redirect: options.redirect};
      return new Response(JSON.stringify({value: tokenValue, count: 1}), {
        status: 200,
        headers: {"content-type": "application/json"},
      });
    },
  });
  assert.equal(token, tokenValue);
  assert.equal(new URL(observed.url).searchParams.get("audience"), activePolicy.github.oidcAudience);
  assert.equal(observed.authorization, "bearer ephemeral-request-token-value");
  assert.equal(new URL(observed.url).hostname, "example.run.actions.githubusercontent.com");
  assert.equal(new URL(observed.url).searchParams.get("job"), "1");
  assert.equal(observed.redirect, "error");
  await assert.rejects(
    requestGithubOidcToken({
      requestUrl: "https://attacker.invalid/request",
      requestToken: "ephemeral-request-token-value",
      issuer: activePolicy.trustedSource.issuer,
      claims: activePolicy.trustedSource.claims,
      fetchImpl: async () => new Response(JSON.stringify({value: tokenValue}), {status: 200}),
    }),
    /origin drifted/iu,
  );
});

test("OIDC endpoint rejects lookalikes, credentials, ports and insecure transport before sending a token", async () => {
  for (const requestUrl of [
    "https://actions.githubusercontent.com/request",
    "https://evilactions.githubusercontent.com/request",
    "https://run.actions.githubusercontent.com.attacker.invalid/request",
    "https://run.actions.githubusercontent.com@attacker.invalid/request",
    "https://user:password@run.actions.githubusercontent.com/request",
    "http://run.actions.githubusercontent.com/request",
    "https://run.actions.githubusercontent.com:8443/request",
    "https://run.actions.githubusercontent.com/request#fragment",
  ]) {
    let called = false;
    await assert.rejects(requestGithubOidcToken({
      requestUrl, requestToken: "ephemeral-request-token-value",
      issuer: activePolicy.trustedSource.issuer, claims: activePolicy.trustedSource.claims,
      fetchImpl: async () => { called = true; throw new Error("must not fetch"); },
    }), /origin drifted/iu);
    assert.equal(called, false);
  }
});

test("OIDC runner response still rejects redirects, missing JWTs and issuer drift", async () => {
  for (const [status, body, error] of [
    [302, {}, /endpoint returned 302/iu],
    [200, {count: 0}, /did not contain a JWT/iu],
    [200, {value: jwt({...activePolicy.trustedSource.claims, iss: "https://attacker.invalid"})}, /iss claim drifted/iu],
  ]) {
    await assert.rejects(requestGithubOidcToken({
      requestUrl: "https://example.run.actions.githubusercontent.com/request",
      requestToken: "ephemeral-request-token-value",
      issuer: activePolicy.trustedSource.issuer, claims: activePolicy.trustedSource.claims,
      fetchImpl: async () => new Response(JSON.stringify(body), {status}),
    }), error);
  }
});

test("OIDC claim validation rejects immutable repository and workflow identity drift", () => {
  const expected = {issuer: activePolicy.trustedSource.issuer, claims: activePolicy.trustedSource.claims};
  assert.throws(
    () => validateGithubOidcClaims(jwt({
      iss: activePolicy.trustedSource.issuer,
      ...activePolicy.trustedSource.claims,
      repository_id: "111111111",
    }), expected),
    /repository_id claim drifted/iu,
  );
  assert.throws(
    () => validateGithubOidcClaims(jwt({
      iss: activePolicy.trustedSource.issuer,
      ...activePolicy.trustedSource.claims,
      workflow_ref: "attacker/repo/.github/workflows/pwn.yml@refs/heads/main",
    }), expected),
    /workflow_ref claim drifted/iu,
  );
});

test("OIDC claim validation rejects array supersets instead of weakening exact claims", () => {
  const expected = {issuer: activePolicy.trustedSource.issuer, claims: activePolicy.trustedSource.claims};
  for (const name of ["aud", "repository"]) {
    const payloadClaims = {
      iss: activePolicy.trustedSource.issuer,
      ...activePolicy.trustedSource.claims,
      [name]: [activePolicy.trustedSource.claims[name], "attacker-controlled-value"],
    };
    assert.throws(
      () => validateGithubOidcClaims(jwt(payloadClaims), expected),
      new RegExp(`GitHub OIDC ${name} claim drifted`, "u"),
    );
  }
});


test("successor rejects the old route matrix and same-count route substitutions", () => {
  for (const mutate of [
    p => {p.releaseBoundary.restoreInventorySha256 = "0".repeat(64);},
    p => {p.routes.courses = p.routes.courses.slice(0, 8);},
    p => {p.routes.courses.splice(0, 1);},
    p => {p.routes.courses.pop();},
    p => {p.routes.courses = p.routes.courses.slice(29);},
    p => {p.routes.courses = p.routes.courses.filter(row => !row.path.startsWith("/courses/shared/"));},
    p => {p.routes.courses[0].path = "/courses/3/999";},
    p => {p.routes.courses[0].pageCount++; p.routes.courses[1].pageCount--;},
    p => {p.routes.courses.at(-1).path = "/courses/shared/dat001/9";},
    p => {p.routes.courses.at(-1).releaseId = p.routes.courses[0].releaseId;},
    p => {p.routes.courses.at(-1).firstAnimationId = p.routes.courses[0].firstAnimationId;},
    p => {p.routes.forbidden[0] = "/courses/3/1";},
  ]) {
    const altered = structuredClone(policy);
    mutate(altered);
    assert.throws(() => validatePolicy(altered), /route set|matrix drifted|inventory digest drifted/u);
  }
});

test("proposed build provenance executes with valid and invalid provider fields", () => {
  const declarations = nextConfigSource.slice(
    nextConfigSource.indexOf("const helpMathVercelProjectId ="),
    nextConfigSource.indexOf("const novaFullStackFakeTransportRequested ="),
  ).replace("process.env.VERCEL_GIT_COMMIT_SHA!", "process.env.VERCEL_GIT_COMMIT_SHA");
  const headers = nextConfigSource.slice(
    nextConfigSource.indexOf("const deploymentProvenanceHeaders ="),
    nextConfigSource.indexOf("const embeddedCourseAdapterHeaders ="),
  );
  const execute = env => JSON.parse(vm.runInNewContext(
    declarations + headers + "JSON.stringify(deploymentProvenanceHeaders)",
    {process: {env}, URL, createHash},
  ));
  const valid = {VERCEL_PROJECT_ID: policy.vercel.projectId, VERCEL_URL: "helpmath-example-team.vercel.app", VERCEL_GIT_COMMIT_SHA: gitSha};
  assert.deepEqual(execute(valid), [{key: "X-Helpmath-Deployment-Digest", value: provenanceHeaders()[DEPLOYMENT_DIGEST_HEADER]}]);
  assert.deepEqual(execute({}).map(row => row.value), ["unavailable"]);
  for (const bad of ["example.org", "user@helpmath-example-team.vercel.app", "helpmath-example-team.vercel.app/path", "helpmath-example-team.vercel.app?x=1", "helpmath-example-team.vercel.app:443"]) {
    assert.equal(execute({...valid, VERCEL_URL: bad})[0].value, "unavailable");
  }
  assert.equal(execute({...valid, VERCEL_PROJECT_ID: "prj_other"})[0].value, "unavailable");
  assert.equal(execute({...valid, VERCEL_GIT_COMMIT_SHA: "invalid"})[0].value, "unavailable");
});


test("checked-in activation binds observed installation and immutable repository IDs", () => {
  assert.equal(checkedInPolicy.status, "active");
  assert.equal(checkedInPolicy.github.vercelApp.installationId, "145587056");
  assert.equal(checkedInPolicy.trustedSource.claims.repository_id, "1325197994");
  assert.equal(checkedInPolicy.trustedSource.claims.repository_owner_id, "47708816");
});

test("real Vercel ready event accepts absent installation without inventing event evidence", () => {
  const input = {
    action: "vercel.deployment.ready",
    payload: payload({overrides: {alias: ["helpmath-web-git-main-peter-dongpin-hu-s-projects.vercel.app"]}}),
    checkoutSha: gitSha,
    eventOrigin: {installationId: null, senderId: "35613825", senderLogin: "vercel[bot]", senderType: "Bot"},
    workflowContext: workflowContext(), mode: "candidate", policy: activePolicy,
  };
  const result = validateDispatch(input);
  assert.equal(result.eventInstallationId, null);
  assert.equal(result.githubAppInstallationId, "12345678");
  for (const senderId of [undefined, "", "47708816", "35613826"]) {
    assert.throws(() => validateDispatch({...input, eventOrigin: {...input.eventOrigin, senderId}}), /sender id/iu);
  }
  for (const state of [{type: "pending"}, {type: "ready", detail: "after_alias"}, {type: "success", detail: "before_alias"}]) {
    assert.throws(() => validateDispatch({...input, payload: {...input.payload, state}}), /state/iu);
  }
  for (const alias of [["https://evil.example/"], ["bad\nname"], "not-an-array"]) {
    assert.throws(() => validateDispatch({...input, payload: {...input.payload, alias}}), /alias/iu);
  }
  assert.throws(() => validateDispatch({...input, payload: {...input.payload, installation: {id: "12345678"}}}), /payload/iu);
});

test("captured provider run 36424817371 validates against real policy and reports null event installation", async () => {
  const event = JSON.parse(await readFile(new URL('./fixtures/vercel-production-ready-36424817371.json', import.meta.url), 'utf8'));
  const result = validateDispatch({action: event.action, payload: event.client_payload,
    checkoutSha: event.client_payload.git.sha,
    eventOrigin: {installationId: event.installation, senderId: String(event.sender.id), senderLogin: event.sender.login, senderType: event.sender.type},
    workflowContext: workflowContext({repositoryId: checkedInPolicy.trustedSource.claims.repository_id, repositoryOwnerId: checkedInPolicy.trustedSource.claims.repository_owner_id}),
    mode: 'candidate', policy: checkedInPolicy});
  assert.equal(result.deploymentId, 'dpl_5VfPQxscmucmo5FUVqrGnBE6NjYg');
  assert.equal(result.eventInstallationId, null);
  assert.equal(result.githubAppSenderId, '35613825');
});
