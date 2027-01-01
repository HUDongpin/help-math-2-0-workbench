import {test as base, expect} from '@playwright/test';
import {startWorkbenchRuffleFixture} from './fixtures/workbench-ruffle-server';

const test = base.extend<{fixtureOrigin: string}>({fixtureOrigin: async ({}, provideOrigin) => {
  const fixture = await startWorkbenchRuffleFixture();
  try {await provideOrigin(fixture.origin);} finally {await fixture.close();}
}});
test.beforeEach(async ({context}) => context.route('**/*', route => {
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(new URL(route.request().url()).hostname)) return route.abort();
  return route.continue();
}));
const readyScript = `window.__ruffleLoads=[];window.RufflePlayer={newest:()=>({createPlayer:()=>{
 const player=document.createElement('div');player.dataset.fixturePlayer='true';
 player.ruffle=()=>({load:async url=>{window.__ruffleLoads.push(url);}});return player;
}})};`;

test('workbench concurrent players share one pending script and keep separate hosts', async ({page, fixtureOrigin}) => {
  let requests = 0;
  let release!: () => void;
  const held = new Promise<void>(resolve => {release = resolve;});
  await page.route('**/ruffle/ruffle.js', async route => {
    requests += 1;await held;
    await route.fulfill({contentType: 'application/javascript', body: readyScript});
  });
  await page.goto(fixtureOrigin, {waitUntil: 'domcontentloaded'});
  await page.getByRole('button', {name: 'Show second player', exact: true}).click();
  await expect(page.locator('.ruffle-stage[aria-busy="true"]')).toHaveCount(2);
  release();await expect(page.locator('[data-fixture-player]')).toHaveCount(2);
  await expect(page.locator('.ruffle-stage[aria-busy="false"]')).toHaveCount(2);
  expect(requests).toBe(1);
});

test('workbench loader retries a failed script on the next mount', async ({page, fixtureOrigin}) => {
  let requests = 0;
  await page.route('**/ruffle/ruffle.js', route => ++requests === 1 ? route.abort() : route.fulfill({contentType: 'application/javascript', body: readyScript}));
  await page.goto(fixtureOrigin);await expect(page.locator('.ruffle-status-error')).toBeVisible();
  await page.getByRole('button', {name: 'Remount player', exact: true}).click();
  await expect(page.locator('.ruffle-stage')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('[data-fixture-player]')).toHaveCount(1);expect(requests).toBe(2);
});

test('workbench loader rejects a script without its required API and permits retry', async ({page, fixtureOrigin}) => {
  let requests = 0;
  await page.route('**/ruffle/ruffle.js', route => route.fulfill({contentType: 'application/javascript', body: ++requests === 1 ? 'window.fixtureScriptLoaded=true;' : readyScript}));
  await page.goto(fixtureOrigin);await expect(page.locator('.ruffle-status-error')).toBeVisible();
  await page.getByRole('button', {name: 'Remount player', exact: true}).click();
  await expect(page.locator('.ruffle-stage')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('[data-fixture-player]')).toHaveCount(1);expect(requests).toBe(2);
});

test('workbench changing source resets loading and ignores an interrupted player rejection', async ({page, fixtureOrigin}) => {
  await page.addInitScript(() => {
    const pending: Array<{resolve: () => void; reject: (error: Error) => void}> = [];
    Object.assign(window, {fixturePending: pending, RufflePlayer: {newest: () => ({createPlayer: () => {
      const player = document.createElement('div');player.dataset.fixturePlayer = 'true';
      Object.assign(player, {ruffle: () => ({load: (url: string) => url.endsWith('b.swf') ?
        new Promise<void>((resolve, reject) => pending.push({resolve, reject})) : Promise.resolve()})});
      return player;
    }})}});
  });
  await page.goto(fixtureOrigin);await expect(page.locator('.ruffle-stage')).toHaveAttribute('aria-busy', 'false');
  await page.getByRole('button', {name: 'Load B', exact: true}).click();
  await expect(page.locator('.ruffle-stage')).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByText('Loading original Flash animation...', {exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Load A', exact: true}).click();
  await expect(page.locator('.ruffle-stage')).toHaveAttribute('aria-busy', 'false');
  await page.evaluate(() => (window as unknown as {fixturePending: Array<{reject: (error: Error) => void}>}).fixturePending[0].reject(new Error('isolated late failure')));
  await expect(page.locator('.ruffle-status-error')).toHaveCount(0);await expect(page.locator('[data-fixture-player]')).toHaveCount(1);
});
