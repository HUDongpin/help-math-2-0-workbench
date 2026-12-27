// Release checks run without npm packages, private storage credentials or a media checkout.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile} from "node:fs/promises";
import {G678_RELEASE_RUNTIME_LOCK as lock} from "../../apps/web/lib/g678-release-runtime-lock.ts";
import {G4_L3_HOST_COMPOSITE_SHA256} from "../../apps/web/lib/g4-l3-host-composite-asset-policy.ts";
import {hashedLessonBackgroundPath} from "../../apps/web/lib/lesson-background-path.mjs";

const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const expected = {script: 29, elementaryAudio: 64, hostScript: 1, hostBackground: 1, data: 44, sharedAudio: 42, sharedImage: 24, reading: 8, denied: 4};

// G4 L3 also uses a registered canvas and a separately loaded background.
// Only this exact background may be requested outside /flash-assets/.
const hostAssets = Object.entries(G4_L3_HOST_COMPOSITE_SHA256);
const [backgroundPath, backgroundHash] = hostAssets.find(([key]) => key.endsWith(".svg"));
export const lessonBackground = hashedLessonBackgroundPath(backgroundPath, backgroundHash);

export function countAssetChecks(checks) {
  const counts = {};
  for (const {kind} of checks) counts[kind] = (counts[kind] ?? 0) + 1;
  assert.deepEqual(counts, expected, "Release opening asset matrix changed");
  return counts;
}

export async function openingAssets(courses) {
  const json = async (name, pin) => {
    const bytes = await readFile(new URL("../../" + name, import.meta.url));
    if (pin) assert(bytes.length === pin.bytes && sha256(bytes) === pin.sha256, "Shared asset manifest mismatch");
    return JSON.parse(bytes);
  };
  const elementary = await json("deployment/current-js-controlled-preview-v2/manifest.json");
  const shared = await json("apps/web/.g678-preview-inputs/assets/MANIFEST.json", lock.assets);
  const readings = await json("apps/web/lib/reviewed-math-readings.json");
  const resources = Object.keys(shared.assets);
  const checks = [];
  function add(course, kind, path, entry) {
    assert(Number.isSafeInteger(entry?.bytes) && entry.bytes > 0 && entry.bytes <= 5 * 1024 * 1024 &&
      /^[a-f0-9]{64}$/u.test(entry.sha256), `${course} invalid ${kind} asset metadata`);
    checks.push({course, kind, path, bytes: entry.bytes, sha256: entry.sha256});
  }
  for (const {path, firstAnimationId: id, releaseId} of courses) {
    if (!path.startsWith("/courses/shared/")) {
      const root = `courses/${id}/`;
      const files = elementary.entries.filter(row => row.assetPath.startsWith(root));
      const names = new Set(files.map(row => row.assetPath.slice(root.length)));
      assert(names.size === files.length && names.has("canvas-renderer.js") &&
        names.has("audio/source-intro-0.mp3") && names.has("audio/source-intro-1.mp3"),
      `${path} missing or duplicate elementary opening assets`);
      for (const file of files) {
        assert(file.releaseId === releaseId, `${path} incorrect elementary release`);
        const script = file.assetPath === root + "canvas-renderer.js";
        if (!script && !/^audio\/[a-zA-Z0-9_-]+\.mp3$/u.test(file.assetPath.slice(root.length))) continue;
        add(path, script ? "script" : "elementaryAudio", `/flash-assets/${file.assetPath}?sha256=${file.sha256}`, file);
      }
      if (path === "/courses/4/3") {
        for (const [key, digest] of hostAssets) {
          const file = elementary.entries.find(row => row.assetPath === key);
          assert.equal(file?.sha256, digest, "G4 L3 host asset mismatch");
          if (key === backgroundPath) add(path, "hostBackground", lessonBackground, file);
          else add(path, "hostScript", `/flash-assets/${key}?sha256=${digest}`, file);
        }
      }
      continue;
    }
    const base = `/flash-assets/g678-local/${id}/hfr/`;
    const data = `${id}.data.json`;
    assert.equal(shared.pages[id]?.dataResource, data, `${path} missing opening data`);
    add(path, "data", base + data, shared.assets[`${id}/${data}`]);
    for (const key of resources) {
      if (!key.startsWith(id + "/media/")) continue;
      const file = key.slice(id.length + 1);
      if (file.endsWith(".mp3")) add(path, "sharedAudio", base + file, shared.assets[key]);
      else if (/\.(?:png|jpe?g)$/u.test(file)) add(path, "sharedImage", base + file, shared.assets[key]);
      else assert.fail(`${path} has an unverified opening resource type`);
    }
    // One reviewed English/Spanish pair per module. A different lesson must be refused.
    if (path.endsWith("/1")) {
      const prefix = id.replace(/p001$/u, "p");
      const page = Object.keys(readings).find(key => key.startsWith(prefix) &&
        Object.hasOwn(shared.pages, key) && Object.keys(readings[key].audio).some(file => file.endsWith("-es.mp3")));
      assert(page, `${path} missing reviewed reading`);
      for (const lang of ["en", "es"]) {
        const audio = readings[page].audio;
        const file = Object.keys(audio).find(key => key.endsWith(`-${lang}.mp3`));
        assert(/^media\/[a-zA-Z0-9_-]+\.mp3$/u.test(file), `${path} missing ${lang} reading`);
        add((lang === "es" ? "/es" : "") + path, "reading", `/flash-assets/g678-local/${page}/hfr/${file}`, audio[file]);
      }
      checks.push({course: path.slice(0, -1) + "2", kind: "denied", path: base + data});
    }
  }
  countAssetChecks(checks);
  return checks;
}

export async function verifyAssetResponse(check, response, protectedOrigin) {
  const {kind, course, bytes} = check;
  const label = course + " " + kind;
  const mustStayPrivate = !["script", "elementaryAudio", "hostBackground"].includes(kind);
  assert.equal(response.status, kind === "denied" ? 404 : 200, label + " status");
  if (protectedOrigin || mustStayPrivate) {
    assert(/(?:^|[,\s])noindex(?:[,\s]|$)/iu.test(response.headers.get("x-robots-tag") ?? ""), label + " missing noindex");
  }
  if (mustStayPrivate) assert(/\bno-store\b/iu.test(response.headers.get("cache-control") ?? ""), label + " must be private");
  if (kind === "denied") {
    await response.body?.cancel();
    return;
  }
  const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const types = kind === "data" ? ["application/json"]
    : kind === "script" || kind === "hostScript" ? ["application/javascript", "text/javascript"]
    : kind === "hostBackground" ? ["image/svg+xml"]
    : kind === "sharedImage" ? [check.path.endsWith(".png") ? "image/png" : "image/jpeg"]
    : ["audio/mpeg", "audio/mp3"];
  assert(types.includes(type), label + " content type");
  const length = response.headers.get("content-length");
  if (length !== null) assert(Number(length) >= 0 && Number(length) <= bytes, label + " content-length");
  assert(response.body, label + " empty body");
  const hash = createHash("sha256");
  let received = 0;
  for await (const chunk of response.body) {
    received += chunk.byteLength;
    assert(received <= bytes, label + " oversized response");
    hash.update(chunk);
  }
  assert(received === bytes && hash.digest("hex") === check.sha256, label + " byte count or SHA-256 mismatch");
}
