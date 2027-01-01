import assert from "node:assert/strict";
import {fork} from "node:child_process";
import {createHash} from "node:crypto";
import {
  chmod,
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {syncRw003AudioAssets} from "./sync-g4-l3-rw003-audio-assets.mjs";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

for (const mode of ["audio", "manifest", "stage-replacement", "final-collision"]) {
  test(`RW003 ${mode} preserves canonical and foreign-file ownership`, async t => {
    const root = await mkdtemp(path.join(os.tmpdir(), "helpmath-other-audio-"));
    t.after(() => rm(root, {recursive: true, force: true}));
    const child = fork(new URL("./fixtures/audio-materializer-interruption.mjs", import.meta.url),
      [JSON.stringify({root, family: "rw003", mode})], {execArgv: ["--experimental-test-module-mocks"], stdio: ["ignore", "ignore", "pipe", "ipc"]});
    let row, stderr = "";
    child.on("message", value => {row = value;});
    child.stderr.on("data", value => {stderr += value;});
    const code = await new Promise((resolve, reject) => {
      child.once("error", reject);
      child.once("exit", (value, signal) => signal ? reject(new Error(signal)) : resolve(value));
    });
    assert.equal(code, 0, stderr);
    assert.ok(row, stderr);
    assert.deepEqual(row.actualSourceHashes, row.sourceHashes);
    if (mode === "final-collision") {
      assert.equal(row.error?.code, "EEXIST");
      assert.equal(row.afterAudio, "foreign concurrent output\n");
      assert.match(row.recoveryError.message, /differs from its exact-byte binding/);
      const first = row.outputs[Object.keys(row.expected)[0]];
      assert.equal(first.sha256, sha256(Buffer.from(row.afterAudio)));
      assert.equal(first.nlink, 1);
      return;
    }
    if (mode === "stage-replacement") {
      assert.match(row.error.message, /staging identity changed/);
      assert.equal(row.afterAudio, null);
      assert.notEqual(row.foreignStage.ownedIno, row.foreignStage.foreignIno);
      assert.equal(row.foreignStageAfter.ino, row.foreignStage.foreignIno);
      assert.equal(row.foreignStageAfter.sha256, row.foreignStage.sha256);
    } else assert.equal(row.error?.code, "EIO");
    assert.equal(mode === "audio" ? row.afterAudio : row.afterManifest, null);
    assert.equal(row.recoveryError, undefined, JSON.stringify(row));
    for (const [relative, binding] of Object.entries(row.expected)) {
      assert.equal(row.outputs[relative].sha256, binding.sha256);
      assert.equal(row.outputs[relative].mode, 0o444);
      assert.equal(row.outputs[relative].nlink, 1);
    }
    assert.equal(row.manifestMode, 0o444);
    assert.ok(row.syncCalls.length >= 9, "Retain successful file and directory sync operations");
  });
}

function fixtureEntry({
  id,
  role,
  source,
  output,
  publicUrl,
  contents,
  languageCandidate,
  activation,
}) {
  const embedded = role === "source-timeline-stream";
  return {
    id,
    role,
    source,
    output,
    publicUrl,
    bytes: contents.length,
    sha256: sha256(contents),
    codec: "mp3",
    sampleRateHz: embedded ? 22_050 : 48_000,
    channels: 1,
    durationMs: embedded ? 1_000 : 500,
    languageCandidate,
    languageEstablished: false,
    frameMapping: {
      frameDomain: "sprite-49",
      headFrame: embedded ? 1 : null,
      firstBlockFrame: embedded ? 8 : null,
      lastBlockFrame: embedded ? 20 : null,
      sourceBlockCount: embedded ? 13 : null,
      activation,
    },
  };
}

async function createFixture(prefix) {
  const root = await realpath(await mkdtemp(path.join(os.tmpdir(), prefix)));
  const generatorRelative = "scripts/generator.mjs";
  const outputPrefix =
    "public/flash-assets/courses/course-g04-l03-rw-003/audio/";
  await mkdir(path.join(root, "scripts"), {recursive: true});
  await writeFile(path.join(root, generatorRelative), "fixture generator\n");
  const embedded = Buffer.from("rw003-embedded-mp3-fixture");
  const spanish = Buffer.from("rw003-spanish-mp3-fixture");
  const entries = [
    fixtureEntry({
      id: "embedded-stream-0001",
      role: "source-timeline-stream",
      source: "artifacts/g4-l3-embedded-audio/fixture.mp3",
      output: `${outputPrefix}embedded-stream-0001.mp3`,
      publicUrl:
        "/flash-assets/courses/course-g04-l03-rw-003/audio/embedded-stream-0001.mp3",
      contents: embedded,
      languageCandidate: "en",
      activation: "source-timeline",
    }),
    fixtureEntry({
      id: "spanish-host-narration",
      role: "catalog-associated-host-audio",
      source:
        "source-assets/flash/HELP MATH_ORIGINAL FILES/HELP_COURSES/ELMGR4/L3/SA/L3RW03.mp3",
      output: `${outputPrefix}spanish-host-narration.mp3`,
      publicUrl:
        "/flash-assets/courses/course-g04-l03-rw-003/audio/spanish-host-narration.mp3",
      contents: spanish,
      languageCandidate: "es",
      activation: "host-user-activated-candidate",
    }),
  ];
  for (const entry of entries) {
    await mkdir(path.dirname(path.join(root, entry.source)), {recursive: true});
  }
  await writeFile(path.join(root, entries[0].source), embedded);
  await writeFile(path.join(root, entries[1].source), spanish);
  return {
    root,
    generatorRelative,
    outputPrefix,
    manifestRelative: `${outputPrefix}manifest.json`,
    entries,
    embedded,
    spanish,
  };
}

test("RW003 generator drift rejects recertification and preserves the old immutable manifest", async t => {
  const fixture = await createFixture("rw003-audio-generator-drift-");
  t.after(() => rm(fixture.root, {recursive: true, force: true}));
  await syncRw003AudioAssets(fixture);
  const manifest = path.join(fixture.root, fixture.manifestRelative);
  const before = await readFile(manifest);
  await writeFile(path.join(fixture.root, fixture.generatorRelative), "changed synthetic generator\n");
  await assert.rejects(syncRw003AudioAssets(fixture), /differs from its exact-byte binding/u);
  await assert.rejects(syncRw003AudioAssets({...fixture, check: true}), /differs from its exact-byte binding/u);
  assert.deepEqual(await readFile(manifest), before);
  assert.equal((await lstat(manifest)).mode & 0o777, 0o444);
  for (const entry of fixture.entries) assert.equal(sha256(await readFile(path.join(fixture.root, entry.source))), entry.sha256);
});

test("RW003 staging publishes exact immutable audio bytes and rechecks them", async () => {
  const fixture = await createFixture("rw003-audio-assets-");
  try {
    const apply = await syncRw003AudioAssets(fixture);
    assert.equal(apply.outputs.length, 2);
    assert.equal(apply.sourceBytesPreserved, true);
    assert.equal(apply.transcoded, false);
    assert.equal(apply.strictAcceptanceEffect, "none");
    assert.equal(
      (await lstat(path.join(fixture.root, fixture.entries[0].output))).mode &
        0o777,
      0o444,
    );
    assert.deepEqual(
      await readFile(path.join(fixture.root, fixture.entries[0].output)),
      fixture.embedded,
    );
    assert.deepEqual(
      await readFile(path.join(fixture.root, fixture.entries[1].output)),
      fixture.spanish,
    );
    const check = await syncRw003AudioAssets({...fixture, check: true});
    assert.equal(check.action, "verified");
    assert.match(check.manifest.sha256, /^[a-f0-9]{64}$/u);
  } finally {
    await chmod(fixture.root, 0o700).catch(() => undefined);
    await rm(fixture.root, {recursive: true, force: true});
  }
});

test("RW003 staging rejects changed source bytes and output collisions", async () => {
  const fixture = await createFixture("rw003-audio-tamper-");
  try {
    await writeFile(
      path.join(fixture.root, fixture.entries[0].source),
      Buffer.from("tampered"),
    );
    await assert.rejects(
      syncRw003AudioAssets(fixture),
      /differs from its exact-byte binding/u,
    );

    await writeFile(
      path.join(fixture.root, fixture.entries[0].source),
      fixture.embedded,
    );
    await mkdir(
      path.dirname(path.join(fixture.root, fixture.entries[0].output)),
      {recursive: true},
    );
    await writeFile(
      path.join(fixture.root, fixture.entries[0].output),
      Buffer.from("collision"),
    );
    await chmod(path.join(fixture.root, fixture.entries[0].output), 0o444);
    await assert.rejects(
      syncRw003AudioAssets(fixture),
      /differs from its exact-byte binding/u,
    );
  } finally {
    await rm(fixture.root, {recursive: true, force: true});
  }
});
