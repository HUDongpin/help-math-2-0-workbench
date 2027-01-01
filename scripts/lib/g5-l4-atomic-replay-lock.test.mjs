import assert from "node:assert/strict";
import {execFile as execFileCallback} from "node:child_process";
import {chmod, lstat, mkdtemp, readFile, realpath, rm, mkdir} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {promisify} from "node:util";
import {createAtomicReplayLock, snapshotReplayRootIdentity} from "./g5-l4-atomic-replay-lock.mjs";

const execFile = promisify(execFileCallback);
const nativeOptions = {skip: process.platform !== "darwin"};
const lockLeaf = `${"a".repeat(64)}.lock.json`;

async function withReplayRoot(run) {
  const parent = await realpath(await mkdtemp(path.join(os.tmpdir(), "helpmath-replay-regression-")));
  const replayRoot = path.join(parent, "replay");
  await mkdir(replayRoot, {mode: 0o700});
  try {
    await run(replayRoot);
  } finally {
    await rm(parent, {recursive: true, force: true});
  }
}

test("native replay publication preserves large receipt bytes, identity and mode", nativeOptions, async () => {
  await withReplayRoot(async (replayRoot) => {
    const expectedRootIdentity = await snapshotReplayRootIdentity(replayRoot);
    const bytes = Buffer.alloc(1024 * 1024, 0x61);
    const receipt = await createAtomicReplayLock({replayRoot, lockLeaf, bytes, expectedRootIdentity});
    const info = await lstat(path.join(replayRoot, lockLeaf), {bigint: true});
    assert.deepEqual(await readFile(path.join(replayRoot, lockLeaf)), bytes);
    assert.deepEqual(receipt.rootIdentity, expectedRootIdentity);
    assert.deepEqual(receipt.lockIdentity, {device: info.dev.toString(), inode: info.ino.toString()});
    assert.equal(receipt.bytes, bytes.length);
    assert.equal(info.mode & 0o777n, 0o400n);
    assert.equal(info.nlink, 1n);
  });
});

test("duplicate native replay with pending pipe bytes rejects EEXIST without crashing the caller", nativeOptions, async () => {
  await withReplayRoot(async (replayRoot) => {
    const expectedRootIdentity = await snapshotReplayRootIdentity(replayRoot);
    const originalBytes = Buffer.from("existing immutable replay receipt");
    await createAtomicReplayLock({replayRoot, lockLeaf, bytes: originalBytes, expectedRootIdentity});
    const originalInfo = await lstat(path.join(replayRoot, lockLeaf), {bigint: true});
    const moduleUrl = new URL("./g5-l4-atomic-replay-lock.mjs", import.meta.url).href;
    const script = `
      import assert from "node:assert/strict";
      import {createAtomicReplayLock, snapshotReplayRootIdentity} from ${JSON.stringify(moduleUrl)};
      const replayRoot = process.argv[1];
      await assert.rejects(createAtomicReplayLock({
        replayRoot, lockLeaf: ${JSON.stringify(lockLeaf)},
        bytes: Buffer.alloc(1024 * 1024, 0x62),
        expectedRootIdentity: await snapshotReplayRootIdentity(replayRoot),
      }), {code: "EEXIST"});
      console.log("handled EEXIST");
    `;
    const result = await execFile(process.execPath, ["--input-type=module", "-e", script, replayRoot], {
      timeout: 45_000, encoding: "utf8",
    });
    assert.equal(result.stdout.trim(), "handled EEXIST");
    assert.equal(result.stderr, "");
    assert.deepEqual(await readFile(path.join(replayRoot, lockLeaf)), originalBytes);
    const finalInfo = await lstat(path.join(replayRoot, lockLeaf), {bigint: true});
    assert.equal(finalInfo.ino, originalInfo.ino);
    assert.equal(finalInfo.mode & 0o777n, 0o400n);
  });
});

test("native replay root replacement with pending pipe bytes rejects without publication or caller crash", nativeOptions, async () => {
  await withReplayRoot(async (replayRoot) => {
    const moduleUrl = new URL("./g5-l4-atomic-replay-lock.mjs", import.meta.url).href;
    const script = `
      import assert from "node:assert/strict";
      import {mkdir, readdir, rename} from "node:fs/promises";
      import {createAtomicReplayLock, snapshotReplayRootIdentity} from ${JSON.stringify(moduleUrl)};
      const replayRoot = process.argv[1];
      await assert.rejects(createAtomicReplayLock({
        replayRoot, lockLeaf: ${JSON.stringify(lockLeaf)},
        bytes: Buffer.alloc(1024 * 1024, 0x63),
        expectedRootIdentity: await snapshotReplayRootIdentity(replayRoot),
        beforeCommitHook: async () => {
          await rename(replayRoot, replayRoot + "-original");
          await mkdir(replayRoot, {mode: 0o700});
        },
      }), {code: "EREPLAYROOT"});
      assert.deepEqual(await readdir(replayRoot), []);
      assert.deepEqual(await readdir(replayRoot + "-original"), []);
      console.log("handled EREPLAYROOT");
    `;
    const result = await execFile(process.execPath, ["--input-type=module", "-e", script, replayRoot], {
      timeout: 45_000, encoding: "utf8",
    });
    assert.equal(result.stdout.trim(), "handled EREPLAYROOT");
    assert.equal(result.stderr, "");
  });
});

test("competing large replay receipts have one exclusive winner and one handled rejection", nativeOptions, async () => {
  await withReplayRoot(async (replayRoot) => {
    const expectedRootIdentity = await snapshotReplayRootIdentity(replayRoot);
    const payloads = [Buffer.alloc(1024 * 1024, 0x64), Buffer.alloc(1024 * 1024, 0x65)];
    const outcomes = await Promise.allSettled(payloads.map((bytes) => createAtomicReplayLock({
      replayRoot, lockLeaf, bytes, expectedRootIdentity,
    })));
    const winners = outcomes.flatMap((result, index) => result.status === "fulfilled" ? [index] : []);
    assert.equal(winners.length, 1);
    const rejection = outcomes.find((result) => result.status === "rejected");
    assert.equal(rejection.reason.code, "EEXIST");
    assert.deepEqual(await readFile(path.join(replayRoot, lockLeaf)), payloads[winners[0]]);
    assert.deepEqual(await snapshotReplayRootIdentity(replayRoot), expectedRootIdentity);
  });
});

test("replay input and preflight identity negatives retain existing guards", async () => {
  await withReplayRoot(async (replayRoot) => {
    const expectedRootIdentity = await snapshotReplayRootIdentity(replayRoot);
    const valid = {replayRoot, lockLeaf, bytes: Buffer.from("receipt"), expectedRootIdentity};
    await assert.rejects(createAtomicReplayLock({...valid, bytes: Buffer.alloc(0)}), /non-empty Buffer/u);
    await assert.rejects(createAtomicReplayLock({...valid, bytes: "receipt"}), /non-empty Buffer/u);
    await assert.rejects(createAtomicReplayLock({...valid, lockLeaf: `../${lockLeaf}`}), /leaf is invalid/u);
    await assert.rejects(createAtomicReplayLock({...valid, expectedRootIdentity: {...expectedRootIdentity, inode: "0"}}), /root changed/u);
    await chmod(replayRoot, 0o755);
    await assert.rejects(createAtomicReplayLock(valid), /0700 directory/u);
  });
});
