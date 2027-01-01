import {expect, test, type Page} from '@playwright/test';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root = fileURLToPath(new URL('../../../', import.meta.url));
const require = createRequire(import.meta.url);
const {buildSync} = createRequire(require.resolve('tsx/package.json'))('esbuild');
const bundle: string = buildSync({entryPoints: [fileURLToPath(new URL('./fixtures/g5-feedback-continuity.tsx', import.meta.url))],
  bundle: true, write: false, format: 'iife', platform: 'browser', define: {'process.env.NODE_ENV': '"production"'}}).outputFiles[0].text;
const sha = (bytes: Uint8Array | string) => createHash('sha256').update(bytes).digest('hex');
const served = new Map<string, string>();
const inputs = ['packages/demos/src/modules/course-g05-l04-vb-004.tsx', 'packages/demos/src/timelines/course-g05-l04-vb-004.ts',
  'packages/demos/src/timelines/course-g05-l04-vb-004-integers-drag-interaction.ts', 'packages/demos/src/source-static-canvas-candidate.tsx'];
type ReviewApi = {mount(): void; update(props: Record<string, unknown>): void};
async function update(page: Page, props: Record<string, unknown>) {
  await page.evaluate(props => (window as unknown as {reviewG5: ReviewApi}).reviewG5.update(props), props);
}
async function fixture(page: Page, mobile: boolean) {
  served.clear(); await page.setViewportSize(mobile ? {width: 390, height: 844} : {width: 1280, height: 900});
  await page.route('**/*', async route => {
    const u = new URL(route.request().url());
    if (u.hostname !== '127.0.0.1') return route.abort();
    if (u.pathname === '/review-g5') return route.fulfill({contentType: 'text/html', body:
      '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="review-g5"></main></body></html>'});
    if (u.pathname.startsWith('/flash-assets/courses/course-g05-l04-vb-004/') && /\.(js|png|svg)$/.test(u.pathname)) {
      const bytes = await readFile(root + 'apps/web/public' + u.pathname); served.set(u.pathname, sha(bytes));
      return route.fulfill({body: bytes, contentType: u.pathname.endsWith('.js') ? 'application/javascript' : u.pathname.endsWith('.png') ? 'image/png' : 'image/svg+xml'});
    }
    return route.abort();
  });
  await page.goto('/review-g5'); await page.addScriptTag({content: bundle});
  await page.evaluate(() => (window as unknown as {reviewG5: ReviewApi}).reviewG5.mount());
  const a = page.locator(mobile ? '.course-g05-l04-vb004-mobile-surface' : '.course-g05-l04-vb004-stage-surface');
  await expect(a).toBeVisible(); await expect(a).toHaveAttribute('data-current-js-controls-ready', 'true');
  return {a, card: a.locator(`[${mobile ? 'data-mobile-source-card' : 'data-source-card'}="Src_1"]`),
    wrong: a.locator(`[${mobile ? 'data-mobile-source-target' : 'data-source-target'}="Mc_Tar_2"]`),
    correct: a.locator(`[${mobile ? 'data-mobile-source-target' : 'data-source-target'}="Mc_Tar_1"]`)};
}
for (const mobile of [false, true]) {
  test(`G5 L4 VB004 ${mobile ? 'narrow' : 'stage'} locale/Pause changes retain unfinished feedback and Replay resets once`, async ({page}) => {
    const {a, card, wrong, correct} = await fixture(page, mobile);
    await card.press('Enter'); await wrong.press('Enter');
    const feedback = a.locator('[data-feedback-sequence]'); await expect(feedback).toHaveAttribute('data-feedback-sequence', '1');
    await update(page, {uiLanguage: 'es', paused: true}); await expect(page.locator('[data-review-language]')).toHaveAttribute('data-review-language', 'es');
    await expect(card).toHaveAttribute('aria-pressed', 'false'); await expect(card).toBeDisabled(); await expect(correct).toBeDisabled();
    await expect(feedback).toHaveAttribute('data-feedback-sequence', '1');
    await correct.dispatchEvent('click'); await expect(feedback).toHaveAttribute('data-feedback-sequence', '1');
    await update(page, {paused: false}); await expect(card).toBeEnabled(); await card.press('Enter');
    // The source-backed reducer clears displayed feedback on a new selection,
    // while retaining the attempt sequence (the next classified answer is #2).
    await expect(card).toHaveAttribute('aria-pressed', 'true'); await expect(feedback).toHaveAttribute('data-feedback-sequence', '0');
    await expect(correct).toBeEnabled(); await correct.press('Enter');
    await expect(feedback).toHaveAttribute('data-feedback-sequence', '2');
    await update(page, {uiLanguage: 'en'}); await expect(page.locator('[data-review-language]')).toHaveAttribute('data-review-language', 'en');
    await expect(feedback).toHaveAttribute('data-feedback-sequence', '2');
    await update(page, {replay: 1}); await expect(feedback).toHaveAttribute('data-feedback-sequence', '0');
    await expect(card).toBeEnabled(); await expect(card).toHaveAttribute('aria-pressed', 'false');
    await expect(correct).toBeDisabled(); await expect(a.locator('[data-interaction-status]')).toHaveAttribute('data-interaction-status', 'ready');
  });
  test(`G5 L4 VB004 ${mobile ? 'narrow' : 'stage'} capture/domain interruption cancels feedback focus and restores a clean attempt`, async ({page}) => {
    const {a, card, wrong} = await fixture(page, mobile); await card.press('Enter'); await wrong.press('Enter');
    await expect(a.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence', '1');
    await page.locator('#review-outside-focus').focus();
    await update(page, {entryStateSha256: 'a'.repeat(64)}); await expect(a).toHaveCount(0);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page.locator('#review-outside-focus')).toBeFocused();
    await update(page, {entryStateSha256: undefined, frameDomain: 'root'}); await expect(a).toHaveCount(0);
    await update(page, {frameDomain: 'sprite-71'}); await expect(a).toBeVisible();
    await expect(a).toHaveAttribute('data-current-js-controls-ready', 'true');
    await expect(a.locator('[data-feedback-sequence]')).toHaveAttribute('data-feedback-sequence', '0');
    await expect(card).toHaveAttribute('aria-pressed', 'false');
  });
}
test.afterEach(async ({}, info) => {
  await info.attach('g5-feedback-inputs', {body: JSON.stringify({sha256: Object.fromEntries(await Promise.all(inputs.map(async n => [n, sha(await readFile(root + n))]))),
    servedAssetSha256: Object.fromEntries(served), bundleSha256: sha(bundle), scope: 'Current maintained G5L4VB004 React UI, original integrity-bound Canvas script/assets, native keyboard and viewport emulation plus explicit synthetic blocked click. Controlled UI props and source eligibility boundaries; no physical touch/listening, full product/remote, source fidelity/publication or Owner claim.'}), contentType: 'application/json'});
});
