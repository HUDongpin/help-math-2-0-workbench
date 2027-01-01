import assert from "node:assert/strict";
import {fork} from "node:child_process";
import { createHash } from "node:crypto";
import { chmod, link, mkdir, mkdtemp, readFile, realpath, rm, stat, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { generateLegacyManifest } from "./generate-legacy-manifest.mjs";

test("writes deterministic CSV, JSON, and SHA256 inventories without changing source files", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "helpmath-legacy-manifest-"));
  const source = path.join(temporaryRoot, "HELP MATH_ORIGINAL FILES");
  const output = path.join(temporaryRoot, "manifest");

  try {
    await mkdir(path.join(source, "nested"), { recursive: true });
    const firstPath = path.join(source, "alpha,one.fla");
    const secondPath = path.join(source, "nested", 'beta"two.swf');
    await writeFile(firstPath, "original FLA bytes");
    await writeFile(secondPath, "original SWF bytes");
    const sourceBefore = {
      first: await readFile(firstPath),
      second: await readFile(secondPath),
      firstMtime: (await stat(firstPath)).mtimeMs,
      secondMtime: (await stat(secondPath)).mtimeMs,
    };

    const result = await generateLegacyManifest({
      source,
      csv: `${output}.csv`,
      json: `${output}.json`,
      sha256: `${output}.sha256`,
      concurrency: 2,
      generatedAt: "2026-07-21T00:00:00.000Z",
    });

    assert.equal(result.fileCount, 2);
    assert.equal(result.totalBytes, sourceBefore.first.length + sourceBefore.second.length);
    assert.deepEqual(result.files.map((file) => file.path), ["alpha,one.fla", 'nested/beta"two.swf']);

    const firstHash = createHash("sha256").update(sourceBefore.first).digest("hex");
    const secondHash = createHash("sha256").update(sourceBefore.second).digest("hex");
    assert.equal(
      await readFile(`${output}.sha256`, "utf8"),
      `${firstHash}  alpha,one.fla\n${secondHash}  nested/beta"two.swf\n`,
    );

    const json = JSON.parse(await readFile(`${output}.json`, "utf8"));
    assert.equal(json.schemaVersion, 1);
    assert.equal(json.generatedAt, "2026-07-21T00:00:00.000Z");
    assert.equal(json.sourceDirectory, "HELP MATH_ORIGINAL FILES");
    assert.equal(json.fileCount, 2);
    assert.match(json.checksumSetSha256, /^[a-f0-9]{64}$/);
    assert.equal(json.files[0].sha256, firstHash);

    const csv = await readFile(`${output}.csv`, "utf8");
    assert.match(csv, /^path,bytes,sha256\n/);
    assert.match(csv, /"alpha,one\.fla",18,/);
    assert.match(csv, /"nested\/beta""two\.swf",18,/);

    assert.deepEqual(await readFile(firstPath), sourceBefore.first);
    assert.deepEqual(await readFile(secondPath), sourceBefore.second);
    assert.equal((await stat(firstPath)).mtimeMs, sourceBefore.firstMtime);
    assert.equal((await stat(secondPath)).mtimeMs, sourceBefore.secondMtime);
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("refuses to write generated files inside the legacy source directory", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "helpmath-legacy-boundary-"));
  const source = path.join(temporaryRoot, "HELP MATH_ORIGINAL FILES");

  try {
    await mkdir(source, { recursive: true });
    await writeFile(path.join(source, "evidence.fla"), "untouched");

    await assert.rejects(
      generateLegacyManifest({ source, json: path.join(source, "manifest.json") }),
      /Refusing to write a manifest inside the legacy source directory/,
    );
    await assert.rejects(
      generateLegacyManifest({ source, csv: "same", json: "same" }),
      /must use different paths/,
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

test("safely follows a top-level source alias but rejects output through that alias", async () => {
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "helpmath-legacy-alias-"));
  const actualSource = path.join(temporaryRoot, "source-assets", "flash", "HELP MATH_ORIGINAL FILES");
  const sourceAlias = path.join(temporaryRoot, "HELP MATH_ORIGINAL FILES");

  try {
    await mkdir(actualSource, { recursive: true });
    await writeFile(path.join(actualSource, "evidence.swf"), "FWS evidence");
    await symlink(actualSource, sourceAlias, "dir");

    const result = await generateLegacyManifest({
      source: sourceAlias,
      json: path.join(temporaryRoot, "manifest.json"),
    });
    assert.equal(result.fileCount, 1);
    assert.equal(result.sourceRoot, sourceAlias);
    assert.equal(result.resolvedSourceRoot, await realpath(actualSource));

    await assert.rejects(
      generateLegacyManifest({ source: sourceAlias, json: path.join(sourceAlias, "nested", "manifest.json") }),
      /Refusing to write a manifest inside the legacy source directory/,
    );
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true });
  }
});

// Synthetic evidence only: hard links and aliases must never turn an output
// write into source mutation or a collision between manifest formats.
test("refuses hard-linked outputs before changing source or other outputs", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "helpmath-manifest-hardlink-"));
  t.after(() => rm(root, {recursive: true, force: true}));
  const source = path.join(root, "source");
  await mkdir(source);
  const evidence = path.join(source, "fixture.swf");
  const original = "FWS synthetic original bytes\n";
  await writeFile(evidence, original);
  const linked = path.join(root, "linked.json");
  await link(evidence, linked);
  const csv = path.join(root, "previous.csv");
  await writeFile(csv, "preserved prior CSV\n");
  await assert.rejects(() => generateLegacyManifest({source, csv, json: linked}), /hard-linked/);
  assert.equal(await readFile(evidence, "utf8"), original);
  assert.equal(await readFile(linked, "utf8"), original);
  assert.equal(await readFile(csv, "utf8"), "preserved prior CSV\n");
});

test("rejects distinct output aliases resolving to the same destination", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "helpmath-manifest-alias-collision-"));
  t.after(() => rm(root, {recursive: true, force: true}));
  const source = path.join(root, "source");
  await mkdir(source);
  await writeFile(path.join(source, "fixture.swf"), "FWS synthetic source");
  const output = path.join(root, "output");
  await mkdir(output);
  const alias = path.join(root, "alias");
  await symlink(output, alias, "dir");
  const csv = path.join(output, "manifest");
  await writeFile(csv, "preserved prior output\n");
  await assert.rejects(() => generateLegacyManifest({source, csv, json: path.join(alias, "manifest")}), /different paths/);
  assert.equal(await readFile(csv, "utf8"), "preserved prior output\n");
});

test("regeneration preserves private output permissions and a supported external file alias", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "helpmath-manifest-permissions-"));
  t.after(() => rm(root, {recursive: true, force: true}));
  const source = path.join(root, "source");
  await mkdir(source);
  await writeFile(path.join(source, "fixture.swf"), "FWS synthetic source");
  const output = path.join(root, "private.json");
  await writeFile(output, "previous output");
  await chmod(output, 0o600);
  const alias = path.join(root, "output-alias.json");
  await symlink(output, alias);
  await generateLegacyManifest({source, json: alias});
  assert.equal((await stat(output)).mode & 0o777, 0o600);
  assert.equal(await realpath(alias), await realpath(output));
  assert.equal(JSON.parse(await readFile(output, "utf8")).fileCount, 1);
  assert.equal(await readFile(alias, "utf8"), await readFile(output, "utf8"));
});

async function manifestFaultFixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), "helpmath-manifest-races-"));
  t.after(() => rm(root, {recursive: true, force: true}));
  await mkdir(path.join(root, "source"));
  await writeFile(path.join(root, "source", "fixture.swf"), "FWS synthetic preserved bytes\n");
  for (const format of ["csv", "json", "sha256"]) {
    await writeFile(path.join(root, `output.${format}`), `prior-${format}\n`, {mode: 0o600});
  }
  return root;
}
async function runManifestFault(root, mode) {
  const child = fork(new URL("./fixtures/generate-legacy-manifest-faults.mjs", import.meta.url),
    [JSON.stringify({root, mode})], {execArgv: ["--experimental-test-module-mocks"], stdio: ["ignore", "ignore", "pipe", "ipc"]});
  let result, stderr = "";
  child.on("message", value => {result = value;});
  child.stderr.on("data", value => {stderr += value;});
  const code = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (value, signal) => signal ? reject(new Error(signal)) : resolve(value));
  });
  assert.equal(code, mode === "before-any" ? 86 : mode === "after-csv" ? 87 : 0, stderr);
  assert.ok(result, stderr);
  return result;
}
for (const mode of ["late-source", "late-collision"]) {
  test(`${mode} output binding changes are rejected without source mutation`, async t => {
    const root = await manifestFaultFixture(t);
    const result = await runManifestFault(root, mode);
    assert.equal(result.status, "rejected", JSON.stringify(result));
    assert.match(result.error.message, /destination changed/);
    assert.equal(result.sourceAfter, result.sourceBefore);
    assert.equal(result.retainedPriorJson, "prior-json\n");
  });
}
for (const mode of ["before-any", "after-csv"]) {
  test(`multi-output exit ${mode} preserves complete per-file outcomes and retained stages`, async t => {
    const root = await manifestFaultFixture(t);
    const result = await runManifestFault(root, mode);
    assert.equal(result.sourceAfter, result.sourceBefore);
    assert.equal(result.contents.json, "prior-json\n");
    assert.equal(result.contents.sha256, "prior-sha256\n");
    if (mode === "before-any") assert.equal(result.contents.csv, "prior-csv\n");
    else assert.match(result.contents.csv, /^path,bytes,sha256\n/);
    assert.ok(result.stages.length >= 1);
    // These files are independently atomic, not a three-format transaction.
    const recovered = await runManifestFault(root, "normal");
    assert.equal(recovered.status, "fulfilled");
    const inventory = JSON.parse(recovered.contents.json);
    assert.equal(inventory.fileCount, 1);
    assert.ok(recovered.contents.csv.includes(inventory.files[0].sha256));
    assert.ok(recovered.contents.sha256.includes(inventory.files[0].sha256));
    for (const stage of result.stages) assert.equal(await readFile(path.join(root, stage.name), "utf8"), stage.bytes);
    for (const format of ["csv", "json", "sha256"]) {
      assert.equal((await stat(path.join(root, `output.${format}`))).mode & 0o777, 0o600);
    }
  });
}
