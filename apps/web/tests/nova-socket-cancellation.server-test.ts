import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer, type Server} from 'node:http';
import test from 'node:test';
import {NodeNextRequest} from 'next/dist/server/base-http/node';
import {NextRequestAdapter, signalFromNodeResponse} from 'next/dist/server/web/spec-extension/adapters/next-request';
import {POST} from '../app/api/nova/route';
import {G4_L3_LESSON, findG4L3Section, getG4L3PageLabel, getG4L3SectionLabel} from '../lib/g4-l3-lesson-navigation';
import {NOVA_OPENROUTER_MODEL} from '../lib/nova-openrouter.server';
import {resetRequestBudgetsForTests} from '../lib/request-budget.server';

async function listen(server: Server): Promise<string> {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  return `http://127.0.0.1:${address.port}`;
}

async function close(server: Server) {
  if (!server.listening) return;
  server.closeAllConnections();
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}

async function bounded<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([promise, new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error('Local socket cancellation did not complete within 2 seconds')), 2_000);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

function input() {
  const page = G4_L3_LESSON.pages[4]!;
  return {
    locale: 'en', mode: 'study', message: 'Help me understand this page.', history: [],
    context: {
      releaseId: G4_L3_LESSON.releaseId, grade: 4, lesson: 3,
      animationId: page.animationId, sectionCode: page.sectionCode,
      sectionTitle: getG4L3SectionLabel(findG4L3Section(page.sectionCode), 'en').text,
      globalPageOrdinal: page.globalPageOrdinal, activePageCount: G4_L3_LESSON.activePageCount,
      pageTitle: getG4L3PageLabel(page, 'en').text, pageTitleEnglish: page.titleEnglish,
      pageTitleSpanish: page.titleSpanish, locale: 'en', pageTitleUsesEnglishFallback: false,
      assessment: ['TI', 'TS', 'FQ'].includes(page.sectionCode),
    },
  };
}

for (const phase of ['headers', 'body'] as const) {
  test(`client socket close cancels native provider transport while awaiting ${phase}`, async () => {
    const nativeFetch = globalThis.fetch;
    const env = {
      NOVA_TUTOR_ENABLED: 'true', NOVA_TUTOR_RELEASE_IDS: G4_L3_LESSON.releaseId,
      MODERN_WIDE_SHELL_ENABLED: 'true', NOVA_MODEL: NOVA_OPENROUTER_MODEL,
      NOVA_TIMEOUT_MS: '5000', NOVA_TUTOR_RATE_LIMIT_PER_MINUTE: '100',
      OPENROUTER_API_KEY: 'sk-or-v1-synthetic-socket-test-1234567890',
      OPENROUTER_BASE_URL: 'https://openrouter.ai/api/v1',
      NOVA_TEST_FAKE_TRANSPORT_AUTHORIZATION: '', NOVA_TEST_FAKE_TRANSPORT_MODE: '',
      NOVA_TEST_FAKE_TRANSPORT_ORIGIN: '', NOVA_TEST_FAKE_TRANSPORT_RECEIPT_PATH: '',
    };
    const originalEnv = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
    Object.assign(process.env, env);
    resetRequestBudgetsForTests();
    let providerCalls = 0;
    let started!: () => void;
    let cancelled!: () => void;
    const providerStarted = new Promise<void>(resolve => {started = resolve;});
    const providerCancelled = new Promise<void>(resolve => {cancelled = resolve;});
    const upstream = createServer((request, response) => {
      assert.equal(request.url, '/provider/chat/completions');
      providerCalls += 1;
      request.resume();
      response.once('close', cancelled);
      if (phase === 'body') {
        response.writeHead(200, {'content-type': 'application/json'});
        response.write('{"choices":[');
        response.flushHeaders();
      }
      if (phase === 'headers') started();
    });
    let result!: (value: Response) => void;
    let failed!: (error: unknown) => void;
    const routeResult = new Promise<Response>((resolve, reject) => {result = resolve; failed = reject;});
    const bridge = createServer((request, response) => {
      request.url = `${bridgeOrigin}${request.url}`;
      const adapted = NextRequestAdapter.fromNodeNextRequest(new NodeNextRequest(request), signalFromNodeResponse(response));
      void POST(adapted).then(async value => {
        result(value);
        if (!response.destroyed) {
          response.writeHead(value.status, Object.fromEntries(value.headers));
          response.end(await value.text());
        }
      }).catch(failed);
    });
    let bridgeOrigin = '';
    const abort = new AbortController();
    try {
      const upstreamOrigin = await listen(upstream);
      bridgeOrigin = await listen(bridge);
      // Only the exact synthetic provider call is redirected to loopback.
      // Production endpoint validation and fetch code remain unchanged.
      globalThis.fetch = async (request, init) => {
        assert.equal(String(request), 'https://openrouter.ai/api/v1/chat/completions');
        const value = await nativeFetch(`${upstreamOrigin}/provider/chat/completions`, init);
        if (phase === 'body') {
          assert.ok(value.body);
          const getReader = value.body.getReader.bind(value.body);
          // Observe the actual native body reader reaching its second read,
          // which stalls after the partial first chunk. All reads/cancellation
          // still use the original native stream and socket.
          Object.assign(value.body, {getReader() {
            const reader = getReader();
            const read = reader.read.bind(reader);
            let reads = 0;
            reader.read = () => {
              const pending = read();
              if (++reads === 2) started();
              return pending;
            };
            return reader;
          }});
        }
        return value;
      };
      const client = nativeFetch(`${bridgeOrigin}/api/nova`, {
        method: 'POST', signal: abort.signal,
        headers: {'content-type': 'application/json', origin: bridgeOrigin, 'sec-fetch-site': 'same-origin'},
        body: JSON.stringify(input()),
      });
      await bounded(providerStarted);
      abort.abort();
      await assert.rejects(client, {name: 'AbortError'});
      await bounded(providerCancelled);
      const classified = await bounded(routeResult);
      assert.equal(classified.status, 502);
      assert.equal((await classified.json()).error.code, 'NOVA_UNAVAILABLE');
      assert.equal(providerCalls, 1);
    } finally {
      abort.abort();
      globalThis.fetch = nativeFetch;
      for (const [key, value] of Object.entries(originalEnv)) {
        if (value === undefined) Reflect.deleteProperty(process.env, key);
        else process.env[key] = value;
      }
      await close(bridge);
      await close(upstream);
      resetRequestBudgetsForTests();
    }
  });
}
