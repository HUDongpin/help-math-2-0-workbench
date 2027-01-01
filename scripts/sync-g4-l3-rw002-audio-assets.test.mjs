import assert from "node:assert/strict";
import {fork} from "node:child_process";
import {createHash} from "node:crypto";
import {chmod, lstat, mkdir, mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {syncRw002AudioAssets} from "./sync-g4-l3-rw002-audio-assets.mjs";

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

function fixtureEntry({
  id,
  role,
  source,
  output,
  publicUrl,
  bytes,
  languageCandidate,
  activation,
}) {
  return {
    id,
    role,
    source,
    output,
    publicUrl,
    bytes: bytes.length,
    sha256: sha256(bytes),
    codec: "mp3",
    sampleRateHz: role === "source-timeline-stream" ? 22_050 : 48_000,
    channels: 1,
    durationMs: role === "source-timeline-stream" ? 1_000 : 500,
    languageCandidate,
    languageEstablished: false,
    frameMapping: {
      frameDomain: "sprite-421",
      headFrame: role === "source-timeline-stream" ? 1 : null,
      firstBlockFrame: role === "source-timeline-stream" ? 1 : null,
      lastBlockFrame: role === "source-timeline-stream" ? 10 : null,
      sourceBlockCount: role === "source-timeline-stream" ? 10 : null,
      activation,
    },
  };
}

test("RW002 audio staging copies exact bytes once and verifies immutable outputs", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "rw002-audio-assets-"));
  try {
    const generatorRelative = "scripts/generator.mjs";
    await mkdir(path.join(root, "scripts"), {recursive: true});
    await writeFile(path.join(root, generatorRelative), "fixture generator\n");
    const embedded = Buffer.from("embedded-mp3-fixture");
    const spanish = Buffer.from("spanish-mp3-fixture");
    const entries = [
      fixtureEntry({
        id: "embedded-stream-0001",
        role: "source-timeline-stream",
        source: "artifacts/g4-l3-embedded-audio/fixture.mp3",
        output:
          "public/flash-assets/courses/course-g04-l03-rw-002/audio/embedded-stream-0001.mp3",
        publicUrl:
          "/flash-assets/courses/course-g04-l03-rw-002/audio/embedded-stream-0001.mp3",
        bytes: embedded,
        languageCandidate: "en",
        activation: "source-timeline",
      }),
      fixtureEntry({
        id: "spanish-host-narration",
        role: "catalog-associated-host-audio",
        source:
          "source-assets/flash/HELP MATH_ORIGINAL FILES/HELP_COURSES/ELMGR4/L3/SA/L3RW02.mp3",
        output:
          "public/flash-assets/courses/course-g04-l03-rw-002/audio/spanish-host-narration.mp3",
        publicUrl:
          "/flash-assets/courses/course-g04-l03-rw-002/audio/spanish-host-narration.mp3",
        bytes: spanish,
        languageCandidate: "es",
        activation: "host-user-activated-candidate",
      }),
    ];
    for (const entry of entries) {
      await mkdir(path.dirname(path.join(root, entry.source)), {recursive: true});
    }
    await writeFile(path.join(root, entries[0].source), embedded);
    await writeFile(path.join(root, entries[1].source), spanish);
    const apply = await syncRw002AudioAssets({
      root,
      entries,
      generatorRelative,
    });
    assert.equal(apply.entries, 2);
    assert.deepEqual(
      apply.results.map(({result}) => result),
      ["published-no-replace", "published-no-replace"],
    );
    assert.equal((await lstat(path.join(root, entries[0].output))).mode & 0o777, 0o444);
    assert.deepEqual(await readFile(path.join(root, entries[0].output)), embedded);
    assert.deepEqual(await readFile(path.join(root, entries[1].output)), spanish);
    const check = await syncRw002AudioAssets({
      root,
      check: true,
      entries,
      generatorRelative,
    });
    assert.equal(check.check, true);
    assert.match(check.manifestSha256, /^[a-f0-9]{64}$/);
  } finally {
    await chmod(root, 0o700).catch(() => undefined);
    await rm(root, {recursive: true, force: true});
  }
});

test("RW002 audio staging rejects a changed source or existing output", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "rw002-audio-tamper-"));
  try {
    await mkdir(path.join(root, "scripts"), {recursive: true});
    await writeFile(path.join(root, "scripts/generator.mjs"), "fixture generator\n");
    const embedded = Buffer.from("embedded");
    const spanish = Buffer.from("spanish");
    const entries = [
      fixtureEntry({
        id: "embedded-stream-0001",
        role: "source-timeline-stream",
        source: "artifacts/g4-l3-embedded-audio/fixture.mp3",
        output:
          "public/flash-assets/courses/course-g04-l03-rw-002/audio/embedded-stream-0001.mp3",
        publicUrl:
          "/flash-assets/courses/course-g04-l03-rw-002/audio/embedded-stream-0001.mp3",
        bytes: embedded,
        languageCandidate: "en",
        activation: "source-timeline",
      }),
      fixtureEntry({
        id: "spanish-host-narration",
        role: "catalog-associated-host-audio",
        source:
          "source-assets/flash/HELP MATH_ORIGINAL FILES/HELP_COURSES/ELMGR4/L3/SA/L3RW02.mp3",
        output:
          "public/flash-assets/courses/course-g04-l03-rw-002/audio/spanish-host-narration.mp3",
        publicUrl:
          "/flash-assets/courses/course-g04-l03-rw-002/audio/spanish-host-narration.mp3",
        bytes: spanish,
        languageCandidate: "es",
        activation: "host-user-activated-candidate",
      }),
    ];
    for (const entry of entries) {
      await mkdir(path.dirname(path.join(root, entry.source)), {recursive: true});
    }
    await writeFile(path.join(root, entries[0].source), Buffer.from("tampered"));
    await writeFile(path.join(root, entries[1].source), spanish);
    await assert.rejects(
      syncRw002AudioAssets({
        root,
        entries,
        generatorRelative: "scripts/generator.mjs",
      }),
      /source byte\/hash binding changed/,
    );
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

for (const mode of ['audio-mode', 'manifest-mode', 'audio-write', 'manifest-write', 'stage-replacement', 'existing-audio-mode', 'existing-manifest-mode', 'final-collision', 'generator-drift']) {
  test(`RW002 ${mode} enforces immutable publication and stage ownership`, async t => {
    const root = await mkdtemp(path.join(os.tmpdir(), 'helpmath-rw002-audio-'));
    t.after(() => rm(root, {recursive:true, force:true}));
    const child = fork(new URL("./fixtures/rw002-audio-interruption.mjs", import.meta.url), [JSON.stringify({root, mode})],
      {execArgv:['--experimental-test-module-mocks'], stdio:['ignore', 'ignore', 'pipe', 'ipc']});
    let row, stderr = '';
    child.on('message', value => {row = value;}); child.stderr.on('data', value => {stderr += value;});
    const code = await new Promise((resolve, reject) => {child.once('error', reject); child.once('exit', (value, signal) => signal ? reject(new Error(signal)) : resolve(value));});
    assert.equal(code, 0, stderr); assert.ok(row, stderr);
    assert.deepEqual(row.actualSources, row.sources);
    if (mode === 'final-collision') {
      assert.equal(row.error?.code, 'EEXIST');
      assert.equal(row.afterTarget.bytes, 'foreign concurrent output\n');
      assert.equal(row.afterTarget.nlink, 1);
      assert.match(row.recoveryError.message, /differs from its source bytes/u);
      return;
    }
    if (mode === 'generator-drift') {
      assert.match(row.error.message, /different immutable bytes/u);
      assert.match(row.checkError.message, /manifest is stale/u);
      assert.equal(row.manifest.sha256, row.priorManifest.sha256);
      assert.equal(row.manifest.mode, 0o444);
      return;
    }
    if (mode.startsWith('existing-')) {
      assert.match(row.error?.message ?? '', /mode/u);
      assert.match(row.checkError?.message ?? '', /mode/u);
      assert.equal(row.afterTarget.mode, 0o600); return;
    }
    assert.equal(row.afterTarget, null, 'Failed publication must leave no canonical file');
    if (mode === 'stage-replacement') {
      assert.equal(row.error?.code, 'ATOMIC_STAGE_CHANGED');
      assert.notEqual(row.foreignStage.ownedIno, row.foreignStage.foreignIno);
      assert.equal(row.foreignStageAfter?.ino, row.foreignStage.foreignIno);
      assert.equal(row.foreignStageAfter?.sha256, row.foreignStage.sha256);
    } else {
      assert.equal(row.error?.code, 'EIO'); assert.deepEqual(row.afterStages, []);
    }
    assert.equal(row.recoveryError, undefined); assert.equal(row.checkError, undefined);
    for (const entry of row.entries) {
      assert.equal(row.outputs[entry.output].sha256, entry.sha256);
      assert.equal(row.outputs[entry.output].mode, 0o444); assert.equal(row.outputs[entry.output].nlink, 1);
    }
    assert.equal(row.manifest.mode, 0o444);
  });
}
