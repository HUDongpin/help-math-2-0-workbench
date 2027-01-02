import {countAssetChecks, lessonBackground, openingAssets, verifyAssetResponse} from "./helpmath-course-assets.mjs";
import {verifyRoster} from "../../apps/web/scripts/release-roster.mjs";
import {readFile} from "node:fs/promises";

const SHA256 = /^[0-9a-f]{40}$/u;
const DEPLOYMENT_ID = /^dpl_[A-Za-z0-9]+$/u;
const STATUS_CONTEXT = /^[A-Za-z0-9][A-Za-z0-9 .:_/-]{0,99}$/u;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024;
const REQUEST_TIMEOUT_MS = 20_000;
export const DEPLOYMENT_PROVENANCE_HEADERS = Object.freeze({
  gitSha: "x-helpmath-git-commit-sha",
  projectId: "x-helpmath-vercel-project-id",
  deploymentUrl: "x-helpmath-vercel-deployment-url",
});

function invariant(condition, message) {
  if (!condition) throw new Error(message);
}

function plainObject(value) {
  return value !== null
    && typeof value === "object"
    && !Array.isArray(value)
    && Object.getPrototypeOf(value) === Object.prototype;
}

function exactKeys(value, expected, label) {
  invariant(plainObject(value), `${label} must be a plain object`);
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  invariant(JSON.stringify(actual) === JSON.stringify(wanted), `${label} keys drifted`);
}

function exactBoolean(value, label) {
  invariant(typeof value === "boolean", `${label} must be boolean`);
}

function normalizedBranch(ref) {
  invariant(typeof ref === "string" && ref.length > 0, "git.ref must be a non-empty string");
  return ref.startsWith("refs/heads/") ? ref.slice("refs/heads/".length) : ref;
}

function validatedDeploymentUrl(raw) {
  invariant(typeof raw === "string", "deployment url must be a string");
  const url = new URL(raw);
  invariant(url.protocol === "https:", "deployment url must use https");
  invariant(url.username === "" && url.password === "", "deployment url must not contain credentials");
  invariant(url.port === "", "deployment url must not contain a port");
  invariant(url.pathname === "/" && url.search === "" && url.hash === "", "deployment url must be an origin only");
  invariant(url.hostname.endsWith(".vercel.app"), "deployment url must use a vercel.app host");
  return url.origin;
}

function validateRoutePath(path, label) {
  invariant(typeof path === "string" && path.startsWith("/"), `${label} must be root-relative`);
  invariant(!path.startsWith("//") && !path.includes("\\") && !path.includes("\0"), `${label} is unsafe`);
  const url = new URL(path, "https://www.helpmath.ai");
  invariant(url.origin === "https://www.helpmath.ai", `${label} escaped the canonical origin`);
  return `${url.pathname}${url.search}`;
}

export function validatePolicy(policy) {
  exactKeys(policy, [
    "activationVariable",
    "activationVariableScope",
    "defaultBranch",
    "github",
    "releaseBoundary",
    "repository",
    "routes",
    "schemaVersion",
    "status",
    "trustedSource",
    "vercel",
  ], "policy");
  invariant(policy.schemaVersion === 4, "policy schemaVersion must be 4");
  invariant(
    policy.status === "prepared-not-activated" || policy.status === "active",
    "policy status must be prepared-not-activated or active",
  );
  invariant(policy.repository === "HUDongpin/help-math-2-0-workbench", "repository drifted");
  invariant(policy.defaultBranch === "main", "default branch must be main");
  invariant(policy.activationVariable === "HELP_MATH_CICD_IDENTITY_ACTIVATED", "activation variable drifted");
  invariant(
    policy.activationVariableScope === "repository-actions-variable",
    "activation variable must be a repository Actions variable",
  );

  exactKeys(policy.vercel, ["environment", "projectId", "projectName"], "policy.vercel");
  invariant(policy.vercel.projectId === "prj_q3v5Ue0zCL1T9rzTFD21KpNc5tzu", "Vercel project id drifted");
  invariant(policy.vercel.projectName === "helpmath-web", "Vercel project name drifted");
  invariant(policy.vercel.environment === "production", "Vercel environment must be production");

  exactKeys(policy.github, [
    "candidateStatusContext",
    "candidateWorkflowRef",
    "environment",
    "oidcAudience",
    "postflightStatusContext",
    "postflightWorkflowRef",
    "vercelApp",
  ], "policy.github");
  invariant(policy.github.environment === "helpmath-production", "GitHub environment drifted");
  invariant(policy.github.oidcAudience === "https://vercel.com/helpmath-production", "OIDC audience drifted");
  invariant(STATUS_CONTEXT.test(policy.github.candidateStatusContext), "candidate status context is invalid");
  invariant(STATUS_CONTEXT.test(policy.github.postflightStatusContext), "postflight status context is invalid");
  invariant(policy.github.candidateStatusContext !== policy.github.postflightStatusContext, "status contexts must be distinct");
  invariant(
    policy.github.candidateWorkflowRef
      === "HUDongpin/help-math-2-0-workbench/.github/workflows/vercel-production-smoke.yml@refs/heads/main",
    "candidate workflow ref drifted",
  );
  invariant(
    policy.github.postflightWorkflowRef
      === "HUDongpin/help-math-2-0-workbench/.github/workflows/vercel-production-postflight.yml@refs/heads/main",
    "postflight workflow ref drifted",
  );
  invariant(policy.github.candidateWorkflowRef !== policy.github.postflightWorkflowRef, "workflow refs must be distinct");
  exactKeys(policy.github.vercelApp, ["installationId", "senderId", "senderLogin", "senderType"], "policy.github.vercelApp");
  invariant(policy.github.vercelApp.senderLogin === "vercel[bot]", "Vercel App sender login drifted");
  invariant(policy.github.vercelApp.senderId === "35613825", "Vercel App immutable sender id drifted");
  invariant(policy.github.vercelApp.senderType === "Bot", "Vercel App sender type drifted");
  const providerId = (value) => typeof value === "string" && /^[1-9][0-9]{0,19}$/u.test(value);
  if (policy.status === "prepared-not-activated") {
    invariant(policy.github.vercelApp.installationId === null, "prepared policy must not invent an installation id");
  } else {
    invariant(
      providerId(policy.github.vercelApp.installationId),
      "active policy requires the exact Vercel GitHub App installation id",
    );
  }

  exactKeys(policy.trustedSource, ["claims", "header", "issuer"], "policy.trustedSource");
  invariant(policy.trustedSource.issuer === "https://token.actions.githubusercontent.com", "OIDC issuer drifted");
  invariant(policy.trustedSource.header === "x-vercel-trusted-oidc-idp-token", "trusted OIDC header drifted");
  exactKeys(policy.trustedSource.claims, [
    "aud",
    "environment",
    "event_name",
    "ref",
    "repository",
    "repository_id",
    "repository_owner",
    "repository_owner_id",
    "workflow_ref",
  ], "policy.trustedSource.claims");
  const claims = policy.trustedSource.claims;
  invariant(claims.aud === policy.github.oidcAudience, "trusted OIDC audience drifted");
  invariant(claims.repository === policy.repository, "trusted repository claim drifted");
  invariant(claims.repository_owner === "HUDongpin", "trusted repository owner claim drifted");
  invariant(claims.ref === "refs/heads/main", "trusted ref claim must be refs/heads/main");
  invariant(claims.environment === policy.github.environment, "trusted environment claim drifted");
  invariant(claims.event_name === "repository_dispatch", "trusted event claim must be repository_dispatch");
  invariant(
    claims.workflow_ref === policy.github.candidateWorkflowRef,
    "trusted workflow_ref claim drifted",
  );
  if (policy.status === "prepared-not-activated") {
    invariant(claims.repository_id === null, "prepared policy must not invent a GitHub repository id");
    invariant(claims.repository_owner_id === null, "prepared policy must not invent a GitHub repository owner id");
  } else {
    invariant(providerId(claims.repository_id), "active policy requires the exact immutable GitHub repository_id claim");
    invariant(providerId(claims.repository_owner_id), "active policy requires the exact immutable GitHub repository_owner_id claim");
  }

  exactKeys(policy.routes, ["apexProbe", "courses", "forbidden", "roots"], "policy.routes");
  invariant(Array.isArray(policy.routes.roots) && policy.routes.roots.length === 2, "root route set must contain 2 rows");
  invariant(Array.isArray(policy.routes.courses) && policy.routes.courses.length === 73, "course route set must contain 73 rows");
  verifyRoster(policy.routes.courses);
  invariant(JSON.stringify(policy.routes.roots) === JSON.stringify([
    {path: "/", status: 200, marker: "HELP Math"}, {path: "/es", status: 200, marker: "HELP Math"},
  ]), "root route matrix drifted");
  invariant(JSON.stringify(policy.routes.forbidden) === JSON.stringify([
    "/courses/6/1", "/courses/3/999", "/es/courses/6/1", "/reference/not-authorized", "/migration-status",
    "/flash-assets/not-authorized.mp3", "/courses/shared/dat001/9", "/es/courses/shared/dat001/9",
  ]), "exact negative-route matrix drifted");

  const routeKeys = new Set();
  for (const [index, row] of policy.routes.roots.entries()) {
    exactKeys(row, ["marker", "path", "status"], `policy.routes.roots[${index}]`);
    const path = validateRoutePath(row.path, `root route ${index}`);
    invariant(!routeKeys.has(path), `duplicate route ${path}`);
    routeKeys.add(path);
    invariant(row.status === 200, `root route ${path} must expect 200`);
    invariant(typeof row.marker === "string" && row.marker.length > 0, `root route ${path} needs a marker`);
  }
  let pageTotal = 0;
  for (const [index, row] of policy.routes.courses.entries()) {
    exactKeys(row, ["pageCount", "path", "releaseId", "firstAnimationId"], `policy.routes.courses[${index}]`);
    const path = validateRoutePath(row.path, `course route ${index}`);
    invariant(!routeKeys.has(path), `duplicate route ${path}`);
    routeKeys.add(path);
    invariant(Number.isSafeInteger(row.pageCount) && row.pageCount > 0, `course route ${path} has an invalid page count`);
    pageTotal += row.pageCount;
  }
  for (const [index, item] of policy.routes.forbidden.entries()) {
    const path = validateRoutePath(item, `forbidden route ${index}`);
    invariant(!routeKeys.has(path), `duplicate route ${path}`);
    routeKeys.add(path);
  }
  validateRoutePath(policy.routes.apexProbe, "apex probe");

  exactKeys(policy.releaseBoundary, [
    "contactEnabled",
    "currentJsLessons",
    "currentJsPagePlacements",
    "restoreInventorySha256",
    "formalPublishedReleaseClaim",
    "lrsEnabled",
    "novaEnabled",
    "strictCompletionClaim",
  ], "policy.releaseBoundary");
  invariant(policy.releaseBoundary.restoreInventorySha256 === "7452aaba3bb963d56800c9a2adce6f025b2164b4594b4c84ac66f82a0bbdd41c", "deployment input inventory digest drifted");
  invariant(policy.releaseBoundary.currentJsLessons === 73, "Current-JS lesson count drifted");
  invariant(policy.releaseBoundary.currentJsPagePlacements === 4033, "Current-JS page count drifted");
  invariant(pageTotal === policy.releaseBoundary.currentJsPagePlacements, "course page counts do not total 4033");
  for (const key of [
    "strictCompletionClaim",
    "formalPublishedReleaseClaim",
    "novaEnabled",
    "lrsEnabled",
    "contactEnabled",
  ]) {
    exactBoolean(policy.releaseBoundary[key], `policy.releaseBoundary.${key}`);
    invariant(policy.releaseBoundary[key] === false, `policy.releaseBoundary.${key} must remain false`);
  }
  return policy;
}

export async function readPolicy(path) {
  const text = await readFile(path, "utf8");
  invariant(text.endsWith("\n"), "policy must end with a newline");
  return validatePolicy(JSON.parse(text));
}

export function validateWorkflowContext(context, policy, mode) {
  validatePolicy(policy);
  invariant(policy.status === "active", "service identity policy is not active");
  invariant(mode === "candidate" || mode === "postflight", "workflow context mode is invalid");
  exactKeys(context, [
    "eventName",
    "ref",
    "repository",
    "repositoryId",
    "repositoryOwner",
    "repositoryOwnerId",
    "workflowRef",
  ], "GitHub workflow context");
  const claims = policy.trustedSource.claims;
  invariant(context.repository === claims.repository, "GitHub workflow repository drifted");
  invariant(context.repositoryId === claims.repository_id, "GitHub workflow repository id drifted");
  invariant(context.repositoryOwner === claims.repository_owner, "GitHub workflow repository owner drifted");
  invariant(context.repositoryOwnerId === claims.repository_owner_id, "GitHub workflow repository owner id drifted");
  invariant(context.ref === claims.ref, "GitHub workflow ref drifted");
  invariant(context.eventName === claims.event_name, "GitHub workflow event name drifted");
  const expectedWorkflowRef = mode === "candidate"
    ? policy.github.candidateWorkflowRef
    : policy.github.postflightWorkflowRef;
  invariant(context.workflowRef === expectedWorkflowRef, `GitHub ${mode} workflow_ref drifted`);
  return context;
}

export function validateDispatch({action, payload, checkoutSha, eventOrigin, workflowContext, mode, policy}) {
  validatePolicy(policy);
  invariant(policy.status === "active", "service identity policy is not active");
  invariant(mode === "candidate" || mode === "postflight", "dispatch mode is invalid");
  const expectedAction = mode === "candidate"
    ? "vercel.deployment.ready"
    : "vercel.deployment.promoted";
  invariant(action === expectedAction, `unexpected repository_dispatch action: ${action}`);
  validateWorkflowContext(workflowContext, policy, mode);
  invariant(SHA256.test(checkoutSha), "checkout SHA must be a full lowercase Git SHA");
  exactKeys(eventOrigin, ["installationId", "senderId", "senderLogin", "senderType"], "dispatch origin");
  // Actions does not expose the sender App installation in this real dispatch.
  // Authenticate the GitHub-owned event envelope, never client_payload fields.
  invariant(eventOrigin.senderId === policy.github.vercelApp.senderId, "dispatch sender id drifted");
  invariant(eventOrigin.installationId === null || eventOrigin.installationId === policy.github.vercelApp.installationId, "dispatch installation id drifted");
  invariant(eventOrigin.senderLogin === policy.github.vercelApp.senderLogin, "dispatch sender login drifted");
  invariant(eventOrigin.senderType === policy.github.vercelApp.senderType, "dispatch sender type drifted");

  exactKeys(payload, ["environment", "git", "id", "project", "state", "url", ...(Object.hasOwn(payload, "alias") ? ["alias"] : [])], "dispatch payload");
  if (Object.hasOwn(payload, "alias")) {
    invariant(Array.isArray(payload.alias) && payload.alias.length <= 20 && payload.alias.every(
      (host) => typeof host === "string" && host.length <= 253 && /^[a-z0-9]+(?:[a-z0-9.-]*[a-z0-9])?$/u.test(host),
    ), "dispatch alias metadata is invalid");
  }
  exactKeys(payload.project, ["id", "name"], "dispatch project");
  exactKeys(payload.git, ["ref", "sha", "shortSha"], "dispatch git");
  exactKeys(payload.state, mode === "candidate" ? ["type", "detail"] : ["type"], "dispatch state");
  invariant(payload.project.id === policy.vercel.projectId, "dispatch project id drifted");
  invariant(payload.project.name === policy.vercel.projectName, "dispatch project name drifted");
  invariant(payload.environment === policy.vercel.environment, "dispatch environment is not production");
  invariant(normalizedBranch(payload.git.ref) === policy.defaultBranch, "dispatch git ref is not main");
  invariant(SHA256.test(payload.git.sha), "dispatch git SHA is invalid");
  invariant(payload.git.sha === checkoutSha, "dispatch SHA does not match checked-out main");
  invariant(
    typeof payload.git.shortSha === "string"
      && payload.git.shortSha.length >= 7
      && payload.git.shortSha.length <= 12
      && payload.git.sha.startsWith(payload.git.shortSha),
    "dispatch short SHA is invalid",
  );
  invariant(DEPLOYMENT_ID.test(payload.id), "dispatch deployment id is invalid");
  invariant(payload.state.type === (mode === "candidate" ? "ready" : "promoted"), "dispatch state is invalid");
  if (mode === "candidate") invariant(payload.state.detail === "before_alias", "dispatch state detail is not before_alias");
  const deploymentUrl = validatedDeploymentUrl(payload.url);
  return Object.freeze({
    deploymentId: payload.id,
    deploymentUrl,
    githubAppInstallationId: policy.github.vercelApp.installationId,
    eventInstallationId: eventOrigin.installationId,
    githubAppSenderId: eventOrigin.senderId,
    githubAppSenderLogin: eventOrigin.senderLogin,
    gitRef: policy.trustedSource.claims.ref,
    gitSha: payload.git.sha,
    projectId: payload.project.id,
    projectName: payload.project.name,
  });
}

export function expectedChecks(policy) {
  const checks = policy.routes.roots.map(row => ({...row}));
  for (const prefix of ["", "/es"]) {
    checks.push({path: (prefix || "/") + "?screen=lessons", status: 200, directory: true, marker: 'data-workspace-screen="lessons"'});
  }
  for (const course of policy.routes.courses) {
    for (const prefix of ["", "/es"]) {
      for (const query of ["", "?mode=focus"]) {
        checks.push({path: prefix + course.path + query, status: 200, course,
          marker: `data-current-js-pages="${course.pageCount}"`});
      }
    }
  }
  for (const path of policy.routes.forbidden) checks.push({path, status: 404, marker: ""});
  return checks;
}

// Match the server's actual HTML tags. Next's streamed script payload and comments can
// still mention every lesson when the learner sees a fallback or a locked directory.
function attribute(tag, name) {
  return tag?.match(new RegExp(`\\s${name}="([^"]*)"`, "u"))?.[1];
}

const UNUSABLE_LINK = /\s(?:hidden|inert|aria-disabled="true"|aria-hidden="true")(?=[\s=>])/u;

function checkDirectory(html, courses, locale, path) {
  const sections = [...html.matchAll(/<section\b[^>]*\sdata-workspace-screen="lessons"[^>]*>([\s\S]*?)<\/section>/gu)];
  invariant(sections.length === 1, `route ${path} needs a single lesson directory`);
  const released = courses.map(c => (locale === "es" ? "/es" : "") + c.path + "?mode=focus");
  const expected = new Set(released);
  const label = locale === "es" ? "Abrir" : "Open";
  let currentLessons = 0;
  for (const [, tag, contents] of sections[0][1].matchAll(/(<a\s[^>]*>)([\s\S]*?)<\/a>/gu)) {
    const href = attribute(tag, "href");
    // The student's own lesson repeats one released card above the full list.
    // It never counts toward that list.
    if (attribute(tag, "data-current-lesson") === "true") {
      currentLessons += 1;
      invariant(currentLessons === 1 && released.includes(href) && !UNUSABLE_LINK.test(tag),
        `route ${path} has an unexpected, locked or duplicate current lesson`);
      continue;
    }
    const status = contents.match(/<span\b[^>]*\sdata-lesson-card-status="true"[^>]*>([\s\S]*?)<\/span>/u);
    const open = status?.[1].replace(/<[^>]*>/gu, "").trim() === label;
    invariant(open && /\sdata-lesson-card-copy="true"/u.test(contents) &&
      !UNUSABLE_LINK.test(tag) &&
      expected.delete(href), `route ${path} has an unexpected, locked or duplicate course card`);
  }
  invariant(expected.size === 0, `route ${path} missing ${expected.size} cards, first ${[...expected][0]}`);
}

export function checkLessonResponse(check, body, headers, courses) {
  const {path, course, status} = check;
  const html = body.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/giu, "");
  if (status === 404) {
    invariant(!html.includes("data-current-animation-id="), `route ${path} exposed a lesson on a negative route`);
    return;
  }
  invariant(/^text\/html\b/iu.test(headers.get("content-type") ?? ""), `route ${path} is not HTML`);
  const locale = /^\/es(?:[/?]|$)/u.test(path) ? "es" : "en";
  invariant(attribute(html.match(/<html\b[^>]*>/u)?.[0], "lang") === locale, `route ${path} language mismatch`);
  invariant(!/NEXT_HTTP_ERROR_FALLBACK;404|NEXT_NOT_FOUND/u.test(body), `route ${path} rendered a not-found fallback`);
  invariant(html.includes(check.marker), `route ${path} omitted its required marker`);
  if (check.directory) checkDirectory(html, courses, locale, path);
  if (!course) return;
  const players = [...html.matchAll(/<main\b[^>]*>/gu)].map(m => m[0])
    .filter(tag => attribute(tag, "class")?.split(/\s+/u).includes("lesson-shell2"));
  const player = players[0];
  invariant(players.length === 1 && attribute(player, "data-runtime-available") === "true" &&
    attribute(player, "data-current-js-pages") === String(course.pageCount) &&
    attribute(player, "data-release-id") === course.releaseId &&
    attribute(player, "data-current-animation-id") === course.firstAnimationId &&
    attribute(player, "data-reviewer-mode") !== "true", `route ${path} lesson player does not match the release`);
  invariant(attribute(player, "data-host-presentation") === "modern-wide" &&
    attribute(player, "data-map-open") === "false" &&
    attribute(player, "data-legacy-hit-control-mode") === "inert-modern-surface",
  `route ${path} must open in the modern lesson player`);
  if (course.path === "/courses/4/3") {
    const start = html.indexOf(player) + player.length;
    const end = html.indexOf("</main>", start);
    const content = end < 0 ? "" : html.slice(start, end);
    const background = content.match(/<img\b[^>]*>/gu)?.find(tag =>
      attribute(tag, "class")?.split(/\s+/u).includes("lesson-shell2__source-background-text-image"));
    const stage = content.match(/<div\b[^>]*>/gu)?.find(tag =>
      attribute(tag, "class")?.split(/\s+/u).includes("lesson-shell2__stage"));
    invariant(attribute(background, "src") === lessonBackground &&
      attribute(stage, "data-loaded-swf-host-composite") === "true", `route ${path} missing G4 L3 host assets`);
  }
  if (course.path.startsWith("/courses/shared/")) {
    const [, , , module, lesson] = course.path.split("/");
    const wrapper = html.match(/<div\b[^>]*\sdata-g678-course-module="[^"]+"[^>]*>/u)?.[0];
    invariant(attribute(wrapper, "data-g678-course-module") === module.toUpperCase() &&
      attribute(wrapper, "data-g678-course-lesson") === lesson &&
      attribute(wrapper, "data-g678-hfr-pages") === String(course.pageCount) &&
      attribute(wrapper, "data-g678-unavailable-count") === "0" &&
      attribute(wrapper, "data-g678-current-js-experience") === "true",
    `route ${path} shared lesson is incomplete or mismatched`);
  }
}

export async function boundedBody(response) {
  const declaredLength = response.headers.get("content-length");
  if (declaredLength !== null) {
    const length = Number(declaredLength);
    invariant(Number.isSafeInteger(length) && length >= 0 && length <= MAX_RESPONSE_BYTES, "response content-length is invalid or too large");
  }
  if (response.body === null) return "";
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      invariant(value instanceof Uint8Array, "response body yielded an invalid chunk");
      total += value.byteLength;
      if (total > MAX_RESPONSE_BYTES) {
        await reader.cancel("response body exceeded the bounded size");
        throw new Error("response body exceeded the bounded size");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", {fatal: true}).decode(bytes);
}

function requestHeaders({mode, oidcToken, policy}) {
  const headers = {
    "cache-control": "no-cache",
    pragma: "no-cache",
    "user-agent": "helpmath-ci-service-identity/1",
  };
  if (mode === "candidate") {
    invariant(typeof oidcToken === "string" && oidcToken.length >= 100, "candidate smoke requires a short-lived OIDC token");
    headers[policy.trustedSource.header] = oidcToken;
  } else {
    invariant(oidcToken === undefined || oidcToken === "", "postflight must not receive an OIDC token");
  }
  return headers;
}

function validateResponseDeploymentProvenance({response, path, policy, deploymentUrl, gitSha}) {
  const observed = {
    projectId: response.headers.get(DEPLOYMENT_PROVENANCE_HEADERS.projectId),
    deploymentUrl: response.headers.get(DEPLOYMENT_PROVENANCE_HEADERS.deploymentUrl),
    gitSha: response.headers.get(DEPLOYMENT_PROVENANCE_HEADERS.gitSha),
  };
  invariant(
    observed.projectId === policy.vercel.projectId,
    `route ${path} deployment provenance project id drifted`,
  );
  invariant(
    observed.deploymentUrl === deploymentUrl,
    `route ${path} deployment provenance URL drifted`,
  );
  invariant(
    observed.gitSha === gitSha,
    `route ${path} deployment provenance Git SHA drifted`,
  );
  return observed;
}

export async function runSmoke({policy, mode, deployment, oidcToken, fetchImpl = fetch, loadAssets = openingAssets, now = () => new Date()}) {
  validatePolicy(policy);
  invariant(policy.status === "active", "service identity policy is not active");
  invariant(mode === "candidate" || mode === "postflight", "smoke mode is invalid");
  invariant(plainObject(deployment), "deployment identity must be a plain object");
  invariant(DEPLOYMENT_ID.test(deployment.deploymentId), "deployment identity is invalid");
  invariant(SHA256.test(deployment.gitSha), "deployment Git SHA is invalid");
  invariant(
    deployment.githubAppInstallationId === policy.github.vercelApp.installationId,
    "deployment installation id drifted",
  );
  invariant(deployment.githubAppSenderId === policy.github.vercelApp.senderId, "smoke sender id drifted");
  invariant(deployment.eventInstallationId === null || deployment.eventInstallationId === policy.github.vercelApp.installationId, "smoke event installation id drifted");
  const eventDeploymentUrl = validatedDeploymentUrl(deployment.deploymentUrl);
  const baseOrigin = mode === "candidate"
    ? eventDeploymentUrl
    : "https://www.helpmath.ai";
  const headers = requestHeaders({mode, oidcToken, policy});
  const results = [];
  let observedDeploymentIdentity = null;

  let transportRetries = 0;
  async function inspectWithRetry(inspect, check) {
    try {
      return await inspect(check);
    } catch (error) {
      // A lost connection may be retried once against the same bound origin.
      // Never retry a status, redirect, content, privacy or provenance failure.
      const code = error?.cause?.code ?? error?.code;
      if (error?.name !== "TimeoutError" &&
        !["ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "UND_ERR_SOCKET", "UND_ERR_CONNECT_TIMEOUT"].includes(code)) throw error;
      transportRetries++;
      return inspect(check);
    }
  }

  const checks = expectedChecks(policy);
  // Avoid making the next group wait for a single slow route. Keep the number
  // of active requests bounded and stop dispatching after the first failure.
  async function sweep(entries, inspect) {
    const rows = [];
    let next = 0;
    async function worker() {
      while (next < entries.length) {
        const i = next++;
        try {
          rows[i] = await inspectWithRetry(inspect, entries[i]);
        } catch (error) {
          next = entries.length;
          throw error;
        }
      }
    }
    await Promise.all(Array.from({length: 6}, worker));
    return rows;
  }
  async function inspectRoute(check) {
    const path = validateRoutePath(check.path, "smoke route");
    const requestUrl = new URL(path, `${baseOrigin}/`);
    const response = await fetchImpl(requestUrl, {
      headers,
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    invariant(response.url === requestUrl.href && !response.redirected, `route ${path} escaped the expected origin or path`);
    invariant(response.status === check.status, `route ${path} returned ${response.status}; expected ${check.status}`);
    const routeDeploymentIdentity = validateResponseDeploymentProvenance({
      response,
      path,
      policy,
      deploymentUrl: eventDeploymentUrl,
      gitSha: deployment.gitSha,
    });
    if (observedDeploymentIdentity === null) {
      observedDeploymentIdentity = routeDeploymentIdentity;
    } else {
      invariant(
        JSON.stringify(routeDeploymentIdentity) === JSON.stringify(observedDeploymentIdentity),
        `route ${path} deployment provenance changed during the route sweep`,
      );
    }
    const body = await boundedBody(response);
    checkLessonResponse(check, body, response.headers, policy.routes.courses);
    if (mode === "candidate" || check.status === 404 || check.course?.path.startsWith("/courses/shared/")) {
      const robots = response.headers.get("x-robots-tag") ?? "";
      invariant(/(?:^|[,\s])noindex(?:[,\s]|$)/iu.test(robots), `protected route ${path} omitted x-robots-tag: noindex`);
    }
    return {
      path,
      status: response.status,
      requiredMarker: check.marker,
      deploymentProvenanceMatch: true,
      pass: true,
    };
  }
  // Establish the expected deployment on both locale roots before the wider sweep.
  for (const root of checks.slice(0, 2)) results.push(await inspectWithRetry(inspectRoute, root));
  results.push(...await sweep(checks.slice(2), inspectRoute));

  // Use the same bound origin and identity as the lesson documents. Only aggregate
  // counts go in receipts. Never forward the candidate token on a redirect.
  const assets = await loadAssets(policy.routes.courses);
  const byKind = countAssetChecks(assets);
  async function inspectAsset(check) {
    const label = check.course + " " + check.kind;
    const path = validateRoutePath(check.path, "course asset");
    const referer = validateRoutePath(check.course + "?mode=focus", "lesson referer");
    const allowed = check.kind === "hostBackground"
      ? check.course === "/courses/4/3" && path === lessonBackground
      : path.startsWith("/flash-assets/");
    invariant(allowed && path === check.path, "asset path escaped the release");
    const requestUrl = new URL(path, baseOrigin);
    const response = await fetchImpl(requestUrl, {
      headers: {...headers, "sec-fetch-site": "same-origin",
        "sec-fetch-mode": "cors", "sec-fetch-dest": check.kind === "hostScript" ? "script"
          : ["sharedImage", "hostBackground"].includes(check.kind) ? "image" : "empty",
        referer: baseOrigin + referer},
      redirect: "manual",
      signal: AbortSignal.timeout(45_000),
    });
    invariant(response.url === requestUrl.href && !response.redirected, label + " asset URL changed");
    validateResponseDeploymentProvenance({response, path: label, policy,
      deploymentUrl: eventDeploymentUrl, gitSha: deployment.gitSha});
    await verifyAssetResponse(check, response, mode === "candidate");
  }
  await sweep(assets, inspectAsset);

  let apexRedirect = null;
  if (mode === "postflight") {
    const probe = validateRoutePath(policy.routes.apexProbe, "apex probe");
    const response = await fetchImpl(new URL(probe, "https://helpmath.ai"), {
      headers: {
        "cache-control": "no-cache",
        pragma: "no-cache",
        "user-agent": "helpmath-ci-service-identity/1",
      },
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const expectedLocation = new URL(probe, "https://www.helpmath.ai").href;
    const location = response.headers.get("location");
    invariant(response.status === 308, `apex returned ${response.status}; expected 308`);
    invariant(location === expectedLocation, "apex redirect did not preserve the exact path and query");
    apexRedirect = {status: response.status, location, pass: true};
  }

  const generatedAt = now();
  invariant(generatedAt instanceof Date && Number.isFinite(generatedAt.getTime()), "receipt time is invalid");
  invariant(observedDeploymentIdentity !== null, "deployment provenance was not observed");
  return {
    schemaVersion: 4,
    evidenceKind: mode === "candidate"
      ? "HELP_MATH_VERCEL_GIT_PRODUCTION_CANDIDATE_SMOKE"
      : "HELP_MATH_VERCEL_GIT_PRODUCTION_POSTFLIGHT",
    status: "PASS",
    generatedAtUtc: generatedAt.toISOString(),
    source: {
      repository: policy.repository,
      branch: policy.defaultBranch,
      commit: deployment.gitSha,
    },
    githubServiceIdentity: {
      appSender: policy.github.vercelApp.senderLogin,
      configuredInstallationId: deployment.githubAppInstallationId,
      eventInstallationId: deployment.eventInstallationId ?? null,
      senderId: deployment.githubAppSenderId,
      originEvidence: "github-authenticated-event-envelope",
      installationEvidence: "operator-verified-project-binding-not-event-proof",
      storedCredential: false,
    },
    eventDeploymentIdentity: {
      projectId: policy.vercel.projectId,
      deploymentId: deployment.deploymentId,
      deploymentUrl: eventDeploymentUrl,
      gitSha: deployment.gitSha,
    },
    observedDomainDeploymentIdentity: {
      origin: baseOrigin,
      projectId: observedDeploymentIdentity.projectId,
      deploymentUrl: observedDeploymentIdentity.deploymentUrl,
      gitSha: observedDeploymentIdentity.gitSha,
      routeResponseCount: results.length,
      consistentAcrossRouteSweep: true,
    },
    deploymentBinding: {
      comparedFields: ["projectId", "deploymentUrl", "gitSha"],
      eventToObservedDomainExactMatch: true,
      responseCount: results.length + assets.length,
    },
    vercel: {
      projectId: policy.vercel.projectId,
      projectName: policy.vercel.projectName,
      deploymentId: deployment.deploymentId,
      deploymentUrl: eventDeploymentUrl,
      environment: policy.vercel.environment,
      accessIdentity: mode === "candidate" ? "github-actions-oidc-trusted-source" : "public-domain",
    },
    checks: {
      routeCount: results.length,
      passed: results.length,
      results,
      assets: {passed: assets.length, byKind},
      transportRetries,
      apexRedirect,
    },
    releaseBoundary: {...policy.releaseBoundary},
    privacy: {
      containsCredential: false,
      containsOidcToken: false,
      containsResponseBody: false,
      containsPrivatePath: false,
    },
  };
}

function decodeJwtPayload(token) {
  invariant(typeof token === "string", "GitHub OIDC response did not contain a JWT");
  const parts = token.split(".");
  invariant(parts.length === 3 && parts.every((part) => part.length > 0), "GitHub OIDC response did not contain a JWT");
  let payload;
  try {
    payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    throw new Error("GitHub OIDC JWT payload is invalid");
  }
  invariant(plainObject(payload), "GitHub OIDC JWT payload must be a plain object");
  return payload;
}

export function validateGithubOidcClaims(token, {issuer, claims}) {
  invariant(issuer === "https://token.actions.githubusercontent.com", "OIDC issuer drifted");
  exactKeys(claims, [
    "aud",
    "environment",
    "event_name",
    "ref",
    "repository",
    "repository_id",
    "repository_owner",
    "repository_owner_id",
    "workflow_ref",
  ], "expected GitHub OIDC claims");
  const payload = decodeJwtPayload(token);
  invariant(payload.iss === issuer, "GitHub OIDC iss claim drifted");
  for (const [name, expected] of Object.entries(claims)) {
    invariant(typeof expected === "string" && expected.length > 0, `expected GitHub OIDC ${name} claim is unavailable`);
    const actual = payload[name];
    invariant(typeof actual === "string" && actual === expected, `GitHub OIDC ${name} claim drifted`);
  }
  return payload;
}

export async function requestGithubOidcToken({requestUrl, requestToken, issuer, claims, fetchImpl = fetch}) {
  invariant(typeof requestUrl === "string", "GitHub OIDC request URL is unavailable");
  invariant(typeof requestToken === "string" && requestToken.length >= 20, "GitHub OIDC request token is unavailable");
  invariant(claims?.aud === "https://vercel.com/helpmath-production", "OIDC audience drifted");
  // The runner supplies a request endpoint; it is not the JWT issuer URL.
  // GitHub documents *.actions.githubusercontent.com for OIDC token retrieval.
  const url = new URL(requestUrl);
  invariant(
    url.protocol === "https:"
      && url.hostname.endsWith(".actions.githubusercontent.com")
      && url.port === ""
      && url.username === ""
      && url.password === ""
      && url.hash === "",
    "GitHub OIDC request origin drifted",
  );
  url.searchParams.set("audience", claims.aud);
  const response = await fetchImpl(url, {
    headers: {authorization: `bearer ${requestToken}`},
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  invariant(response.status === 200, `GitHub OIDC endpoint returned ${response.status}`);
  const body = await response.json();
  // Match the official toolkit response contract: consume value, not metadata.
  invariant(plainObject(body), "GitHub OIDC response must be a plain object");
  validateGithubOidcClaims(body.value, {issuer, claims});
  return body.value;
}
