import {expect, test, type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {ModuleKind, transpileModule} from 'typescript';

const origin = 'http://helpmath-identity.test';
async function bind(page: Page, ids: string[], candidate: {token: string; expiresAt: number} | undefined, now: number) {
  return page.evaluate(async ({ids, candidate, now}) => {
    const url = new URL('/identity.js', location.href).href;
    const {bindLearningEventIdentities} = await import(url);
    return Object.fromEntries(await bindLearningEventIdentities(ids, candidate, indexedDB, now));
  }, {ids, candidate, now});
}

test.beforeEach(async ({context}) => {
  const source = await readFile(new URL('../lib/learning-event-identity.ts', import.meta.url), 'utf8');
  const compiled = transpileModule(source, {compilerOptions: {module: ModuleKind.ESNext}}).outputText;
  await context.route(`${origin}/**`, route => route.fulfill({
    contentType: route.request().url().endsWith('/identity.js') ? 'text/javascript' : 'text/html',
    body: route.request().url().endsWith('/identity.js') ? compiled : '<!doctype html><title>Identity transaction fixture</title>',
  }));
});

test('concurrent tabs select one durable actor and preserve pinned retries across rotation', async ({page, context}) => {
  const second = await context.newPage();
  await Promise.all([page.goto(origin), second.goto(origin)]);
  const [left, right] = await Promise.all([
    bind(page, ['left'], {token: 'signed-A', expiresAt: 1000}, 0),
    bind(second, ['right'], {token: 'signed-B', expiresAt: 1000}, 0),
  ]);
  expect(left.left.token).toBe(right.right.token);
  await page.reload();
  expect((await bind(page, ['left'], undefined, 1)).left.token).toBe(left.left.token);
  await bind(page, ['queued-before-expiry'], undefined, 999);
  const rotated = await bind(second, ['queued-before-expiry', 'new'], {token: 'signed-new', expiresAt: 2000}, 1001);
  expect(rotated['queued-before-expiry'].token).toBe(left.left.token);
  expect(rotated.new.token).toBe('signed-new');
});

test('an aborted event binding transaction cannot leave a partially selected browser identity', async ({page}) => {
  await page.goto(origin);
  const rejected = await page.evaluate(async () => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'events') this.transaction.abort();
      return original.apply(this, args);
    };
    try {
      const url = new URL('/identity.js', location.href).href;
      const {bindLearningEventIdentities} = await import(url);
      await bindLearningEventIdentities(['interrupted'], {token: 'must-not-survive', expiresAt: 1000}, indexedDB, 0);
      return false;
    } catch { return true; }
    finally { IDBObjectStore.prototype.put = original; }
  });
  expect(rejected).toBe(true);
  expect(await bind(page, ['interrupted'], undefined, 1)).toEqual({});
  expect((await bind(page, ['interrupted'], {token: 'recovered', expiresAt: 1000}, 1)).interrupted.token).toBe('recovered');
});

test('concurrent recovery preserves pinned UUIDs and cannot overwrite a newer browser identity', async ({page, context}) => {
  const second = await context.newPage();
  await Promise.all([page.goto(origin), second.goto(origin)]);
  const expiresAt = Date.now() + 60_000;
  await bind(page, ['pending'], {token: 'rejected', expiresAt}, Date.now());
  const recover = (tab: Page, token: string) => tab.evaluate(async ({token, expiresAt}) => {
    const url = new URL('/identity.js', location.href).href;
    const {recoverLearningEventIdentity} = await import(url);
    await recoverLearningEventIdentity('rejected', {token, expiresAt});
  }, {token, expiresAt});
  await Promise.all([recover(page, 'new-A'), recover(second, 'new-B')]);
  const first = await bind(page, ['pending', 'new-one'], undefined, Date.now());
  const next = await bind(second, ['new-two'], undefined, Date.now());
  expect(first.pending.token).toBe('rejected');
  expect(['new-A', 'new-B']).toContain(first['new-one'].token);
  expect(next['new-two'].token).toBe(first['new-one'].token);
  await recover(second, 'late-stale-recovery');
  await page.reload();
  const reloaded = await bind(page, ['pending', 'after-reload'], undefined, Date.now());
  expect(reloaded.pending.token).toBe('rejected');
  expect(reloaded['after-reload'].token).toBe(first['new-one'].token);
});

test('failed recovery transaction keeps both the browser default and pinned events intact', async ({page}) => {
  await page.goto(origin);
  const expiresAt = Date.now() + 60_000;
  await bind(page, ['pending'], {token: 'original', expiresAt}, Date.now());
  const rejected = await page.evaluate(async expiresAt => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'browser') this.transaction.abort();
      return original.apply(this, args);
    };
    try {
      const {recoverLearningEventIdentity} = await import(new URL('/identity.js', location.href).href);
      await recoverLearningEventIdentity('original', {token: 'replacement', expiresAt});
      return false;
    } catch { return true; }
    finally { IDBObjectStore.prototype.put = original; }
  }, expiresAt);
  expect(rejected).toBe(true);
  expect((await bind(page, ['pending', 'new'], undefined, Date.now())).new.token).toBe('original');
  expect((await bind(page, ['pending'], undefined, Date.now())).pending.token).toBe('original');
});

test('revoked-token delivery recovers after reload without ever changing an old UUID actor', async ({page}) => {
  await page.goto(origin);
  await bind(page, ['old'], {token: 'revoked', expiresAt: Date.now() + 60_000}, Date.now());
  const first = await page.evaluate(async () => {
    const {postLearningEventsWithIdentity} = await import(new URL('/identity.js', location.href).href);
    const requests: {token: string | null; ids: string[]}[] = [];
    const result = await postLearningEventsWithIdentity([{eventId: 'old'}], {
      keepalive: false,
      fetchImpl: async (_url: string, init: RequestInit) => {
        const token = new Headers(init.headers).get('x-helpmath-learning-identity');
        requests.push({token, ids: JSON.parse(String(init.body)).events.map((event: {eventId: string}) => event.eventId)});
        return token
          ? Response.json({error: {code: 'IDENTITY_INVALID'}}, {status: 503})
          : Response.json({identity: {token: 'replacement', expiresAt: Date.now() + 60_000}}, {status: 202});
      },
    });
    return {status: result.response.status, rejected: result.identityRejected, requests};
  });
  expect(first.status).toBe(503);
  expect(first.rejected).toBe(true);
  expect(first.requests).toEqual([{token: 'revoked', ids: ['old']}, {token: null, ids: ['old']}]);
  await page.reload();
  const selected = await bind(page, ['old', 'fresh'], undefined, Date.now());
  expect(selected.old.token).toBe('revoked');
  expect(selected.fresh.token).toBe('replacement');
  const recovered = await page.evaluate(async () => {
    const {postLearningEventsWithIdentity} = await import(new URL('/identity.js', location.href).href);
    const result = await postLearningEventsWithIdentity([{eventId: 'fresh'}], {
      keepalive: false,
      fetchImpl: async (_url: string, init: RequestInit) => Response.json({token: new Headers(init.headers).get('x-helpmath-learning-identity')}),
    });
    return result.response.json();
  });
  expect(recovered.token).toBe('replacement');
});
