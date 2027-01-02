// The combined build must work with just the checked-in metadata on a clean runner.
// Only the protected candidate and public postflight can prove private media delivery.
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {readdir, readFile} from "node:fs/promises";
import {once} from "node:events";
import {createInterface} from "node:readline";
import {chromium} from "@playwright/test";
import {previousFiles, restoreCanvasImports} from "../apps/web/lib/g678-previous-player.ts";
import {openingAssets} from "./lib/helpmath-course-assets.mjs";
import {boundedBody, checkLessonResponse, expectedChecks, readPolicy} from "./lib/helpmath-vercel-ci.mjs";

const policy = await readPolicy(".github/helpmath-vercel-production-policy.json");
const loadable = JSON.parse(await readFile("apps/web/.next-g678-compiled-local-qa/react-loadable-manifest.json", "utf8"));
// A build-wide hash breaks old tabs when they first request a later page.
// The lazy files must exist and keep independent content versions.
const chunks = new Set(await readdir("apps/web/.next-g678-compiled-local-qa/static/chunks"));
const versions = new Set();
for (const {files} of Object.values(loadable)) {
  for (const file of files) {
    const match = /^static\/chunks\/([A-Za-z0-9_-]+\.([a-f0-9]+)\.js)$/u.exec(file);
    if (!match) continue;
    assert(chunks.has(match[1]), "missing lazy chunk: " + file);
    versions.add(match[2]);
  }
}
assert(versions.size > 1, "lazy scripts must not share a build-wide version");
// Production builds refuse a different number of classroom files, or too many
// changed ones, because open lessons still request the earlier files. Previews
// skip that rule, so find a problem here, before merging.
const live = previousFiles(await readFile("apps/web/lib/g678-prior-files.json", "utf8"));
const outputFile = name => readFileSync("apps/web/.next-g678-compiled-local-qa/" + name);
const active = [...new Set(Object.values(loadable).flatMap(row => row.files))].sort().map(name => {
  const bytes = outputFile(name);
  return [name, bytes.length, createHash("sha256").update(bytes).digest("hex")];
});
assert.equal(active.length, live.length, "the number of classroom files no longer matches the production rule");
const available = new Map(active.map(row => [row[2], row[0]]));
restoreCanvasImports(active, live, available, outputFile);
const changed = live.filter(row => !available.has(row[2]));
console.log(`Classroom files: ${active.length}, changed since the pinned release: ${changed.length}`);
assert(changed.length <= 64 && changed.reduce((total, row) => total + row[1], 0) <= 8388608,
  `too many changed classroom files for a production build: ${changed.length}`);
const openings = JSON.parse(await readFile("apps/web/.next-g678-compiled-local-qa/g678-opening-programs.json", "utf8"));
assert.equal(Object.keys(openings).length, 44);
const core = JSON.parse(await readFile("apps/web/.next-g678-compiled-local-qa/g678-core-scripts.json", "utf8"));
assert(core.common.length > 0 && core.common.length <= 16);
// Chromium can separate the proxy's script links and Next's style links
// with a newline. Never treat a second field as part of the last script.
const earlyScripts = links => [...links.matchAll(/<([^<>\r\n]+)>([^,<>\r\n]*)/gu)]
  .filter(([, , attributes]) => /;\s*as\s*=\s*"?script"?(?:\s*;|$)/iu.test(attributes));
for (const name of ["layout", "page"]) {
  assert.equal(core.common.filter(file => file.startsWith("static/chunks/app/[locale]/" + name + "-")).length, 1);
}
assert.deepEqual(Object.keys(core.courses).sort(), Object.keys(openings).sort());
const middlewareTrace = JSON.parse(await readFile("apps/web/.next-g678-compiled-local-qa/server/middleware.js.nft.json", "utf8"));
assert(middlewareTrace.files.some(file => file.endsWith("/g678-core-scripts.json")), "startup scripts missing from middleware trace");
assert.deepEqual(JSON.parse(await readFile(
  "apps/web/.next-g678-compiled-local-qa/standalone/apps/web/.next-g678-compiled-local-qa/g678-core-scripts.json", "utf8",
)), core, "standalone player scripts differ from the client build");
const sharedTrace = JSON.parse(await readFile(
  "apps/web/.next-g678-compiled-local-qa/server/app/[locale]/courses/shared/[lesson]/[moduleLesson]/page.js.nft.json", "utf8",
));
assert(sharedTrace.files.some(file => file.endsWith("/g678-opening-programs.json")), "shared course startup manifest missing from server trace");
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
  // Only an admitted top-level lesson document gets the extended script links.
  const shared = "/courses/shared/nms002/1?mode=focus";
  for (const [path, headers] of [
    ["/?screen=lessons", {"sec-fetch-dest": "document"}],
    ["/courses/3/1?mode=focus", {"sec-fetch-dest": "document"}],
    ["/courses/shared/dat001/9", {"sec-fetch-dest": "document"}],
    [shared, {"sec-fetch-dest": "empty", rsc: "1"}],
    ["/es/courses/shared/dat001/8?mode=focus", {"sec-fetch-dest": "empty", rsc: "1", "next-router-prefetch": "1"}],
  ]) {
    const checkResponse = async url => {
      const response = await fetch(url, {headers, redirect: "manual", signal: AbortSignal.timeout(20_000)});
      const links = response.headers.get("link") ?? "";
      await response.body?.cancel();
      assert.equal(earlyScripts(links).length, 0, path);
      assert(!/\/flash-assets\/|objects\/|blob\./u.test(links), path);
      return response;
    };
    let response = await checkResponse(origin + path);
    // A local Next server may canonicalize an RSC request without its cache key.
    // Validate both responses and follow only that same-course redirect once.
    if (headers.rsc === "1" && response.status === 307) {
      const next = new URL(response.headers.get("location") ?? "", origin);
      const canonical = next.href;
      assert.equal(next.searchParams.getAll("_rsc").length, 1, path);
      next.searchParams.delete("_rsc");
      // The default-locale rewrite can retain its explicit /en prefix.
      assert(next.href === origin + path || (path.startsWith("/courses/") && next.href === origin + "/en" + path),
        "unexpected RSC redirect for " + path);
      response = await checkResponse(canonical);
    }
    assert.equal(response.status, path === "/courses/shared/dat001/9" ? 404 : 200, path);
    if (headers.rsc === "1") {
      assert.match(response.headers.get("content-type") ?? "", /^text\/x-component\b/u);
      assert.match(response.headers.get("cache-control") ?? "", /no-store/iu);
      assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/iu);
    }
  }
  console.log(`Combined build passed ${checks.length} direct, focus, directory and negative route checks.`);
}

// The rewrite and its static destination must both refuse a bare media URL.
// The ordinary lesson player still exercises its native Audio requests below.
async function checkRecordingAccess() {
  const assets = await openingAssets(policy.routes.courses);
  const recordings = assets.filter(asset => asset.kind === "elementaryAudio");
  for (const recording of recordings) {
    const url = new URL(recording.path, origin);
    const result = await fetch(url, {redirect: "manual"});
    await result.body?.cancel();
    assert.equal(result.status, 404, recording.course + " direct recording");
    const alias = new URL(url);
    alias.pathname = alias.pathname.replace("/flash-assets/", "/current-js-preview-assets/");
    const direct = await fetch(alias, {redirect: "manual"});
    await direct.body?.cancel();
    assert.equal(direct.status, 404, recording.course + " direct recording alias");
    const response = await fetch(url, {
      headers: {
        referer: origin + "/es" + recording.course + "?mode=focus",
        "sec-fetch-site": "same-origin", "sec-fetch-mode": "cors", "sec-fetch-dest": "empty",
        range: "bytes=0-31",
      },
      redirect: "manual",
    });
    assert.equal(response.status, 206, recording.course + " lesson audio range");
    assert.equal(response.headers.get("content-range"), "bytes 0-31/" + recording.bytes);
    assert.match(response.headers.get("cache-control") ?? "", /private.*no-store/u);
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/u);
    assert.equal((await response.arrayBuffer()).byteLength, 32);
  }
  console.log("Verified classroom ranges and both direct-link denials for", recordings.length, "elementary recordings.");
}

// The server can list all the links while a client-side grade filter hides them.
async function checkDirectoryFilters(page, locale) {
  const es = locale === "es";
  const prefix = es ? "/es" : "";
  await page.goto(origin + (prefix || "/") + "?screen=lessons", {waitUntil: "domcontentloaded"});
  await page.getByRole("timer").waitFor({state: "visible"});
  const directory = page.locator('[data-workspace-screen="lessons"]');
  const filters = directory.getByRole("group", {name: es ? "Filtrar por grado" : "Filter by grade"});
  async function checkCards(group) {
    const paths = policy.routes.courses
      .filter(row => !group || row.path.startsWith(`/courses/${group}/`))
      .map(row => prefix + row.path + "?mode=focus");
    const cards = directory.locator('a[href*="/courses/"]:not([data-current-lesson]):visible');
    const links = await cards.evaluateAll(nodes => nodes.map(card => card.getAttribute("href")));
    assert.deepEqual(links.sort(), paths.sort(), `${locale} directory filter ${group ?? "all"}`);
  }
  await checkCards();
  // Grades 6–8 share one list, so they have the single button checked below.
  for (const grade of [3, 4, 5]) {
    await filters.getByRole("button", {name: (es ? "Grado " : "Grade ") + grade, exact: true}).click();
    await checkCards(String(grade));
  }
  const all = filters.getByRole("button", {name: es ? "Todos" : "All", exact: true});
  await all.click();
  await checkCards();
  await filters.getByRole("button", {name: es ? "Grados 6 a 8" : "Grades 6–8", exact: true}).click();
  await checkCards("shared");
  await all.click();
  await checkCards();
  console.log(locale, "all grade filters expose their complete lesson sets");
}

// The asset handler authorizes the actual classroom Referer. A soft navigation
// may start on the directory URL, even when typing the same address works.
async function checkCardNavigation(page, locale, course, requests) {
  const prefix = locale === "es" ? "/es" : "";
  const href = prefix + course.path + "?mode=focus";
  const id = course.firstAnimationId;
  const assetRoot = `/flash-assets/g678-local/${id}/hfr/`;
  requests.length = 0;
  await page.goto(origin + (prefix || "/") + "?screen=lessons", {waitUntil: "domcontentloaded"});
  await page.getByRole("timer").waitFor({state: "visible"});
  const card = page.locator(`[data-workspace-screen="lessons"] a[href="${href}"]:not([data-current-lesson])`);
  await card.scrollIntoViewIfNeeded();
  assert.equal(requests.length, 0, "directory requested private media before selecting a course");
  await card.click();
  await page.waitForURL(origin + href);
  await page.locator(`[data-hfr-page="${id}"] canvas[data-canvas-status="failed"]`).waitFor({state: "attached"});
  await checkModernPlayer(page, href);
  assert(requests.some(request => new URL(request.url()).pathname === assetRoot + id + ".data.json"), href);
  for (const request of requests) {
    const ref = new URL(await request.headerValue("referer"));
    assert.equal(ref.origin, origin, href);
    assert.equal(ref.pathname, prefix + course.path, "private request before classroom navigation: " + href);
    assert(new URL(request.url()).pathname.startsWith(assetRoot), "unexpected speculative media request: " + href);
  }
  console.log(locale, course.path, "directory click uses the active lesson for every resource");
}

async function checkModernPlayer(page, url) {
  const host = page.locator("main.lesson-shell2");
  // A stale caller used to open a duplicate map on the next frame on wide screens.
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  assert.equal(await host.getAttribute("data-host-presentation"), "modern-wide", url);
  assert.equal(await host.getAttribute("data-map-open"), "false", url);
  assert.equal(await host.locator(".lesson-shell2__modern-toolbar:visible").count(), 1, url);
  assert.equal(await host.locator(".lesson-shell2__spine:visible").count(), 1, url);
  assert.equal(await host.locator(".lesson-shell2__source-chrome, .lesson-shell2__legacy-hit").count(), 0, url);
}

async function checkClient() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 1680, height: 1050}, serviceWorkers: "block"});
    const errors = [];
    const privateRequests = [];
    page.on("request", request => {
      if (new URL(request.url()).pathname.startsWith("/flash-assets/g678-local/")) privateRequests.push(request);
    });
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      const url = new URL(response.url());
      if (url.origin === origin && url.pathname.startsWith("/_next/static/") && response.status() >= 400) {
        errors.push(response.status() + " " + url.pathname);
      }
    });
    // A preload request alone cannot prove webpack included a working registry.
    // CI withholds the private bytes and checks the exact renderer handles denial.
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      return url.origin === origin && !url.pathname.startsWith("/flash-assets/g678-local/")
        ? route.continue() : route.abort();
    });
    for (const locale of ["en", "es"]) await checkDirectoryFilters(page, locale);
    assert.equal(privateRequests.length, 0, "grade filters must not prefetch private resources");
    for (const path of ["/courses/shared/nms002/1", "/courses/shared/geo001/3", "/courses/shared/dat001/8"]) {
      const course = policy.routes.courses.find(row => row.path === path);
      for (const locale of ["en", "es"]) await checkCardNavigation(page, locale, course, privateRequests);
    }
    const resources = await openingAssets(policy.routes.courses);
    let largestScript = 0;
    for (const locale of ["en", "es"]) {
      if (locale === "es") await page.setViewportSize({width: 390, height: 844});
      for (const {path, firstAnimationId: id} of policy.routes.courses) {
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
        if (shared) {
          const stage = page.locator(`.runtime-stage[data-animation-module="${id}"] [data-hfr-page="${id}"]`);
          await stage.locator('canvas[data-canvas-status="failed"]').waitFor({state: "attached"});
          assert.equal(await stage.getAttribute("data-hfr-session-error"), "HFR_PAGE_LOAD_FAILED", url);
          const hints = await page.locator('link[rel="preload"][href^="/flash-assets/g678-local/"]')
            .evaluateAll(nodes => nodes.map(node =>
              [node.getAttribute("href"), node.as, node.crossOrigin === "" ? "anonymous" : node.crossOrigin]).sort());
          const planned = resources.filter(row => row.course === path &&
            ["data", "sharedAudio", "sharedImage"].includes(row.kind)).map(row =>
            row.kind === "sharedImage" ? [row.path, "image", null] : [row.path, "fetch", "anonymous"]);
          assert.deepEqual(hints, planned.sort(), "incorrect or duplicate opening hints for " + url);
          // Verify discovery in the original document, before any client effect.
          const html = await response.text();
          const head = html.split("</head>")[0];
          const links = (await response.headerValues("link")).join(", ");
          assert(!/\/flash-assets\/|objects\/|blob\./u.test(links), "private media in HTTP link header");
          const pictureLinks = [...head.matchAll(/<link\b[^>]*\bas="image"[^>]*>/gu)]
            .map(([tag]) => tag).filter(tag => tag.includes("/flash-assets/g678-local/"));
          const pictures = planned.filter(([, as]) => as === "image");
          assert.equal(pictureLinks.length, pictures.length, "wrong number of opening image links: " + url);
          for (const [href] of pictures) {
            assert(pictureLinks.some(tag => tag.includes('href="' + href + '"') && /fetchpriority="high"/iu.test(tag)),
              "opening bitmap not prioritized in the HTML: " + href);
          }
          const playerName = ["shared-nms002-l01-p001", "shared-alg001-l06-p001"].includes(id)
            ? "g678-source-lesson-player" : "descriptor-driven-whole-lesson-player";
          const playerKey = "components/g678/course-players.tsx -> ./" + playerName;
          const playerFiles = loadable[playerKey].files.filter(file => file.endsWith(".js"));
          const plannedFiles = [...new Set([...playerFiles, ...openings[id]])].filter(file => !core.common.includes(file));
          assert.deepEqual(core.courses[id], plannedFiles);
          const plannedUrls = [...core.common, ...plannedFiles].map(file =>
            "/_next/" + file.split("/").map(encodeURIComponent).join("/"));
          const earlyLinks = earlyScripts(links);
          assert(earlyLinks.every(([, , attributes]) =>
            /;\s*rel=preload\s*;/iu.test(attributes) && /;\s*fetchpriority=high(?:\s*;|$)/iu.test(attributes)),
            "unexpected script link attributes for " + url);
          const earlyUrls = earlyLinks.map(([, url]) => url);
          assert.deepEqual(earlyUrls, plannedUrls, "wrong early scripts for " + url);
          const deployed = earlyLinks.map(([link]) => link.replace(">", "?dpl=dpl_" + "a".repeat(28) + ">")).join(", ");
          assert(earlyLinks.length <= 16 && Buffer.byteLength(deployed) <= 2048,
            "oversized startup links");
          for (const url of earlyUrls) {
            assert(head.includes('href="' + url + '"') || head.includes('src="' + url + '"'), "unused early script " + url);
          }
          const programKey = "../../packages/demos/src/registry.openings.generated.ts -> ./modules/" + id;
          const [entry, ...programs] = openings[id];
          assert.deepEqual(programs, loadable[programKey].files);
          const entryURL = "/_next/" + entry.split("/").map(encodeURIComponent).join("/");
          assert(head.includes('href="' + entryURL + '"') || head.includes('src="' + entryURL + '"'), "late classroom entry: " + url);
          for (const key of [playerKey, programKey]) {
            const scripts = loadable[key]?.files.filter(file => file.endsWith(".js"));
            assert(scripts?.length, "missing script in build manifest: " + key);
            for (const file of scripts) {
              assert(head.includes('href="/_next/' + file + '"') || head.includes('src="/_next/' + file + '"'),
                "late script discovery: " + url + " " + file);
            }
          }
          assert(!head.includes("/courses/%5Bgrade%5D/%5Blesson%5D/page-"), "elementary player on shared route");
          const bytes = await page.evaluate(() => Math.max(0, ...performance.getEntriesByType("resource")
            .filter(r => new URL(r.name).pathname.endsWith(".js")).map(r => r.decodedBodySize)));
          // The previous monolithic shared script decoded to 22.6 MB on every first visit.
          assert(bytes > 0 && bytes <= 3 * 1024 * 1024, `${path} unexpected opening script size: ${bytes}`);
          largestScript = Math.max(largestScript, bytes);
        } else {
          await page.locator('.runtime-stage[data-runtime-first-paint="ready"]').first().waitFor();
        }
        await checkModernPlayer(page, url);
        assert.deepEqual(errors, [], url);
        console.log(locale, path, shared ? "requested opening data" : "reported first paint");
      }
    }
    console.log(`Largest decoded JS file across 88 shared openings: ${largestScript} bytes.`);
  } finally {
    await browser.close();
  }
}

try {
  await start();
  await checkDocuments();
  await checkRecordingAccess();
  await checkClient();
} finally {
  if (server.exitCode === null) server.kill();
  await exit;
}
