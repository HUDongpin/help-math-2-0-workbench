import {expect, test, type Page} from '@playwright/test';

declare global {
  interface Window {reviewTs008FocusQueue: {hold: boolean; held: Map<number, FrameRequestCallback>; release: () => void};}
}

test.beforeEach(async ({context}) => {
  await context.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    let id = -1;
    const held = new Map<number, FrameRequestCallback>();
    const queue = {hold: false, held, release: () => {
      const callbacks = [...held.values()]; held.clear(); queue.hold = false;
      for (const callback of callbacks) callback(performance.now());
    }};
    window.reviewTs008FocusQueue = queue;
    window.requestAnimationFrame = callback => {
      if (queue.hold && /\.focus\(/.test(String(callback))) {
        const key = id--; held.set(key, callback); return key;
      }
      return request(callback);
    };
    window.cancelAnimationFrame = key => {if (held.delete(key)) return; cancel(key);};
  });
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname.startsWith('/_vercel/insights/')) return route.fulfill({status: 204});
    if (url.pathname === '/api/learning-events') return route.fulfill({status: 429,
      headers: {'Retry-After': '60'}, body: '{"ok":false}'});
    return route.continue();
  });
});

async function selectTs008(page: Page) {
  await page.goto('/courses/4/3');
  const player = page.locator('[data-lesson-player][data-hydrated="true"]');
  await expect(player).toBeVisible();
  const target = player.locator('button[data-animation-id="course-g04-l03-ts-008"]').first();
  if (!await target.isVisible()) await page.getByRole('button', {name: 'All pages', exact: true}).first().click();
  await target.click();
  const renderer = page.locator('[data-current-js-functional-entry="sprite-350:328:source-static-frame:en"]');
  await expect(renderer).toHaveAttribute('data-current-js-controls-ready', 'true');
  return renderer;
}
async function settleFrames(page: Page) {
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
}

for (const direction of ['desktop-to-mobile', 'mobile-to-desktop'] as const) {
  test(`G4 L3 TS008 responsive callback preserves host focus: ${direction}`, async ({page}, info) => {
    const toMobile = direction === 'desktop-to-mobile';
    await page.setViewportSize(toMobile ? {width: 1280, height: 900} : {width: 390, height: 844});
    await selectTs008(page);
    await settleFrames(page);
    const replay = page.getByRole('button', {name: 'Replay', exact: true}).first();
    await replay.focus();
    await expect(replay).toBeFocused();
    await page.setViewportSize(toMobile ? {width: 390, height: 844} : {width: 1280, height: 900});
    await settleFrames(page);
    await info.attach('responsive-focus-observation', {body: await page.evaluate(() => JSON.stringify({
      activeTag: document.activeElement?.tagName,
      activeText: document.activeElement?.textContent,
      activeControl: (document.activeElement as HTMLElement | null)?.dataset.ts008FocusControl,
    })), contentType: 'application/json'});
    await expect(replay).toBeFocused();
  });
}

async function holdFocus(page: Page) {
  await settleFrames(page);
  await page.evaluate(() => {window.reviewTs008FocusQueue.hold = true;});
}
async function expectQueued(page: Page) {
  await expect.poll(() => page.evaluate(() => window.reviewTs008FocusQueue.held.size)).toBeGreaterThan(0);
}
async function releaseFocus(page: Page) {
  await page.evaluate(() => window.reviewTs008FocusQueue.release());
}

test('G4 L3 TS008 queued walkthrough focus respects a newer host choice', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs008(page); await holdFocus(page);
  await page.locator('[data-ts008-focus-control="walkthrough-step-1"]:visible').press('Enter');
  await expectQueued(page);
  const replay = page.getByRole('button',{name:'Replay',exact:true}).first();
  await replay.focus(); await releaseFocus(page);
  await expect(replay).toBeFocused();
  await expect(page.locator('[data-ts008-focus-control="walkthrough-step-2"]:visible')).toBeEnabled();
});

test('G4 L3 TS008 normal walkthrough transition still focuses the next enabled control', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs008(page);
  await page.locator('[data-ts008-focus-control="walkthrough-step-1"]:visible').press('Enter');
  await expect(page.locator('[data-ts008-focus-control="walkthrough-step-2"]:visible')).toBeFocused();
});

test('G4 L3 TS008 queued responsive migration respects a newer host choice', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs008(page);
  const reveal = page.locator('[data-ts008-focus-control="walkthrough-step-1"]:visible');
  await reveal.focus(); await holdFocus(page);
  await page.setViewportSize({width:1280,height:900}); await expectQueued(page);
  const replay = page.getByRole('button',{name:'Replay',exact:true}).first();
  await replay.focus(); await releaseFocus(page);
  await expect(replay).toBeFocused();
});

test('G4 L3 TS008 queued responsive migration stays harmless after page exit', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs008(page);
  await page.locator('[data-ts008-focus-control="walkthrough-step-1"]:visible').focus();
  await holdFocus(page);
  await page.setViewportSize({width:1280,height:900}); await expectQueued(page);
  const other = page.locator('button[data-animation-id="course-g04-l03-in-004"]').first();
  if (!await other.isVisible()) await page.getByRole('button',{name:'All pages',exact:true}).first().click();
  await other.click();
  const replay = page.getByRole('button',{name:'Replay',exact:true}).first();
  await replay.focus(); await releaseFocus(page);
  await expect(replay).toBeFocused();
  await expect(page.locator('[data-current-js-functional-entry="sprite-350:328:source-static-frame:en"]')).toHaveCount(0);
});

async function selectTs007(page: Page) {
  await page.goto('/courses/4/3');
  const player = page.locator('[data-lesson-player][data-hydrated="true"]');
  await expect(player).toBeVisible();
  const target = player.locator('button[data-animation-id="course-g04-l03-ts-007"]').first();
  if (!await target.isVisible()) await page.getByRole('button', {name: 'All pages', exact: true}).first().click();
  await target.click();
  const renderer = page.locator('[data-current-js-functional-entry="sprite-441:235:source-static-frame:en"]');
  await expect(page.locator('.course-g04-l03-ts-007-mobile-controls')).toHaveAttribute('data-source-canvas-status', 'ready');
  await expect(page.locator('[data-ts007-focus-control="walkthrough-continue"]:visible')).toBeEnabled();
  return renderer;
}
for (const direction of ['desktop-to-mobile', 'mobile-to-desktop'] as const) {
  test(`G4 L3 TS007 responsive callback preserves host focus: ${direction}`, async ({page}, info) => {
    const toMobile = direction === 'desktop-to-mobile';
    await page.setViewportSize(toMobile ? {width: 1280, height: 900} : {width: 390, height: 844});
    await selectTs007(page);
    await settleFrames(page);
    const replay = page.getByRole('button', {name: 'Replay', exact: true}).first();
    await replay.focus();
    await expect(replay).toBeFocused();
    await page.setViewportSize(toMobile ? {width: 390, height: 844} : {width: 1280, height: 900});
    await settleFrames(page);
    await info.attach('responsive-focus-observation', {body: await page.evaluate(() => JSON.stringify({
      activeTag: document.activeElement?.tagName,
      activeText: document.activeElement?.textContent,
      activeControl: (document.activeElement as HTMLElement | null)?.dataset.ts007FocusControl,
    })), contentType: 'application/json'});
    await expect(replay).toBeFocused();
  });
}

test('G4 L3 TS007 queued walkthrough focus respects a newer host choice', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs007(page);
  for(let step=0;step<3;step++)await page.locator('[data-ts007-focus-control="walkthrough-continue"]:visible').press('Enter');
  await holdFocus(page);
  await page.locator('[data-ts007-focus-control="walkthrough-continue"]:visible').press('Enter');
  await expectQueued(page);
  const replay = page.getByRole('button',{name:'Replay',exact:true}).first();
  await replay.focus(); await releaseFocus(page);
  await expect(replay).toBeFocused();
  await expect(page.locator('[data-ts007-focus-control="choice-A"]:visible')).toBeEnabled();
});

test('G4 L3 TS007 normal walkthrough transition still focuses the next enabled control', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs007(page);
  for(let step=0;step<4;step++)await page.locator('[data-ts007-focus-control="walkthrough-continue"]:visible').press('Enter');
  await expect(page.locator('[data-ts007-focus-control="choice-A"]:visible')).toBeFocused();
});

test('G4 L3 TS007 queued responsive migration respects a newer host choice', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs007(page);
  const reveal = page.locator('[data-ts007-focus-control="walkthrough-continue"]:visible');
  await reveal.focus(); await holdFocus(page);
  await page.setViewportSize({width:1280,height:900}); await expectQueued(page);
  const replay = page.getByRole('button',{name:'Replay',exact:true}).first();
  await replay.focus(); await releaseFocus(page);
  await expect(replay).toBeFocused();
});

test('G4 L3 TS007 queued responsive migration stays harmless after page exit', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await selectTs007(page);
  await page.locator('[data-ts007-focus-control="walkthrough-continue"]:visible').focus();
  await holdFocus(page);
  await page.setViewportSize({width:1280,height:900}); await expectQueued(page);
  const other = page.locator('button[data-animation-id="course-g04-l03-in-004"]').first();
  if (!await other.isVisible()) await page.getByRole('button',{name:'All pages',exact:true}).first().click();
  await other.click();
  const replay = page.getByRole('button',{name:'Replay',exact:true}).first();
  await replay.focus(); await releaseFocus(page);
  await expect(replay).toBeFocused();
  await expect(page.locator('[data-current-js-functional-entry="sprite-441:235:source-static-frame:en"]')).toHaveCount(0);
});
