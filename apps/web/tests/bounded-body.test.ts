import assert from 'node:assert/strict';
import test from 'node:test';

import {BoundedBodyReadError, readBoundedUtf8Body} from '../lib/bounded-body.server';

test('bounded UTF-8 reader preserves split multibyte characters at the exact byte cap', async () => {
  const bytes = new TextEncoder().encode('niño');
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(bytes.slice(0, 3));
      controller.enqueue(bytes.slice(3));
      controller.close();
    },
  });
  assert.deepEqual(await readBoundedUtf8Body(body, bytes.length), {
    bytesRead: bytes.length,
    text: 'niño',
  });
  assert.deepEqual(await readBoundedUtf8Body(null, 0), {bytesRead: 0, text: ''});
});

test('bounded UTF-8 reader cancels overflow and invalid bytes without exposing content', async () => {
  for (const [bytes, maxBytes, failure] of [
    [new Uint8Array(3), 2, 'too-large'],
    [new Uint8Array([0xff]), 2, 'invalid-utf8'],
  ] as const) {
    let cancelled = false;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) { controller.enqueue(bytes); },
      cancel() { cancelled = true; },
    }, {highWaterMark: 0});
    await assert.rejects(readBoundedUtf8Body(body, maxBytes), (error: unknown) =>
      error instanceof BoundedBodyReadError && error.failure === failure);
    assert.equal(cancelled, true);
    assert.equal(body.locked, false);
  }
});

test('bounded UTF-8 reader classifies interrupted streams and truncated UTF-8', async () => {
  const broken = new ReadableStream<Uint8Array>({
    start(controller) { controller.error(new Error('private upstream detail')); },
  });
  await assert.rejects(readBoundedUtf8Body(broken, 10), (error: unknown) =>
    error instanceof BoundedBodyReadError && error.failure === 'stream' &&
    !error.message.includes('private upstream detail'));

  await assert.rejects(readBoundedUtf8Body(new Response(new Uint8Array([0xc3])).body, 10),
    (error: unknown) => error instanceof BoundedBodyReadError && error.failure === 'invalid-utf8');
});
