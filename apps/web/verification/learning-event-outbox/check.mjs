import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {MessageChannel, Worker} from 'node:worker_threads';
import {fileURLToPath} from 'node:url';

import {
  LEARNING_EVENT_OUTBOX_STORAGE_KEY,
  enqueueLearningEvent,
  loadLearningEventOutbox,
  serializeLearningEventOutbox,
} from '../../lib/learning-event-outbox.ts';
import {learningEventSchema} from '../../lib/learning-event-schema.ts';

const SOURCE_SHA256 = '7c8465210dc182c66b80dac387ce913976c70aa2835855b14ca10d3971bc771a';
const SOURCE_PATH = fileURLToPath(new URL('../../lib/learning-event-outbox.ts', import.meta.url));
const NOW = Date.parse('2026-08-14T01:02:03Z');
const EVENT_A = '11111111-1111-4111-8111-111111111111';
const EVENT_B = '33333333-3333-4333-8333-333333333333';
const KEY = LEARNING_EVENT_OUTBOX_STORAGE_KEY;
const STATE_LIMIT = 100_000;

function event(eventId, sequence) {
  return learningEventSchema.parse({
    schemaVersion: 1,
    eventId,
    sessionId: '22222222-2222-4222-8222-222222222222',
    sequence,
    occurredAt: '2026-08-14T01:02:03Z',
    type: 'lesson.initialized',
    releaseId: 'lesson-g04-l03-negative-numbers',
    locale: 'en',
    presentation: 'modern-wide',
    mode: 'study',
  });
}

const eventA = event(EVENT_A, 1);
const eventB = event(EVENT_B, 2);

function slotKey(eventId) {
  return `${KEY}:event:${eventId}`;
}

function retryKey(eventId) {
  return `${KEY}:retry:${eventId}`;
}

function ackKey(eventId) {
  return `${KEY}:legacy-ack:${eventId}`;
}

function expiryKey(eventId) {
  return `${KEY}:legacy-ack-expiry:${eventId}`;
}

function memoryStorage(entries) {
  const map = new Map(entries);
  return {
    map,
    storage: {
      get length() {
        return map.size;
      },
      key(index) {
        return [...map.keys()][index] ?? null;
      },
      getItem(key) {
        return map.has(key) ? map.get(key) : null;
      },
      setItem(key, value) {
        map.set(key, String(value));
      },
      removeItem(key) {
        map.delete(key);
      },
    },
  };
}

function pendingIds(entries) {
  const {storage} = memoryStorage(entries);
  return loadLearningEventOutbox(storage, NOW).map((record) => record.event.eventId);
}

function interesting(op) {
  if (op.type === 'length' || op.type === 'key') return false;
  const key = op.key ?? '';
  return key === KEY
    || key.includes(':event:')
    || key.includes(':retry:')
    || key.includes(':legacy-ack');
}

function apply(map, op) {
  if (op.type === 'get') return map.has(op.key) ? map.get(op.key) : null;
  if (op.type === 'set') {
    map.set(op.key, String(op.value));
    return null;
  }
  if (op.type === 'remove') {
    map.delete(op.key);
    return null;
  }
  if (op.type === 'length') return map.size;
  if (op.type === 'key') return [...map.keys()][op.index] ?? null;
  throw new Error(`unknown storage op ${op.type}`);
}

function violations(entries, done, roles) {
  const pending = new Set(pendingIds(entries));
  const map = new Map(entries);
  const problems = [];
  if (map.get('unrelated') !== 'keep') problems.push('unrelated-key-removed');
  for (const eventId of [EVENT_A, EVENT_B]) {
    const acknowledged = map.get(ackKey(eventId)) === '1';
    if (acknowledged && !map.has(expiryKey(eventId))) {
      problems.push(`ack-without-expiry:${eventId}`);
    }
    if (acknowledged && !map.has(slotKey(eventId)) && pending.has(eventId)) {
      problems.push(`acknowledged-revived:${eventId}`);
    }
  }
  if (done.left && roles.left === 'settle-stored' && pending.has(EVENT_A)) {
    problems.push('stored-settle-undone:A');
  }
  if (done.right && roles.right === 'rewrite-legacy' && !pending.has(EVENT_B)) {
    problems.push('legacy-enqueue-lost:B');
  }
  if (map.has(retryKey(EVENT_A)) && !map.has(slotKey(EVENT_A)) && pending.has(EVENT_A)) {
    problems.push('retry-metadata-recreated:A');
  }
  return problems;
}

function directRetryViolation() {
  const entries = [[retryKey(EVENT_A), JSON.stringify({attempts: 1, nextAttemptAtMs: NOW})]];
  if (pendingIds(entries).includes(EVENT_A)) return 'retry-metadata-recreated:A';
  return null;
}

function createActor(name, role) {
  const {port1, port2} = new MessageChannel();
  const shared = new SharedArrayBuffer(4);
  const sync = new Int32Array(shared);
  const worker = new Worker(new URL('./worker.mjs', import.meta.url), {
    execArgv: ['--import', 'tsx'],
    workerData: {sync: shared, resultPort: port1},
    transferList: [port1],
  });
  const actor = {
    name,
    role,
    worker,
    port: port2,
    sync,
    queue: [],
    waiters: [],
    started: false,
    pending: null,
  };
  worker.on('message', (message) => {
    actor.queue.push(message);
    const waiter = actor.waiters.shift();
    if (waiter) waiter();
  });
  return actor;
}

async function nextMessage(actor) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${actor.role} timed out`)), 20_000);
    const take = () => {
      clearTimeout(timer);
      resolve(actor.queue.shift());
    };
    if (actor.queue.length > 0) take();
    else actor.waiters.push(take);
  });
}

function reply(actor, message, body) {
  actor.port.postMessage(body);
  Atomics.store(actor.sync, 0, message.generation);
  Atomics.notify(actor.sync, 0);
}

async function resetActor(actor) {
  if (!actor.started) return;
  if (actor.pending?.kind === 'op') {
    reply(actor, actor.pending, {reset: true});
    for (;;) {
      const message = await nextMessage(actor);
      if (message.kind === 'ready' || message.kind === 'finished') break;
      if (message.kind === 'op') {
        actor.pending = message;
        reply(actor, message, {reset: true});
        continue;
      }
      throw new Error(`${actor.role} reset returned ${message.kind}: ${message.message ?? ''}`);
    }
  } else if (actor.pending?.kind === 'finished' || actor.pending?.kind === 'error') {
    actor.worker.postMessage({kind: 'idle-reset'});
    const message = await nextMessage(actor);
    if (message.kind !== 'ready') {
      throw new Error(`${actor.role} idle reset returned ${message.kind}`);
    }
  }
  actor.started = false;
  actor.pending = null;
}

async function drainBoring(actor, map) {
  while (actor.pending?.kind === 'op' && !interesting(actor.pending.op)) {
    const value = apply(map, actor.pending.op);
    reply(actor, actor.pending, {value});
    actor.pending = await nextMessage(actor);
    if (actor.pending.kind === 'error') {
      throw new Error(actor.pending.message);
    }
  }
}

async function step(actor, map, trace) {
  if (!actor.started) {
    actor.worker.postMessage({kind: 'start', role: actor.role, now: NOW, eventA, eventB});
    actor.started = true;
    actor.pending = await nextMessage(actor);
  }
  await drainBoring(actor, map);
  if (actor.pending.kind !== 'op') {
    return {progress: false, finished: actor.pending.kind === 'finished'};
  }
  const op = actor.pending.op;
  const value = apply(map, op);
  trace.push(`${actor.role} ${op.type} ${op.key ?? ''}`);
  reply(actor, actor.pending, {value});
  actor.pending = await nextMessage(actor);
  if (actor.pending.kind === 'error') throw new Error(actor.pending.message);
  await drainBoring(actor, map);
  return {progress: true, finished: actor.pending.kind === 'finished'};
}

async function explore(scenario) {
  const initial = scenario.initial;
  const actors = {
    left: createActor('left', scenario.left),
    right: createActor('right', scenario.right),
  };
  const map = new Map(initial);
  const trace = [];
  let nodes = 0;

  async function replay(schedule) {
    map.clear();
    for (const [key, value] of initial) map.set(key, value);
    trace.length = 0;
    for (const actor of Object.values(actors)) await resetActor(actor);
    const done = {left: false, right: false};
    for (const name of schedule) {
      const result = await step(actors[name], map, trace);
      if (!result.progress) {
        throw new Error(`replay stuck on ${actors[name].role} after ${trace.join(' | ')}`);
      }
      done[name] = result.finished;
    }
    return done;
  }

  async function walk(schedule, done) {
    nodes += 1;
    if (nodes > STATE_LIMIT) throw new Error(`${scenario.name} exceeded ${STATE_LIMIT} states`);
    const problems = violations([...map.entries()], done, scenario);
    if (problems.length > 0) {
      return {problems, schedule: [...schedule], trace: [...trace]};
    }
    for (const name of ['left', 'right']) {
      if (done[name]) continue;
      const result = await step(actors[name], map, trace);
      if (!result.progress) {
        done[name] = true;
        continue;
      }
      const found = await walk(schedule.concat(name), {...done, [name]: result.finished});
      if (found) return found;
      await replay(schedule);
    }
    return null;
  }

  try {
    const failure = await walk([], {left: false, right: false});
    return {failure, nodes};
  } finally {
    await Promise.all(Object.values(actors).map(async (actor) => {
      await actor.worker.terminate();
    }));
  }
}

function legacyInitial() {
  const records = enqueueLearningEvent([], eventA, NOW);
  return [
    [KEY, serializeLearningEventOutbox(records)],
    ['unrelated', 'keep'],
  ];
}

function slotInitial() {
  return [
    [slotKey(EVENT_A), JSON.stringify({
      event: eventA,
      createdAtMs: NOW,
      attempts: 0,
      nextAttemptAtMs: NOW,
    })],
    ['unrelated', 'keep'],
  ];
}

function sourceHash() {
  return createHash('sha256').update(readFileSync(SOURCE_PATH)).digest('hex');
}

async function main() {
  const hash = sourceHash();
  const hashMatches = hash === SOURCE_SHA256;
  const direct = directRetryViolation();
  if (direct) {
    console.error(`PROPERTY FAIL ${direct}`);
    console.error(`source ${hash}${hashMatches ? '' : ' DIFFERS from sync record'}`);
    process.exitCode = 1;
    return;
  }
  const scenarios = [
    {
      name: 'stale-legacy-rewrite',
      left: 'settle-stored',
      right: 'rewrite-legacy',
      initial: legacyInitial(),
    },
    {
      name: 'late-retry',
      left: 'settle-stored',
      right: 'settle-retryable',
      initial: slotInitial(),
    },
  ];
  for (const scenario of scenarios) {
    const {failure, nodes} = await explore(scenario);
    if (failure) {
      console.error(`PROPERTY FAIL ${scenario.name}: ${failure.problems.join(', ')}`);
      console.error(`schedule: ${failure.schedule.join(',') || '(initial)'}`);
      console.error(failure.trace.join('\n'));
      console.error(`source ${hash}${hashMatches ? '' : ' DIFFERS from sync record'}`);
      process.exitCode = 1;
      return;
    }
    console.log(`${scenario.name} states=${nodes}`);
  }
  console.log(`source ${hash}`);
  if (!hashMatches) {
    console.error('SOURCE HASH DIFFERS from the sync record. Properties held, but coverage must be re-read before it is treated as current.');
    process.exitCode = 3;
    return;
  }
  console.log('PASS');
}

await main();
