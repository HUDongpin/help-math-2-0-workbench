// The combined build must work with just the checked-in metadata on a clean runner.
// Only the protected candidate and public postflight can prove private media delivery.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {once} from "node:events";
import {createInterface} from "node:readline";
import {chromium} from "@playwright/test";
import {boundedBody, checkLessonResponse, expectedChecks, readPolicy} from "./lib/helpmath-vercel-ci.mjs";

const policy = await readPolicy(".github/helpmath-vercel-production-policy.json");
const port = "3467";
const origin = "http://127.0.0.1:" + port;
const server = spawn(process.execPath, [
  "scripts/g678-release-local.mjs", "start", "apps/web/.g678-preview-inputs", port,
], {stdio: ["ignore", "pipe", "inherit"]});
const exit = once(server, "exit");
const output = createInterface({input: server.stdout});
async function start() {
  const timer = setTimeout(() => server.kill(), 90_000);
  try {
    for await (const line of output) {
      console.log(line);
      if (line.includes("Ready in")) return;
    }
    throw new Error("Combined loopback server failed to start");
  } finally {
    clearTimeout(timer);
  }
}

async function checkDocuments() {
  const checks = expectedChecks(policy);
  for (const check of checks) {
    const response = await fetch(origin + check.path, {redirect: "manual", signal: AbortSignal.timeout(20_000)});
    assert.equal(response.status, check.status, check.path);
    checkLessonResponse(check, await boundedBody(response), response.headers, policy.routes.courses);
  }
  console.log(`Combined build passed ${checks.length} direct, focus, directory and negative route checks.`);
}

async function checkClient() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 1280, height: 900}, serviceWorkers: "block"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    // An empty webpack registry never requests the opening. No private bytes are
    // available in CI. Stop the request at the browser and verify its exact URL.
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      return url.origin === origin && !url.pathname.startsWith("/flash-assets/g678-local/")
        ? route.continue() : route.abort();
    });
    const courses = policy.routes.courses.filter(row => row.path.startsWith("/courses/shared/") || row.path.endsWith("/1"));
    for (const {path, firstAnimationId: id} of courses) {
      for (const locale of ["en", "es"]) {
        const url = origin + (locale === "es" ? "/es" : "") + path + "?mode=focus";
        const shared = path.startsWith("/courses/shared/");
        const expected = `${origin}/flash-assets/g678-local/${id}/hfr/${id}.data.json`;
        const [response] = await Promise.all([
          page.goto(url, {waitUntil: "domcontentloaded"}),
          shared && page.waitForRequest(request => request.url() === expected && request.method() === "GET"),
        ]);
        assert.equal(response?.status(), 200, url);
        assert.equal(page.url(), url);
        const player = page.locator(".lesson-shell2");
        await player.waitFor({state: "visible"});
        assert.equal(await player.getAttribute("data-current-animation-id"), id, url);
        if (!shared) await page.locator('.runtime-stage[data-runtime-first-paint="ready"]').first().waitFor();
        assert.deepEqual(errors, [], url);
        console.log(locale, path, shared ? "requested opening data" : "reported first paint");
      }
    }
  } finally {
    await browser.close();
  }
}

try {
  await start();
  await checkDocuments();
  await checkClient();
} finally {
  if (server.exitCode === null) server.kill();
  await exit;
}
