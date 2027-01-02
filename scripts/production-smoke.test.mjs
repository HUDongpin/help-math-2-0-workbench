import assert from "node:assert/strict";
import test from "node:test";
import {readPolicy} from "./lib/helpmath-vercel-ci.mjs";
import {lessonBackground} from "./lib/helpmath-course-assets.mjs";
import {runProductionSmoke} from "./production-smoke.mjs";

const origin = "https://www.helpmath.ai";
const {routes} = await readPolicy(new URL("../.github/helpmath-vercel-production-policy.json", import.meta.url));
const lessons = routes.courses.filter(row => /^\/courses\/[3-5]\//u.test(row.path));
const paths = ["/", "/es", ...lessons.flatMap(({path}) => [path, "/es" + path])];
const sitemap = "<urlset>" + paths.map(path => `<url><loc>${origin}${path}</loc></url>`).join("") + "</urlset>";
const robots = `User-Agent: *
Allow: /
Disallow: /api/
Disallow: /account
Disallow: /es/account
Disallow: /sign-in
Disallow: /es/sign-in
Disallow: /sign-up
Disallow: /es/sign-up
Disallow: /migration-status
Disallow: /es/migration-status
Disallow: /reference/
Disallow: /es/reference/
Disallow: /flash-assets/
Disallow: /current-js-preview-assets/
Disallow: /current-js-candidate-assets-internal/

Sitemap: ${origin}/sitemap.xml
`;

function fixture(path) {
  if (path.endsWith(".htm")) return {status: path === "/Home.htm" ? 308 : 307, headers: {location: "/"}};
  if (path === "/robots.txt") return {headers: {"content-type": "text/plain"}, body: robots};
  if (path === "/sitemap.xml") return {headers: {"content-type": "application/xml"}, body: sitemap};
  const headers = {
    "content-type": "text/html; charset=utf-8", "content-security-policy": "default-src 'self'; script-src 'self' 'nonce-0123456789012345678901=='",
    "strict-transport-security": "max-age=63072000", "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "DENY", "x-content-type-options": "nosniff", "permissions-policy": "camera=()",
  };
  const es = path.startsWith("/es");
  if (path.endsWith("/unknown-smoke-route")) {
    return {status: 404, headers: {...headers, "x-robots-tag": "noindex, nofollow"},
      body: `HELP Math<h1>${es ? "Página no encontrada" : "Page not found"}</h1>`};
  }
  const en = es ? path.slice(3) || "/" : path;
  const course = lessons.find(c => c.path === en);
  const host = en === "/courses/4/3" ? `<img class="lesson-shell2__source-background-text-image" src="${lessonBackground}">
    <div class="lesson-shell2__stage" data-loaded-swf-host-composite="true"></div>` : "";
  const main = course ? `<main class="lesson-shell2" data-release-id="${course.releaseId}"
    data-current-animation-id="${course.firstAnimationId}" data-current-js-pages="${course.pageCount}"
    data-runtime-available="true" data-host-presentation="modern-wide" data-map-open="false"
    data-legacy-hit-control-mode="inert-modern-surface">${host}</main>` : "HELP Math";
  return {headers, body: `<html lang="${es ? "es" : "en"}"><link rel="canonical" href="${origin}${path}"/>
    <link rel="alternate" hrefLang="en" href="${origin}${en}"/>
    <link rel="alternate" hrefLang="es" href="${origin}/es${en === "/" ? "" : en}"/>${main}</html>`};
}

async function run(edit = () => {}) {
  const calls = [];
  const report = await runProductionSmoke(async (url, init) => {
    calls.push({url, init});
    const path = new URL(url).pathname;
    const response = fixture(path);
    edit(path, response);
    return new Response(response.body, response);
  });
  assert.equal(calls.length, 78);
  assert.ok(calls.every(({url, init}) => new URL(url).origin === origin && init.redirect === "manual" &&
    init.signal instanceof AbortSignal && !new Headers(init.headers).has("authorization")));
  assert.deepEqual(new Set(calls.map(c => new URL(c.url).pathname).filter(path => paths.includes(path))), new Set(paths));
  return report;
}

test("public smoke checks every sitemap page, branded 404s, robots and all 14 redirects", async () => {
  const report = await run();
  assert.deepEqual(report.routes.filter(r => r.problem), []);
  assert.equal(report.failures, 0);
});

test("sitemap drift, closed crawling, forged metadata and unexpected responses fail without leaking data", async () => {
  const report = await run((path, r) => {
    if (path === "/sitemap.xml") r.body = sitemap.replace(origin, "https://secret.invalid");
    if (path === "/robots.txt") r.body = "User-Agent: *\nDisallow: /";
    if (path === "/es") r.body = r.body.replace("canonical", "prefetch");
    if (path === "/courses/3/1") r.body = r.body.replace('hrefLang="es"', 'hrefLang="fr"');
    if (path === "/es/courses/4/3") r.body = `<script>${r.body}</script>`;
    if (path === "/courses/5/13") delete r.headers["content-security-policy"];
    if (path === "/es/courses/5/13") r.headers["x-robots-tag"] = "noindex";
    if (path === "/unknown-smoke-route") r.body = "Not found";
    if (path === "/About.htm") r.headers.location = "https://secret.invalid";
    if (path === "/Login.htm") r.status = 404;
    if (path === "/courses/3/2") throw new Error("secret.invalid");
    if (path === "/courses/3/3") r.headers["content-length"] = "90000000";
  });
  assert.equal(report.failures, 12);
  assert.doesNotMatch(JSON.stringify(report), /secret\.invalid|<html|<script/u);
});

test("duplicate, missing or unpublished sitemap pages cannot silently pass", async () => {
  for (const xml of [sitemap.replace("/courses/4/3", "/courses/4/2"), sitemap.replace(/<url>.*?<\/url>/u, ""),
    sitemap.replace("/courses/4/3", "/privacy")]) {
    const report = await run((path, r) => { if (path === "/sitemap.xml") r.body = xml; });
    assert.deepEqual(report.routes.filter(r => r.problem).map(r => r.path), ["/sitemap.xml"]);
  }
});

test("Next renders bare canonical origin on home, but an inline policy must fail", async () => {
  const report = await run((path, r) => {
    if (path === "/" || path === "/es") r.body = r.body.replaceAll(origin + '/"', origin + '"');
    if (path === "/courses/4/10") r.headers["content-security-policy"] += " 'unsafe-inline'";
  });
  assert.deepEqual(report.routes.filter(r => r.problem).map(r => r.path), ["/courses/4/10"]);
});
