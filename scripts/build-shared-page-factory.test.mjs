import assert from "node:assert/strict";
import {access, mkdir, mkdtemp, readFile, rm, symlink, writeFile} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  ACCEPTANCE_EFFECTS_FALSE,
  PROJECT_ROOT,
  classifyLane,
  computeCacheKey,
  enumerateSource,
  ensureScaleOutAuthorization,
  loadProfile,
  parseLessonXml,
  runFactory,
} from "./build-shared-page-factory.mjs";

const WORK_ROOT = path.join(PROJECT_ROOT, "work");

for (const role of ["output", "cache"]) {
  test(`${role} symlink ancestors cannot route factory writes outside work`, async (t) => {
    const value = await fixture();
    const local = await mkdtemp(path.join(WORK_ROOT, "g678-factory-links-"));
    const external = await mkdtemp(path.join(os.tmpdir(), "g678-factory-outside-"));
    t.after(async () => {
      await cleanupFixture(value);
      await rm(local, {recursive: true, force: true});
      await rm(external, {recursive: true, force: true});
    });
    await symlink(external, path.join(local, "linked"), "dir");
    const output = path.relative(PROJECT_ROOT, path.join(local, role === "output" ? "linked/run" : "run"));
    const cache = path.relative(PROJECT_ROOT, path.join(local, role === "cache" ? "linked/cache" : "cache"));
    await assert.rejects(() => runFactory({mode: "calibrate", profile: value.profilePath, output, cache}),
      error => error.code === `${role.toUpperCase()}_PATH_SYMLINK`);
  });
}

test("check mode rejects a symlink output before reading its run manifest", async (t) => {
  const value = await fixture();
  const local = await mkdtemp(path.join(WORK_ROOT, "g678-factory-check-links-"));
  const external = await mkdtemp(path.join(os.tmpdir(), "g678-factory-check-outside-"));
  t.after(async () => {
    await cleanupFixture(value);
    await rm(local, {recursive: true, force: true});
    await rm(external, {recursive: true, force: true});
  });
  await writeFile(path.join(external, "run-manifest.json"), "not a fixture manifest");
  await symlink(external, path.join(local, "linked"), "dir");
  await assert.rejects(() => runFactory({mode: "check", profile: value.profilePath,
    output: path.relative(PROJECT_ROOT, path.join(local, "linked"))}),
    error => error.code === "OUTPUT_PATH_SYMLINK");
});

test("a linked content-addressed cache entry is rejected before reading its record", async (t) => {
  const value = await fixture();
  const local = await mkdtemp(path.join(WORK_ROOT, "g678-factory-cache-entry-"));
  const external = await mkdtemp(path.join(os.tmpdir(), "g678-factory-cache-outside-"));
  t.after(async () => {
    await cleanupFixture(value);
    await rm(local, {recursive: true, force: true});
    await rm(external, {recursive: true, force: true});
  });
  const options = {mode: "calibrate", profile: value.profilePath,
    output: path.relative(PROJECT_ROOT, path.join(local, "run")),
    cache: path.relative(PROJECT_ROOT, path.join(local, "cache"))};
  const dry = await runFactory({...options, dryRun: true});
  await mkdir(path.join(local, "cache"));
  await writeFile(path.join(external, "cache-record.json"), "{}");
  await symlink(external, path.join(local, "cache", dry.cacheKey), "dir");
  await assert.rejects(() => runFactory(options), error => error.code === "CACHE_PATH_SYMLINK");
});

test("check mode rejects a linked manifest inside an otherwise ordinary output directory", async (t) => {
  const value = await fixture();
  const local = await mkdtemp(path.join(WORK_ROOT, "g678-factory-manifest-link-"));
  const external = await mkdtemp(path.join(os.tmpdir(), "g678-factory-manifest-outside-"));
  t.after(async () => {
    await cleanupFixture(value);
    await rm(local, {recursive: true, force: true});
    await rm(external, {recursive: true, force: true});
  });
  await writeFile(path.join(external, "run-manifest.json"), "not a fixture manifest");
  await symlink(path.join(external, "run-manifest.json"), path.join(local, "run-manifest.json"));
  await assert.rejects(() => runFactory({mode: "check", profile: value.profilePath,
    output: path.relative(PROJECT_ROOT, local)}), error => error.code === "OUTPUT_PATH_SYMLINK");
});

async function fixture() {
  const root = await (async () => {
    const value = await import("node:fs/promises");
    return value.mkdtemp(path.join(os.tmpdir(), "help-g678-factory-source-"));
  })();
  const moduleRoot = path.join(root, "G6-G8-shared", "NMS002", "L1");
  await mkdir(path.join(moduleRoot, "IR"), {recursive: true});
  await mkdir(path.join(moduleRoot, "RW"), {recursive: true});
  const xml = `\uFEFF<Lesson>\n  <CourseName>Numbers &amp; Sense</CourseName>\n  <LessonName>Fixture & Numbers</LessonName>\n  <Section SName="IR" SNumber="1"><Title><English>Introduction</English><Spanish>Introducción</Spanish></Title>\n    <Page Title="Intro">IR/L1IR01.swf</Page>\n    <!-- <Page Title="inactive">IR/L1IR99.swf</Page> -->\n  </Section>\n  <Section SName="RW" SNumber="2"><Title><English>Real World</English><Spanish>Mundo</Spanish></Title>\n    <Page Title="Practice" RandomAudio="No">RW/L1RW01.swf</Page>\n    <SubPageTitle EngSubTitleName="Practice">RW/L1RW01.swf</SubPageTitle>\n  </Section>\n</Lesson>\n`;
  await writeFile(path.join(moduleRoot, "index.xml"), xml);
  // Valid SWF signatures are enough for the structural front end.  The bytes
  // are intentionally tiny; no FFDec extraction is invoked by this runner.
  await writeFile(path.join(moduleRoot, "IR", "L1IR01.swf"), Buffer.from("FWS\t\x08\x00\x00\x00fixture-ir"));
  await writeFile(path.join(moduleRoot, "RW", "L1RW01.swf"), Buffer.from("CWS\t\x08\x00\x00\x00fixture-rw"));
  const profilePath = path.join(root, "profile.json");
  const profile = {
    schemaVersion: 1,
    profileId: "fixture-g678-shared",
    version: "v1",
    sourceViewPath: root,
    canonicalRootRule: {relativePath: "G6-G8-shared"},
    requireReadOnlySource: false,
    modules: [{
      moduleCode: "NMS002",
      moduleTitle: "Numbers Make Sense",
      sourceRoot: "NMS002",
      lessonNumbers: [1],
      expectedActivePagesByLesson: {"1": 2},
    }],
    activePageCounts: {NMS002: {"1": 2}},
    calibrationSet: [
      {moduleCode: "NMS002", lessonNumber: 1, ordinal: 1, lane: "low", selectionReason: "fixture low"},
      {moduleCode: "NMS002", lessonNumber: 1, ordinal: 2, lane: "interactive-understood", selectionReason: "fixture interaction"},
    ],
    toolchain: {
      ffdec: {version: "fixture", status: "not-invoked"},
      swfmill: {version: "fixture", status: "not-invoked"},
    },
    licenseManifest: {status: "unresolved", entries: []},
  };
  await writeFile(profilePath, `${JSON.stringify(profile, null, 2)}\n`);
  return {root, profilePath, profile};
}

async function cleanupFixture(value) {
  await rm(value.root, {recursive: true, force: true});
}

test("parseLessonXml excludes comments and SubPageTitle while preserving source order", () => {
  const result = parseLessonXml(Buffer.from(`<Lesson><LessonName>A & B</LessonName><Section SName="IR"><Page>IR/a.swf</Page><!--<Page>IR/b.swf</Page>--></Section><Section SName="RW"><Page Title="Practice">RW/c.swf</Page><SubPageTitle>RW/c.swf</SubPageTitle></Section></Lesson>`), {
    xmlPath: "fixture/index.xml",
    moduleCode: "NMS002",
    lessonNumber: 1,
  });
  assert.equal(result.pages.length, 2);
  assert.deepEqual(result.pages.map((page) => [page.ordinal, page.sectionCode, page.reference]), [[1, "IR", "IR/a.swf"], [2, "RW", "RW/c.swf"]]);
  assert.ok(result.warnings.some((warning) => warning.code === "XML_BARE_AMPERSAND"));
});

test("lane classification is conservative and fail-closed", () => {
  const unknown = classifyLane({swfSignature: "FWS", hint: null, sourceOnly: true});
  assert.equal(unknown.lane, "unknown");
  assert.equal(unknown.laneDisposition, "hold-needs-source-audit");
  assert.equal(unknown.generationEligible, false);
  const unsupported = classifyLane({swfSignature: "CWS", hint: {lane: "low", unsupportedFeatures: ["random"]}, sourceOnly: true});
  assert.equal(unsupported.laneDisposition, "hold-unsupported");
  assert.equal(unsupported.generationEligible, false);
  const badMagic = classifyLane({swfSignature: "???", hint: {lane: "low"}, sourceOnly: true});
  assert.equal(badMagic.unsupportedReasons.includes("invalid-or-unknown-swf-signature"), true);
});

test("profile supports sourceViewPath/modules and enumerates fixture pages", async (t) => {
  const value = await fixture();
  t.after(() => cleanupFixture(value));
  const profile = await loadProfile(value.profilePath);
  const source = await enumerateSource(profile, [
    {moduleCode: "NMS002", lessonNumber: 1, ordinal: null, placementId: null, lane: "low"},
  ]);
  assert.equal(source.lessons.length, 1);
  assert.equal(source.lessons[0].activePageCount, 2);
  assert.equal(source.placements.length, 2);
  assert.equal(source.placements[0].assetId.startsWith("swf-"), true);
  assert.equal(source.placements.every((entry) => entry.swfOnly), true);
  assert.equal(source.placements.every((entry) => entry.acceptanceEffects.currentJavaScriptRegistered === false), true);
});

test("explicit moduleDefinitions cannot erase legacy per-lesson page counts", async (t) => {
  const value = await fixture();
  t.after(() => cleanupFixture(value));
  const profile = {
    ...value.profile,
    moduleDefinitions: [{
      moduleCode: "NMS002",
      moduleTitle: "Numbers Make Sense",
      lessonNumbers: [1],
      sourceRoot: "NMS002",
      xmlPathPattern: "NMS002/L{lesson}/index.xml",
      gradeScope: "G6-G8-shared",
    }],
  };
  await writeFile(value.profilePath, `${JSON.stringify(profile)}\n`);
  const loaded = await loadProfile(value.profilePath);
  assert.equal(loaded.modules[0].expectedActivePageCount, 2);
  assert.deepEqual(loaded.modules[0].expectedActivePagesByLesson, {"1": 2});
  const source = await enumerateSource(loaded, [{moduleCode: "NMS002", lessonNumber: 1, ordinal: null, placementId: null, lane: "low"}]);
  assert.equal(source.lessons[0].activePageCount, 2);
});

test("archive receipt declarations stay unverified by default and support bounded opt-in hashing", async (t) => {
  const value = await fixture();
  t.after(() => cleanupFixture(value));
  const receipt = Buffer.from("small archive receipt\n");
  const receiptPath = path.join(value.root, "receipt.lock");
  await writeFile(receiptPath, receipt);
  const profile = {
    ...value.profile,
    archiveReceipts: [{
      id: "fixture-receipt",
      tokenPath: "receipt.lock",
      sha256: (await import("node:crypto")).createHash("sha256").update(receipt).digest("hex"),
    }],
  };
  await writeFile(value.profilePath, `${JSON.stringify(profile)}\n`);
  const declared = await loadProfile(value.profilePath);
  assert.equal(declared.archiveReceipts[0].status, "declared-unverified");
  assert.equal(declared.archiveReceipts[0].verification, "not-requested");
  const verified = await loadProfile(value.profilePath, {
    verifyArchiveReceipts: true,
    maxArchiveReceiptBytes: 1024,
  });
  assert.equal(verified.archiveReceipts[0].status, "verified");
  assert.equal(verified.archiveReceipts[0].verification, "explicit-bounded-hash");
  await assert.rejects(
    () => loadProfile(value.profilePath, {verifyArchiveReceipts: true, maxArchiveReceiptBytes: 4}),
    (error) => error.code === "ARCHIVE_RECEIPT_TOO_LARGE",
  );
});

test("calibrate build writes FactoryRunManifestV2 atomically and check is read-only", async (t) => {
  const value = await fixture();
  const output = await import("node:fs/promises").then(({mkdtemp}) => mkdtemp(path.join(WORK_ROOT, "g678-factory-test-")));
  const runOutput = path.join(output, "calibration-v1");
  const cache = path.join(output, "cache");
  const runOutputRelative = path.relative(PROJECT_ROOT, runOutput);
  const cacheRelative = path.relative(PROJECT_ROOT, cache);
  t.after(async () => {
    await cleanupFixture(value);
    await rm(output, {recursive: true, force: true});
  });
  const built = await runFactory({
    mode: "calibrate",
    profile: value.profilePath,
    output: runOutputRelative,
    cache: cacheRelative,
    runId: "fixture-run-001",
  });
  assert.equal(built.status, "structural-audit-only");
  assert.equal(built.lessonCount, 1);
  assert.equal(built.placementCount, 2);
  assert.equal(built.cacheHit, false);
  assert.deepEqual(built.acceptanceEffects, ACCEPTANCE_EFFECTS_FALSE);
  const manifest = JSON.parse(await readFile(path.join(runOutput, "run-manifest.json"), "utf8"));
  assert.equal(manifest.manifestKind, "FactoryRunManifestV2");
  assert.equal(manifest.generator.runtimeInvoked, false);
  assert.equal(manifest.generator.extractionInvoked, false);
  assert.equal(manifest.placementIds.length, 2);
  assert.equal(manifest.acceptanceEffects.currentJavaScriptRegistered, false);
  assert.match(manifest.inputManifestSha256, /^[a-f0-9]{64}$/u);
  assert.match(manifest.parserSha256, /^[a-f0-9]{64}$/u);
  assert.equal(manifest.profile.parserSha256, manifest.parserSha256);
  assert.deepEqual(manifest.assetSha256, manifest.sourceAssetSha256);
  assert.match(manifest.outputManifestSha256, /^[a-f0-9]{64}$/u);
  assert.equal(manifest.irSchemaVersion, 1);
  assert.equal(manifest.generatorSha256, manifest.generator.sha256);
  assert.equal(manifest.failureCode, null);
  assert.equal(manifest.reworkOfRunId, null);
  const checked = await runFactory({mode: "check", profile: value.profilePath, output: runOutputRelative, cache: cacheRelative});
  assert.equal(checked.status, "PASS");
  assert.equal(checked.runId, "fixture-run-001");
});

test("dry-run does not create an output and computes a content-addressed key", async (t) => {
  const value = await fixture();
  const output = await import("node:fs/promises").then(({mkdtemp}) => mkdtemp(path.join(WORK_ROOT, "g678-factory-dry-run-")));
  t.after(async () => {
    await cleanupFixture(value);
    await rm(output, {recursive: true, force: true});
  });
  const result = await runFactory({mode: "calibrate", profile: value.profilePath, output: path.join(output, "would-not-write"), dryRun: true});
  assert.equal(result.status, "dry-run-structural-only");
  assert.match(result.cacheKey, /^[a-f0-9]{64}$/);
  assert.equal(result.acceptanceEffects.currentJavaScriptRegistered, false);
  await assert.rejects(() => access(path.join(output, "would-not-write")));
});

test("missing source view fails closed with a diagnostic code", async () => {
  await assert.rejects(
    () => loadProfile(path.join(os.tmpdir(), "does-not-exist-g678-profile.json")),
    (error) => error.code === "PROFILE_MISSING",
  );
});

test("source-root override supports the profile's sourceView shape", async (t) => {
  const value = await fixture();
  t.after(() => cleanupFixture(value));
  const profile = {...value.profile};
  delete profile.sourceViewPath;
  delete profile.canonicalRootRule;
  profile.sourceView = {kind: "private-external-read-only", rootEnv: "G678_TEST_ROOT", relativeRoot: "G6-G8-shared"};
  await writeFile(value.profilePath, `${JSON.stringify(profile)}\n`);
  const loaded = await loadProfile(value.profilePath, {sourceRootOverride: value.root});
  assert.equal(loaded.sourceViewPath, value.root);
  assert.equal(loaded.canonicalRoot, "G6-G8-shared");
  const source = await enumerateSource(loaded, [{moduleCode: "NMS002", lessonNumber: 1, ordinal: 1, placementId: null, lane: "low"}]);
  assert.equal(source.placements.length, 1);
});

test("a cache collision/corruption retains an explicit failure staging directory", async (t) => {
  const value = await fixture();
  const output = await import("node:fs/promises").then(({mkdtemp}) => mkdtemp(path.join(WORK_ROOT, "g678-factory-failure-")));
  const outputRelative = path.relative(PROJECT_ROOT, path.join(output, "run"));
  const cacheRelative = path.relative(PROJECT_ROOT, path.join(output, "cache"));
  t.after(async () => {
    await cleanupFixture(value);
    await rm(output, {recursive: true, force: true});
  });
  const dryRun = await runFactory({mode: "calibrate", profile: value.profilePath, output: outputRelative, cache: cacheRelative, dryRun: true});
  const corruptCache = path.join(output, "cache", dryRun.cacheKey);
  await mkdir(corruptCache, {recursive: true});
  await writeFile(path.join(corruptCache, "README.txt"), "intentionally corrupt fixture\n");
  let failure;
  try {
    await runFactory({mode: "calibrate", profile: value.profilePath, output: outputRelative, cache: cacheRelative, runId: "failure-run-001"});
  } catch (error) {
    failure = error;
  }
  assert.equal(failure?.code, "CACHE_CORRUPT");
  const staging = failure?.details?.staging;
  assert.equal(typeof staging, "string");
  await access(path.resolve(PROJECT_ROOT, staging, "failure.json"));
});

test("cache key changes when source identity changes but excludes CLI check mode", () => {
  const profile = {profileId: "p", version: "v1", profileSha256: "p-hash", sourceManifestSha256: null, mappingManifestSha256: null, toolchain: {}, license: {status: "unresolved"}};
  const selected = [{placementId: "shared-nms002-l01-p001", source: {sha256: "a".repeat(64)}, sourceXml: {sha256: "b".repeat(64)}, lane: "low", unsupportedReasons: []}];
  const base = {profile, selected, source: {}, options: {mode: "calibrate", moduleCode: null, lesson: null, batch: null}, scriptSha256: "c".repeat(64)};
  const calibrate = computeCacheKey(base).cacheKey;
  const check = computeCacheKey({...base, options: {...base.options, mode: "check"}}).cacheKey;
  assert.equal(calibrate, check);
  const changed = computeCacheKey({...base, selected: [{...selected[0], source: {sha256: "d".repeat(64)}}]}).cacheKey;
  assert.notEqual(calibrate, changed);
  const witnessChanged = computeCacheKey({...base, profile: {
    ...base.profile,
    witnessIdentities: {"classification-manifest.jsonl": {sha256: "e".repeat(64)}},
  }}).cacheKey;
  assert.notEqual(calibrate, witnessChanged);
});

test("G678 extend is fail-closed until the representative product path receipt authorizes scale-out", () => {
  assert.throws(
    () => ensureScaleOutAuthorization(
      {profileId: "g678-shared-source-profile-v1"},
      {mode: "extend"},
    ),
    (error) => error?.code === "SCALE_OUT_NOT_AUTHORIZED",
  );
  assert.doesNotThrow(() => ensureScaleOutAuthorization(
    {profileId: "other-profile"},
    {mode: "extend"},
  ));
});

async function runConcurrentCacheFixture(value,t,winner='valid') {
 const local=await mkdtemp(path.join(WORK_ROOT,'g678-factory-parallel-'));
 const cacheAbsolute=path.join(local,'cache');
 const children=[];
 t.after(async()=>{for(const child of children)if(child.exitCode===null)child.kill();await rm(local,{recursive:true,force:true});});
 const {fork}=await import('node:child_process');
 const {fileURLToPath}=await import('node:url');
 const start=index=>{
  const run={mode:'calibrate',profile:value.profilePath,
   output:path.relative(PROJECT_ROOT,path.join(local,`run-${index}`)),
   cache:path.relative(PROJECT_ROOT,cacheAbsolute)};
  const child=fork(fileURLToPath(new URL('./fixtures/shared-page-factory-cache-race.mjs',import.meta.url)),
   [JSON.stringify({run,cacheAbsolute})],{execArgv:['--experimental-test-module-mocks'],silent:true});
  children.push(child);
  const messages=[];let stderr='';child.stderr.on('data',chunk=>stderr+=chunk);child.stdout.resume();
  const waiting=new Map();
  child.on('message',message=>{messages.push(message);waiting.get(message.type)?.(message);});
  const receive=type=>new Promise(resolve=>{const old=messages.find(x=>x.type===type);if(old)resolve(old);else waiting.set(type,resolve);});
  const closed=new Promise((resolve,reject)=>{child.once('error',reject);child.once('exit',(code,signal)=>{
   if(code!==0)reject(new Error(`Cache fixture exited ${code}/${signal}: ${stderr}`));else resolve();
  });});
  return {child,receive,closed,messages};
 };
 const first=start(1),second=start(2);
 const [firstReady,secondReady]=await Promise.all([first.receive('rename-ready'),second.receive('rename-ready')]);
 assert.notEqual(firstReady.pid,secondReady.pid);
 assert.equal(firstReady.to,secondReady.to);
 assert.ok(firstReady.to.startsWith(cacheAbsolute+path.sep));
 first.child.send({type:'publish'});
 const firstRename=await first.receive('physical-rename');assert.equal(firstRename.status,'published');
 const recordPath=path.join(firstReady.to,'cache-record.json');
 const original=await readFile(recordPath,'utf8');
 if(winner==='invalid-json')await writeFile(recordPath,'{');
 if(winner==='drift')await writeFile(recordPath,JSON.stringify({schemaVersion:1,cacheKey:'unrelated'}));
 if(winner==='linked-record') {
  const external=path.join(local,'outside-cache-record.json');await writeFile(external,original);
  await rm(recordPath);await symlink(external,recordPath,'file');
 }
 second.child.send({type:'publish'});
 const secondRename=await second.receive('physical-rename');
 assert.equal(secondRename.status,'rejected');assert.ok(['EEXIST','ENOTEMPTY'].includes(secondRename.code));
 const results=await Promise.all([first.receive('result'),second.receive('result')]);
 await Promise.all([first.closed,second.closed]);
 const after=await readFile(recordPath,'utf8');
 return {results,secondRename,original,after,local};
}

test('concurrent factory processes reuse an identical physically published cache winner',{timeout:30_000},async(t)=>{
 const value=await fixture();t.after(()=>cleanupFixture(value));
 const {results,original,after}=await runConcurrentCacheFixture(value,t);
 assert.equal(results[0].status,'fulfilled');assert.equal(results[1].status,'fulfilled',results[1].message);
 assert.equal(results[0].result.cacheHit,false);assert.equal(results[1].result.cacheHit,true);
 assert.equal(results[0].result.cacheKey,results[1].result.cacheKey);assert.equal(after,original);
 for(const row of results)assert.deepEqual(row.result.acceptanceEffects,ACCEPTANCE_EFFECTS_FALSE);
 for(const row of results)assert.equal((await runFactory({mode:'check',profile:value.profilePath,output:row.result.output})).status,'PASS');
});
for(const [winner,code] of [['invalid-json','CACHE_CORRUPT'],['drift','CACHE_CONTENT_DRIFT'],['linked-record','CACHE_PATH_SYMLINK']]) {
 test(`concurrent factory cache rejects ${winner} winner before accepting a hit`,{timeout:30_000},async(t)=>{
  const value=await fixture();t.after(()=>cleanupFixture(value));
  const {results,original,after,local}=await runConcurrentCacheFixture(value,t,winner);
  assert.equal(results[0].status,'fulfilled');assert.equal(results[1].status,'rejected');assert.equal(results[1].code,code,results[1].message);
  if(winner==='invalid-json')assert.equal(after,'{');
  if(winner==='drift')assert.equal(after,JSON.stringify({schemaVersion:1,cacheKey:'unrelated'}));
  if(winner==='linked-record')assert.equal(after,original);
  const retained=(await (await import('node:fs/promises')).readdir(local)).filter(n=>n.startsWith('run-2.staging-'));
  assert.equal(retained.length,1);const failure=JSON.parse(await readFile(path.join(local,retained[0],'failure.json'),'utf8'));
  assert.equal(failure.code,code);assert.deepEqual(failure.acceptanceEffects,ACCEPTANCE_EFFECTS_FALSE);
 });
}
