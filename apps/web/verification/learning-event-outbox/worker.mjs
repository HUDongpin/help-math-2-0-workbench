import {parentPort, receiveMessageOnPort, workerData} from 'node:worker_threads';

import {
  LEARNING_EVENT_OUTBOX_STORAGE_KEY,
  enqueueLearningEvent,
  serializeLearningEventOutbox,
  settleLearningEventOutbox,
} from '../../lib/learning-event-outbox.ts';

const sync = new Int32Array(workerData.sync);
const resultPort = workerData.resultPort;

class Reset extends Error {
  constructor() {
    super('reset');
    this.name = 'Reset';
  }
}

let generation = 0;

function rpc(op) {
  const mine = ++generation;
  parentPort.postMessage({kind: 'op', op, generation: mine});
  while (Atomics.load(sync, 0) !== mine) {
    const observed = Atomics.load(sync, 0);
    if (observed === mine) break;
    Atomics.wait(sync, 0, observed);
  }
  let got = receiveMessageOnPort(resultPort);
  for (let spin = 0; !got && spin < 10000; spin += 1) {
    got = receiveMessageOnPort(resultPort);
  }
  if (!got) throw new Error(`missing storage result for ${op.type}`);
  if (got.message.reset) throw new Reset();
  return got.message.value;
}

const storage = {
  get length() {
    return rpc({type: 'length'});
  },
  key(index) {
    return rpc({type: 'key', index});
  },
  getItem(key) {
    return rpc({type: 'get', key});
  },
  setItem(key, value) {
    rpc({type: 'set', key, value: String(value)});
  },
  removeItem(key) {
    rpc({type: 'remove', key});
  },
};

function run(message) {
  const now = message.now;
  if (message.role === 'settle-stored') {
    settleLearningEventOutbox(
      storage,
      [{eventId: message.eventA.eventId, status: 'stored'}],
      now,
      () => 0,
    );
    return;
  }
  if (message.role === 'settle-retryable') {
    settleLearningEventOutbox(
      storage,
      [{eventId: message.eventA.eventId, status: 'retryable'}],
      now,
      () => 0,
    );
    return;
  }
  if (message.role === 'rewrite-legacy') {
    const raw = storage.getItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY);
    const records = raw ? JSON.parse(raw).records : [];
    const next = enqueueLearningEvent(records, message.eventB, now);
    storage.setItem(LEARNING_EVENT_OUTBOX_STORAGE_KEY, serializeLearningEventOutbox(next));
    return;
  }
  throw new Error(`unknown role ${message.role}`);
}

parentPort.on('message', (message) => {
  if (message.kind === 'idle-reset') {
    parentPort.postMessage({kind: 'ready'});
    return;
  }
  if (message.kind !== 'start') return;
  try {
    run(message);
    parentPort.postMessage({kind: 'finished'});
  } catch (error) {
    if (error instanceof Reset) {
      parentPort.postMessage({kind: 'ready'});
      return;
    }
    parentPort.postMessage({
      kind: 'error',
      message: error instanceof Error ? error.stack ?? error.message : String(error),
    });
  }
});
