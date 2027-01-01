import assert from "node:assert/strict";
import {fork} from "node:child_process";
import {mkdtemp, rm} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {buildFormulaAudioEntries} from "./sync-formula-audio-assets.mjs";

async function runFormulaFixture(t, mode) {
  const root = await mkdtemp(path.join(os.tmpdir(), "helpmath-other-audio-"));
  t.after(() => rm(root, {recursive: true, force: true}));
  const child = fork(new URL("./fixtures/audio-materializer-interruption.mjs", import.meta.url),
    [JSON.stringify({root, family: "formula", mode})], {execArgv: ["--experimental-test-module-mocks"], stdio: ["ignore", "ignore", "pipe", "ipc"]});
  let row, stderr = "";
  child.on("message", value => {row = value;});
  child.stderr.on("data", value => {stderr += value;});
  const code = await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (value, signal) => signal ? reject(new Error(signal)) : resolve(value));
  });
  assert.equal(code, 0, stderr);
  assert.ok(row, stderr);
  return row;
}
for (const mode of ["audio", "manifest"]) {
  test(`formula ${mode} interrupted replacement preserves prior bytes and recovers`, async t => {
    const row = await runFormulaFixture(t, mode);
    assert.equal(row.error?.code, "EIO");
    assert.deepEqual(row.actualSourceHashes, row.sourceHashes);
    assert.equal(mode === "audio" ? row.afterAudio : row.afterManifest, mode === "audio" ? row.priorAudio : row.priorManifest);
    assert.equal(row.recoveryError, undefined, JSON.stringify(row));
    for (const [relative, binding] of Object.entries(row.expected)) {
      assert.equal(row.outputs[relative].sha256, binding.sha256);
      assert.equal(row.outputs[relative].mode, binding.mode);
    }
  });
}
test("formula regeneration preserves supported audio/manifest aliases and private permissions", async t => {
  const row = await runFormulaFixture(t, "normal-alias");
  assert.equal(row.error, undefined);
  assert.equal(row.recoveryError, undefined, JSON.stringify(row));
  assert.deepEqual(row.actualSourceHashes, row.sourceHashes);
  assert.equal(row.audioAlias, true);
  assert.equal(row.manifestAlias, true);
  assert.equal(row.manifestMode, 0o600);
  for (const [relative, binding] of Object.entries(row.expected)) {
    assert.equal(row.outputs[relative].sha256, binding.sha256);
    assert.equal(row.outputs[relative].mode, binding.mode);
    assert.equal(row.outputs[relative].nlink, 1);
  }
});

function association(language, hash) {
  return {
    sourceFile: `source/${language}.mp3`,
    observedSha256: hash,
    hashMatchesCatalog: true,
    associationStatus: "exact-basename-association",
    languageAssessment: {language},
    probe: {durationMs: language === "en" ? 1000 : 2000},
    startFrame: null,
    startFrameAuthority: "Verified legacy host script selects and starts this external track from language/user state; it is not a child root-timeline cue.",
    startSemantics: "host-user-activated",
  };
}

test("buildFormulaAudioEntries preserves exact bilingual host-triggered evidence", () => {
  const pilot = {animationId: "formula-sample", assetName: "sample"};
  const entries = buildFormulaAudioEntries(pilot, {
    animationId: "formula-sample",
    externalAudio: {exactAssociations: [association("en", "a".repeat(64)), association("es", "b".repeat(64))]},
  });
  assert.deepEqual(entries.map(({language, activation, publicUrl, durationMs}) => ({language, activation, publicUrl, durationMs})), [
    {language: "en", activation: "user", publicUrl: "/flash-assets/audio/formulas/sample/en.mp3", durationMs: 1000},
    {language: "es", activation: "user", publicUrl: "/flash-assets/audio/formulas/sample/es.mp3", durationMs: 2000},
  ]);
});

test("buildFormulaAudioEntries rejects guessed or timeline-triggered associations", () => {
  const pilot = {animationId: "formula-sample", assetName: "sample"};
  const english = association("en", "a".repeat(64));
  english.startFrame = 1;
  assert.throws(() => buildFormulaAudioEntries(pilot, {
    animationId: "formula-sample",
    externalAudio: {exactAssociations: [english, association("es", "b".repeat(64))]},
  }), /does not prove user-triggered/);
});

test("buildFormulaAudioEntries rejects missing or incorrect structured host activation semantics", () => {
  const pilot = {animationId: "formula-sample", assetName: "sample"};
  for (const startSemantics of [undefined, "interaction-state", "timeline-frame"]) {
    const english = association("en", "a".repeat(64));
    if (startSemantics === undefined) delete english.startSemantics;
    else english.startSemantics = startSemantics;
    assert.throws(() => buildFormulaAudioEntries(pilot, {
      animationId: "formula-sample",
      externalAudio: {exactAssociations: [english, association("es", "b".repeat(64))]},
    }), /does not prove user-triggered/);
  }
});
