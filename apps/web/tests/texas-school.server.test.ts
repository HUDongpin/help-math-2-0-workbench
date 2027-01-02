import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import test, {type TestContext} from 'node:test';
import type {AuthSession} from '../lib/auth-session';
import type {PilotData} from '../lib/texas-pilot';
import {executeTexasSchool} from '../lib/texas-school.server';
import {schoolFixture} from './texas-school-sqlite';
import {sketches, fractionModels, timeDataModels, decimalModels, patternModels} from './texas-school-models';

const read = (name: string) => JSON.parse(readFileSync(
  new URL('../../../curriculum/texas/pilot/' + name + '.json', import.meta.url), 'utf8'));
const pilot: PilotData = read('runtime');
const titles = read('lesson-titles');
for (const topic of pilot.topics) for (const step of topic.steps) step.lessonTitle = titles[step.codes.join('+')];
const {revision} = pilot;
const geometry = pilot.topics.find(t => t.id === 'geometry')!;
const first = geometry.steps[0];
const step = first.id;
const scope = {school: 'school1', classroom: 'class1'};
const auth = (subject: string, device = 'A'): AuthSession => ({
  status: 'signed-in', provider: 'clerk', sessionId: 'session-' + device, providerSubject: subject,
});
const assign = {type: 'assign', revision, assignmentVersion: 0, topic: geometry.id};
const active = {revision, assignmentVersion: 1};
const report = {type: 'report'};
const record = (progressVersion: number, event: object) => ({...active, type: 'record', progressVersion, event});
const explore = record(0, {type: 'explore', step});
const plan = {...active, type: 'plan', step};
const feedback = {...active, type: 'feedback', step, student: 'A', decision: 'explain'};

function client(db: DatabaseSync, device = 'A') {
  const store = schoolFixture(db);
  return async (subject: string, cmd: object, status = 200, data = pilot) => {
    const result = await executeTexasSchool({pilot: data, session: auth(subject, device), store}, {...scope, ...cmd});
    assert.equal(result.status, status);
    return result.status === 200 ? result.body : null;
  };
}

function setup(t: TestContext, path = ':memory:') {
  const db = new DatabaseSync(path);
  const call = client(db);
  t.after(() => db.close());
  db.exec(`
    INSERT INTO enrollment VALUES
    ('school1','class1','teacher','T','teacher'),
    ('school1','class1','alice','A','student'),
    ('school1','class1','bob','B','student'),
    ('school1','class2','other','T','teacher'),
    ('school2','class1','other','T','teacher'),
    ('school2','class1','charlie','A','student');
  `);
  return {db, call};
}

test('closed without a store or a verified session, membership checked on every call', async t => {
  const {db, call} = setup(t);
  const request = {...scope, ...report};
  assert.equal((await executeTexasSchool({pilot, session: auth('teacher')}, request)).status, 503);
  const store = schoolFixture(db);
  for (const session of [{status: 'disabled'}, {status: 'signed-out'}, auth(''), {...auth('teacher'), sessionId: ''}] as const) {
    assert.equal((await executeTexasSchool({session, pilot, store}, request)).status, 403);
  }
  await call('teacher', {...assign, role: 'teacher'}, 400);
  await call('teacher', {...assign, school: 'school2'}, 403);
  await call('alice', assign, 403);
  await call('other', report, 403);
  await call('alice', {...report, student: 'B'}, 400);
  await call('teacher', assign);
  await call('teacher', explore, 403);
  await call('alice', plan, 403);
  await call('alice', {...feedback, progressVersion: 0}, 403);
  await call('alice', {...explore, student: 'B'}, 400);
  await call('alice', record(0, {type: 'judge', step, decision: 'advance'}), 400);
  await call('alice', record(0, {type: 'explore', step, score: 100}), 400);
  await call('alice', explore);
  db.exec("DELETE FROM enrollment WHERE subject IN ('alice','teacher')");
  await call('alice', report, 403);
  await call('alice', record(1, {type: 'hint', step, question: first.questions[0].id}), 403);
  await call('teacher', plan, 403);
  await call('teacher', assign, 403);
});

test('separate connections resume a single learner, reject stale writes and preserve the first submission', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'texas-school-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  const path = join(dir, 'test.sqlite');
  const {call} = setup(t, path);
  await call('teacher', assign);
  await call('alice', record(0, {type: 'explore', step: geometry.steps[1].id}), 409);
  await call('alice', explore);
  const second = new DatabaseSync(path);
  t.after(() => second.close());
  const resume = client(second, 'B');
  const q = first.questions[0];
  await resume('alice', record(0, {type: 'hint', step, question: q.id}), 409);
  await resume('alice', record(1, {type: 'hint', step, question: q.id}));
  await call('alice', record(1, {type: 'answer', step, question: q.id, choice: 0}), 409);
  const submit = {type: 'submit', step, question: first.retest!.id, values: [1, 1, 1]};
  await resume('alice', record(2, submit), 409);
  await resume('alice', record(2, {type: 'answer', step, question: q.id, choice: (q.answer+1)%3}));
  let version = 3;
  for (const item of first.questions) {
    await call('alice', record(version++, {type: 'answer', step, question: item.id, choice: item.answer}));
  }
  await call('teacher', {...feedback, progressVersion: version}, 409);
  await resume('alice', record(version, {...submit, values: [0]}), 409);
  await resume('alice', record(version++, {...submit, type: 'draft', values: [1, null, 1]}));
  assert.deepEqual((await call('alice', report) as {draft: unknown}).draft, [1, null, 1]);
  const result = await call('alice', record(version++, submit)) as {
    next: {step: string}; steps: {sampleMatch: boolean}[]; guided: {hinted: number; retried: number};
  };
  assert.equal(result.steps[0].sampleMatch, false);
  assert.equal(result.next.step, geometry.steps[1].id);
  assert.equal(result.guided.hinted, 1);
  assert.equal(result.guided.retried, 1);
  await resume('alice', record(version, {...submit, values: first.retest!.fields.map(f => f.answer)}), 409);
  await resume('teacher', {...feedback, progressVersion: version++});
  const own = await call('alice', report) as {steps: {feedback: string}[]; progressVersion: number};
  assert.equal(own.steps[0].feedback, 'explain');
  assert.equal(own.progressVersion, version);
  assert.doesNotMatch(JSON.stringify(own), /"B"|rubric|submissions|answer|session|providerSubject|retest|guides/);
  const peer = await call('bob', report) as {guided: {solved: number}; student: string};
  assert.equal(peer.guided.solved, 0);
  assert.equal(peer.student, 'B');
  const roster = await call('teacher', report) as {students: {student: string; submissions: unknown[]}[]};
  assert.deepEqual(roster.students.map(s => s.student), ['A','B']);
  assert.deepEqual(roster.students[0].submissions[0], submit.values);
  assert.equal(roster.students[1].submissions[0], null);
  assert.deepEqual(await resume('teacher', report), roster);
  await call('other', {...assign, school: 'school2'});
  const separate = await call('charlie', {...report, school: 'school2'}) as {progressVersion: number};
  assert.equal(separate.progressVersion, 0);
});

test('unassign, reassign, curriculum revision and rollback are independent of browser state', async t => {
  const {db, call} = setup(t);
  await call('teacher', assign);
  await call('alice', explore);
  await call('teacher', {...assign, topic: null}, 409);
  await call('teacher', {...assign, topic: null, assignmentVersion: 1});
  assert.deepEqual(await call('alice', report), {topic: null, assignmentVersion: 2, revision});
  await call('teacher', {...assign, assignmentVersion: 2});
  await call('alice', record(1, {type: 'hint', step, question: first.questions[0].id}), 409);
  assert.equal((await call('alice', report) as {progressVersion: number}).progressVersion, 1);
  const next = {...pilot, revision: 'f'.repeat(64)};
  assert.deepEqual(await call('alice', report, 200, next), {topic: null, assignmentVersion: 3, revision: next.revision});
  await call('teacher', {...assign, assignmentVersion: 3}, 409, next);
  await call('teacher', {...assign, assignmentVersion: 3, revision: next.revision}, 200, next);
  await call('alice', {...explore, revision: next.revision, assignmentVersion: 4}, 200, next);
  db.exec("CREATE TRIGGER reject BEFORE UPDATE ON work BEGIN SELECT RAISE(ABORT,'write failed'); END");
  await call('alice', {...record(1, {type: 'hint', step, question: first.questions[0].id}),
    revision: next.revision, assignmentVersion: 4}, 503, next);
  assert.equal((await call('alice', report, 200, next) as {progressVersion: number}).progressVersion, 1);
});

test('all 56 paths use real teaching interactions, teacher plans and server scoring for 270 retests', async t => {
  const {call} = setup(t);
  const keys = read('expected-answers');
  const models = {...sketches, ...fractionModels, ...timeDataModels, ...decimalModels, ...patternModels};
  const units = new Set<string>(), codes = new Set<string>();
  let steps = 0, guided = 0;
  for (const [ordinal, topic] of pilot.topics.entries()) {
    await call('teacher', {...assign, topic: topic.id, assignmentVersion: ordinal});
    const assignmentVersion = ordinal + 1;
    let version = 0;
    const learn = (event: object) => call('alice', {...record(version++, event), assignmentVersion});
    for (const [index, s] of topic.steps.entries()) {
      const code = s.codes[0];
      const item = await call('teacher', {...plan, assignmentVersion, step: s.id}) as {
        lessonTitle: string[]; retest: {rubric: string[]};
      };
      assert.deepEqual(item.lessonTitle, titles[s.codes.join('+')]);
      assert.deepEqual(item.retest.rubric, s.retest!.rubric);
      await call('bob', {...plan, assignmentVersion, step: s.id}, 403);
      await learn({
        type: 'explore', step: s.id,
        investigation: s.board ? {
          first: s.board.fields.map(f => f.answer + 1), values: keys[code].build,
          firstReason: (s.board.reason.answer + 1) % 3, reason: keys[code].reason,
        } : undefined,
        pegs: code === '3.6B' ? ['A1','D1','E3','B4'] : undefined,
        drawing: models[code], firstReason: code === '4.4H' ? 0 : undefined,
      });
      for (const q of s.questions) {
        await learn({type: 'answer', step: s.id, question: q.id, choice: q.answer});
        guided++;
      }
      const submitted = await learn({
        type: 'submit', step: s.id, question: s.retest!.id,
        values: s.retest!.alternatives?.[0] ?? keys[code].retest,
      }) as {steps: {codes: string[]; sampleMatch: boolean}[]; next: {step: string} | null};
      assert.equal(submitted.steps[index].sampleMatch, true, code);
      assert.deepEqual(submitted.steps[index].codes, s.codes);
      assert.equal(submitted.next?.step, topic.steps[index+1]?.id);
      assert.doesNotMatch(JSON.stringify(submitted), /rubric|submissions|answer|retest|guides/);
      units.add(s.unit);
      for (const value of s.codes) codes.add(value);
      steps++;
    }
  }
  assert.deepEqual([pilot.topics.length, units.size, steps, codes.size, guided], [56,58,270,271,1078]);
});
