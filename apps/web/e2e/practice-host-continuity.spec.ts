import {expect, test, type Page} from '@playwright/test';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const require = createRequire(import.meta.url);
const {buildSync} = createRequire(require.resolve('tsx/package.json'))('esbuild');
const entry = fileURLToPath(new URL('./fixtures/practice-host-continuity.tsx', import.meta.url));
const bundle: string = buildSync({entryPoints: [entry], bundle: true, write: false, platform: 'browser',
  format: 'iife', define: {'process.env.NODE_ENV': '"production"'}}).outputFiles[0].text;
const cases = [
  {id: 'course-g04-l10-vb-006', domain: 'sprite-213', frame: 62, correct: 'AnsBtn1', wrong: 'AnsBtn2', terminal: 'right-continuing'},
  {id: 'course-g04-l10-vb-007', domain: 'sprite-204', frame: 61, correct: 'AnsBtn2', wrong: 'AnsBtn1', terminal: 'right-continuing'},
  {id: 'course-g04-l10-in-008', domain: 'sprite-210', frame: 52, correct: 'AnsBtn2', wrong: 'AnsBtn1', terminal: 'right-continuing'},
  {id: 'course-g04-l10-in-016', domain: 'sprite-209', frame: 57, correct: 'AnsBtn1', wrong: 'AnsBtn2', terminal: 'complete'},
] as const;
const assets = new Map(cases.map(c => [c.id, readFileSync(fileURLToPath(new URL(`../../../apps/web/public/flash-assets/courses/${c.id}/canvas-renderer.js`, import.meta.url)))]));
const assetHashes = Object.fromEntries([...assets].map(([id, bytes]) => [id, createHash('sha256').update(bytes).digest('hex')]));
test.afterEach(async ({}, info) => {await info.attach('practice-inputs', {body: JSON.stringify({assetHashes, bundleSha256: createHash('sha256').update(bundle).digest('hex'), scope: 'Maintained React practice renderers, native Chrome controls/timers and unmodified integrity-bound original Canvas scripts. Controlled props and memory-only typed host; no actual audio, source-fidelity/device or full-product-runtime claim.'}), contentType: 'application/json'});});
type Id = typeof cases[number]['id'];
type Event = {generation: number; request: {type: string; cueId?: string}; status: string};
type ReviewApi = {mount(id: Id, capabilities?: boolean): void; update(props: Record<string, unknown>): void;
  events(): Event[]; snapshot(): {practiceFeedback: unknown}; unmount(): void};
async function events(page: Page) {
  return page.evaluate(() => (window as unknown as {reviewPractice: ReviewApi}).reviewPractice.events());
}
async function update(page: Page, props: Record<string, unknown>) {
  await page.evaluate(props => (window as unknown as {reviewPractice: ReviewApi}).reviewPractice.update(props), props);
  if (props.generation !== undefined) await expect(page.locator('[data-review-generation]')).toHaveAttribute('data-review-generation', String(props.generation));
}
async function mount(page: Page, id: Id, capabilities = true) {
  await page.route('**/*', route => {
    const u = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost'].includes(u.hostname)) return route.abort();
    if (u.pathname === '/review-practice') return route.fulfill({contentType: 'text/html', body:
      '<!doctype html><html><body><main id="review-renderer"></main><aside id="review-companion" data-page-interaction-companion-host="true"></aside></body></html>'});
    if (u.pathname === `/flash-assets/courses/${id}/canvas-renderer.js`) return route.fulfill({contentType: 'application/javascript', body: assets.get(id)!});
    return route.abort();
  });
  await page.goto('/review-practice'); await page.addScriptTag({content: bundle});
  await page.evaluate(({id, capabilities}) => (window as unknown as {reviewPractice: ReviewApi}).reviewPractice.mount(id, capabilities), {id, capabilities});
  const practice = page.locator('#review-companion [data-practice-phase]');
  await expect(practice).toHaveAttribute('data-current-js-controls-ready', 'true');
  await expect(practice).toHaveAttribute('data-practice-phase', 'idle');
  return practice;
}
for (const c of cases) {
  test(`${c.id} pending correct feedback uses the latest host without resetting practice`, async ({page}) => {
    const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.correct}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'right-playing');
    const before = (await events(page)).length; await update(page, {generation: 1});
    await expect(p).toHaveAttribute('data-practice-phase', 'right-playing');
    await expect(p).toHaveAttribute('data-practice-phase', c.terminal);
    const late = (await events(page)).slice(before); expect(late.length).toBeGreaterThan(0);
    expect(late.every(e => e.generation === 1)).toBe(true);
  });
  test(`${c.id} pending wrong feedback stops through the current host`, async ({page}) => {
    const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.wrong}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'wrong-playing');
    const before = (await events(page)).length; await update(page, {generation: 1});
    await expect(p).toHaveAttribute('data-practice-phase', 'wrong-awaiting-close');
    const late = (await events(page)).slice(before); expect(late).toHaveLength(1);
    expect(late[0].generation).toBe(1); expect(late[0].request.type).toBe('stop-audio');
  });
  test(`${c.id} keyboard close resets feedback through the latest host`, async ({page}) => {
    const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.wrong}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'wrong-awaiting-close');
    const close = p.locator('[data-source-instance="BtnClose"]'); await close.focus(); await page.keyboard.press('Enter');
    await expect(p).toHaveAttribute('data-practice-phase', 'wrong-closing');
    const before = (await events(page)).length; await update(page, {generation: 1});
    await expect(p).toHaveAttribute('data-practice-phase', 'idle');
    const late = (await events(page)).slice(before); expect(late.some(e => e.request.type === 'reset-practice-feedback')).toBe(true);
    expect(late.every(e => e.generation === 1)).toBe(true);
    expect(await page.evaluate(() => (window as unknown as {reviewPractice: ReviewApi}).reviewPractice.snapshot().practiceFeedback)).toBeNull();
  });
  test(`${c.id} Replay cancels pending feedback and no delayed audio leaks`, async ({page}) => {
    const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.correct}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'right-playing');
    await update(page, {replay: 1, generation: 1}); await expect(p).toHaveAttribute('data-practice-phase', 'idle');
    const before = (await events(page)).length; await page.waitForTimeout(2400);
    await expect(p).toHaveAttribute('data-practice-phase', 'idle'); expect((await events(page)).slice(before)).toEqual([]);
  });
  test(`${c.id} pause holds feedback and resume retains the current host`, async ({page}) => {
    const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.wrong}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'wrong-playing'); await update(page, {paused: true, generation: 1});
    const before = (await events(page)).length; await page.waitForTimeout(1850);
    await expect(p).toHaveAttribute('data-practice-phase', 'wrong-playing'); expect((await events(page)).slice(before)).toEqual([]);
    await update(page, {paused: false}); await expect(p).toHaveAttribute('data-practice-phase', 'wrong-awaiting-close');
    expect((await events(page)).slice(before).every(e => e.generation === 1)).toBe(true);
  });
  test(`${c.id} host capability rejection keeps answer input idle`, async ({page}) => {
    const p = await mount(page, c.id, false); await p.locator(`[data-source-instance="${c.correct}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'idle'); await expect(p.getByRole('alert')).toHaveText('The page request failed closed.');
    expect((await events(page)).filter(e => e.request.type === 'play-audio')).toEqual([]);
  });
  test(`${c.id} removing the host blocks delayed audio without restarting feedback`, async ({page}) => {
    const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.correct}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'right-playing');
    const before = (await events(page)).length; await update(page, {hostAvailable: false});
    await expect(p).toHaveAttribute('data-current-js-controls-ready', 'false');
    await expect(p).toHaveAttribute('data-practice-phase', c.terminal);
    expect((await events(page)).slice(before)).toEqual([]);
  });
  test(`${c.id} disabled early and paused answers cannot record feedback`, async ({page}) => {
    const p = await mount(page, c.id); const before = (await events(page)).length;
    await update(page, {frame: 1}); await expect(p.locator('[data-source-instance^="AnsBtn"]')).toHaveCount(0);
    await update(page, {frame: c.frame, paused: true});
    const answer = p.locator(`[data-source-instance="${c.correct}"]`); await expect(answer).toBeDisabled();
    // Explicit synthetic queued activation exercises the callback guard as well as native disabling.
    await answer.dispatchEvent('click'); await expect(p).toHaveAttribute('data-practice-phase', 'idle');
    expect((await events(page)).slice(before)).toEqual([]);
  });
  test(`${c.id} Replay reset occurs once and unrelated committed props preserve an unfinished attempt`, async ({page}) => {
    const p = await mount(page, c.id);
    const resets = () => events(page).then(rows => rows.filter(e => e.request.type === 'reset-practice-feedback').length);
    await expect.poll(resets).toBe(1);
    await p.locator(`[data-source-instance="${c.wrong}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'wrong-playing');
    await update(page, {generation: 1, seed: 4, uiLanguage: 'es', paused: true});
    await expect(p).toHaveAttribute('data-audio-route', 'host-es-or-muted');
    await page.waitForTimeout(1800); await expect(p).toHaveAttribute('data-practice-phase', 'wrong-playing');
    expect(await resets()).toBe(1);
    await update(page, {replay: 1}); await expect(p).toHaveAttribute('data-practice-phase', 'idle');
    await expect.poll(resets).toBe(2);
    await update(page, {paused: false, uiLanguage: 'en'}); await expect(p).toHaveAttribute('data-audio-route', 'embedded-en');
    await expect(p.locator(`[data-source-instance="${c.correct}"]`)).toBeEnabled(); expect(await resets()).toBe(2);
  });
  test(`${c.id} unmount cancels pending callbacks`, async ({page}) => {
    const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.correct}"]`).click();
    await expect(p).toHaveAttribute('data-practice-phase', 'right-playing'); const before = (await events(page)).length;
    await page.evaluate(() => (window as unknown as {reviewPractice: ReviewApi}).reviewPractice.unmount());
    await expect(p).toHaveCount(0); await page.waitForTimeout(2400); expect((await events(page)).slice(before)).toEqual([]);
  });
}
for (const c of cases.filter(c => c.terminal === 'right-continuing')) {
  for (const change of [{audioEnabled: false}, {uiLanguage: 'es'}]) {
    test(`${c.id === 'course-g04-l10-in-008' ? 'IN008' : c.id} correct feedback cannot start English continuation after ${JSON.stringify(change)}`, async ({page}) => {
      const p = await mount(page, c.id); await p.locator(`[data-source-instance="${c.correct}"]`).click();
      await expect(p).toHaveAttribute('data-practice-phase', 'right-playing'); const before = (await events(page)).length;
      await update(page, change); await expect(p).toHaveAttribute('data-audio-route', 'host-es-or-muted');
      await expect(p).toHaveAttribute('data-practice-phase', 'right-continuing');
      expect((await events(page)).slice(before).filter(e => e.request.type === 'play-audio')).toEqual([]);
    });
  }
}
