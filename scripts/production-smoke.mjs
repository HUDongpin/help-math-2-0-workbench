#!/usr/bin/env node
// Read-only checks of the public site. No event URL, credential, or deployment
// header is needed. The protected candidate and postflight checks run separately.
import {appendFile, writeFile} from "node:fs/promises";
import {boundedBody, checkLessonResponse, expectedChecks, readPolicy} from "./lib/helpmath-vercel-ci.mjs";
import {DEFAULT_ORIGIN as origin, DEFAULT_TIMEOUT_MS} from "./lib/production-route-health.mjs";

const legacy = [
  "Home", "About", "AcademicLanguage", "SIOP", "Content", "Standards", "Evidence",
  "Awards", "Resources", "Sales", "Trial", "Purchasing", "Login", "TechSpecs",
];

function requireCheck(condition, message) {
  if (!condition) throw new Error(message);
}

function checkRobots(body) {
  const disallowed = [
    "/api/", "/account", "/es/account", "/sign-in", "/es/sign-in", "/sign-up", "/es/sign-up",
    "/migration-status", "/es/migration-status", "/reference/", "/es/reference/",
    "/flash-assets/", "/current-js-preview-assets/", "/current-js-candidate-assets-internal/",
  ];
  const expected = ["User-Agent: *", "Allow: /", ...disallowed.map(path => `Disallow: ${path}`),
    `Sitemap: ${origin}/sitemap.xml`];
  const lines = body.split(/\r?\n/u).map(line => line.trim()).filter(Boolean);
  requireCheck(lines.join("\n") === expected.join("\n"), "production crawl rules or sitemap declaration changed");
}

function checkSitemap(xml, pages) {
  // Never follow URLs supplied by the network. Require exact membership and
  // fetch the same pages from the trusted release matrix even if XML is broken.
  const expected = new Set(pages.map(({path}) => origin + path));
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/gu)];
  requireCheck(/^\s*(?:<\?xml[^>]*>\s*)?<urlset\b[^>]*>/u.test(xml) && /<\/urlset>\s*$/u.test(xml) &&
    entries.length === expected.size && xml.match(/<loc\b/gu)?.length === expected.size &&
    !/<!--|<!DOCTYPE/iu.test(xml), "expected the complete bilingual production sitemap");
  for (const [, entry] of entries) {
    const url = entry.match(/<loc>([^<]+)<\/loc>/u)?.[1];
    requireCheck(expected.delete(url), "unexpected, malformed or duplicate sitemap URL");
  }
}

function checkHtml(check, body, headers) {
  const {path, status} = check;
  for (const name of ["content-security-policy", "strict-transport-security", "permissions-policy",
    "referrer-policy", "x-content-type-options", "x-frame-options"]) {
    requireCheck(headers.get(name)?.trim(), `missing ${name}`);
  }
  checkLessonResponse(check, body, headers);
  const html = body.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/giu, "");
  const es = /^\/es(?:\/|$)/u.test(path);
  const robots = headers.get("x-robots-tag") ?? "";
  if (status === 404) {
    requireCheck(html.includes("HELP Math") && html.includes(es ? "<h1>Página no encontrada</h1>" : "<h1>Page not found</h1>")
      && /\bnoindex\b/iu.test(robots), "expected a localized, branded noindex 404");
    return;
  }
  const tags = html.match(/<(?:link|meta)\s[^>]+>/giu) ?? [];
  const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, "iu"))?.[1];
  const directives = tags.filter(tag => attr(tag, "name") === "robots").map(tag => attr(tag, "content"));
  requireCheck(!/\b(?:noindex|nofollow|none)\b/iu.test([robots, ...directives].join(",")), "public page blocked from indexing");
  const matchesPublicUrl = (actual, route) =>
    actual === origin + route || (route === "/" && actual === origin);
  const script = headers.get("content-security-policy").match(/(?:^|;\s*)script-src ([^;]+)/iu)?.[1];
  requireCheck(/'nonce-[a-zA-Z0-9+/]{22}=='/u.test(script) && !script.includes("'unsafe-inline'"), "expected nonce-based document scripts");
  const canonical = tags.filter(tag => attr(tag, "rel") === "canonical");
  requireCheck(canonical.length === 1 && matchesPublicUrl(attr(canonical[0], "href"), path), "incorrect canonical URL");
  const enPath = es ? path.slice(3) || "/" : path;
  for (const [locale, href] of [["en", enPath], ["es", enPath === "/" ? "/es" : "/es" + enPath]]) {
    const links = tags.filter(tag => attr(tag, "rel") === "alternate" && attr(tag, "hreflang") === locale);
    requireCheck(links.length === 1 && matchesPublicUrl(attr(links[0], "href"), href), `incorrect ${locale} hreflang`);
  }
}

async function probe(check, pages, fetchImpl) {
  const {path, status} = check;
  const result = {path, expected: status, status: null, problem: null};
  let response;
  let body;
  try {
    response = await fetchImpl(origin + path, {
      redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
      headers: {"user-agent": "helpmath-public-smoke/1"},
    });
    result.status = response.status;
    body = await boundedBody(response);
  } catch {
    result.problem = "request failed, timed out or exceeded response limits";
    return result;
  }
  try {
    const {headers} = response;
    requireCheck(result.status === status, `expected HTTP ${status}`);
    if (status === 307 || status === 308) {
      requireCheck(["/", origin + "/"].includes(headers.get("location")), "expected redirect to the public home");
    } else {
      const type = headers.get("content-type")?.split(";")[0].toLowerCase();
      if (path === "/sitemap.xml") {
        requireCheck(type === "application/xml" || type === "text/xml", "expected XML");
        checkSitemap(body, pages);
      } else if (path === "/robots.txt") {
        requireCheck(type === "text/plain", "expected plain text");
        checkRobots(body);
      } else {
        requireCheck(type === "text/html", "expected HTML");
        checkHtml(check, body, headers);
      }
    }
  } catch (error) {
    // Contract errors use only fixed labels and the trusted path. Never retain
    // response bodies, header values or exception details from the network.
    result.problem = error.message;
  }
  return result;
}

export async function runProductionSmoke(fetchImpl = fetch) {
  const policy = await readPolicy(new URL("../.github/helpmath-vercel-production-policy.json", import.meta.url));
  // Shared G6–8 cards are host-dependent and not in the static sitemap.
  const pages = expectedChecks(policy).filter(({path, status}) =>
    status === 200 && !path.includes("?") && !path.includes("/courses/shared/"));
  const checks = [
    {path: "/robots.txt", status: 200}, {path: "/sitemap.xml", status: 200}, ...pages,
    {path: "/unknown-smoke-route", status: 404}, {path: "/es/unknown-smoke-route", status: 404},
    ...legacy.map(name => ({path: `/${name}.htm`, status: name === "Home" ? 308 : 307})),
  ];
  const routes = [];
  for (let i = 0; i < checks.length; i += 4) {
    routes.push(...await Promise.all(checks.slice(i, i + 4).map(check => probe(check, pages, fetchImpl))));
  }
  return {origin, checkedAt: new Date().toISOString(), failures: routes.filter(route => route.problem).length, routes};
}

if (import.meta.main) {
  const report = await runProductionSmoke();
  await writeFile("production-smoke.json", JSON.stringify(report, null, 2) + "\n");
  const summary = [
    `### HELP Math production smoke — ${report.failures} failures in ${report.routes.length} checks`,
    ...report.routes.filter(r => r.problem).map(r => `- ${r.path} (HTTP ${r.status ?? "unavailable"}) — ${r.problem}`),
  ].join("\n") + "\n";
  process.stdout.write(summary);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
  if (report.failures) process.exitCode = 1;
}
