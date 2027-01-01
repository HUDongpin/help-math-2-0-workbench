import {expect, test, type Page} from '@playwright/test';

// These tests exercise current-JavaScript element ownership with controlled
// play promises. They do not establish listening or source-audio acceptance.
type AudioRecord = {id: number; paused: boolean; plays: number; pauses: number};
type AudioHarness = {
  deferNext(): void;
  rejectPending(): void;
  snapshot(): AudioRecord[];
};

async function installAudioHarness(page: Page) {
  await page.addInitScript(() => {
    const records: DeferredAudio[] = [];
    const pending: Array<(error: unknown) => void> = [];
    let defer = false;
    class DeferredAudio extends EventTarget {
      currentTime = 0;
      volume = 1;
      paused = true;
      plays = 0;
      pauses = 0;
      id: number;
      constructor(readonly src: string) {super(); this.id = records.length + 1; records.push(this);}
      pause() {this.paused = true; this.pauses += 1;}
      play() {
        this.paused = false;
        this.plays += 1;
        if (!defer) return Promise.resolve();
        defer = false;
        return new Promise<void>((_resolve, reject) => pending.push(reject));
      }
    }
    Object.defineProperty(window, 'Audio', {configurable: true, value: DeferredAudio});
    Object.defineProperty(window, '__audioLifecycleHarness', {value: {
      deferNext() {defer = true;},
      rejectPending() {
        const reject = pending.shift();
        if (!reject) throw new Error('No pending Audio play');
        reject(new DOMException('Interrupted play', 'AbortError'));
      },
      snapshot() {return records.map(({id, paused, plays, pauses}) => ({id, paused, plays, pauses}));},
    }});
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (!['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.abort();
    if (url.pathname === '/api/learning-events' || url.pathname.startsWith('/_vercel/insights/')) {
      return route.fulfill({status: 204});
    }
    return route.continue();
  });
}

function harness(page: Page, action: 'deferNext' | 'rejectPending' | 'snapshot') {
  return page.evaluate(action => (window as typeof window & {
    __audioLifecycleHarness: AudioHarness;
  }).__audioLifecycleHarness[action](), action);
}

async function rejectAndFlush(page: Page) {
  await harness(page, 'rejectPending');
  // Flush the rejected promise and React's browser commit before asserting
  // that state did not change; an immediate negative assertion would race it.
  await page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  ));
}

test.beforeEach(async ({page}) => {
  await installAudioHarness(page);
  await page.goto('/courses/4/3');
  await page.getByRole('button', {name: 'Final Quiz', exact: true}).click();
  await page.getByRole('button', {name: 'Next page', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Read question in English', exact: true})).toBeEnabled();
});

test('an old initial-play rejection cannot clear resumed reading or disable Stop', async ({page}) => {
  await harness(page, 'deferNext');
  await page.getByRole('button', {name: 'Read question in English', exact: true}).click();
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await rejectAndFlush(page);
  const stop = page.getByRole('button', {name: 'Stop question in English', exact: true});
  await expect(stop).toHaveAttribute('aria-pressed', 'true');
  expect(await harness(page, 'snapshot')).toEqual([{id: 1, paused: false, plays: 2, pauses: 1}]);
  await stop.click();
  expect(await harness(page, 'snapshot')).toEqual([{id: 1, paused: true, plays: 2, pauses: 2}]);
});

test('an old resume-play rejection cannot stop a subsequent successful resume', async ({page}) => {
  await page.getByRole('button', {name: 'Read question in English', exact: true}).click();
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await harness(page, 'deferNext');
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await rejectAndFlush(page);
  await expect(page.getByRole('button', {name: 'Stop question in English', exact: true}))
    .toHaveAttribute('aria-pressed', 'true');
  expect(await harness(page, 'snapshot')).toEqual([{id: 1, paused: false, plays: 3, pauses: 2}]);
  await page.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Read question in English', exact: true}))
    .toHaveAttribute('aria-pressed', 'false');
  expect(await harness(page, 'snapshot')).toEqual([{id: 1, paused: true, plays: 3, pauses: 3}]);
});

test('a current resume failure still stops reading and permits a fresh play', async ({page}) => {
  await page.getByRole('button', {name: 'Read question in English', exact: true}).click();
  await page.getByRole('button', {name: 'Pause animation', exact: true}).click();
  await harness(page, 'deferNext');
  await page.getByRole('button', {name: 'Play animation', exact: true}).click();
  await rejectAndFlush(page);
  const read = page.getByRole('button', {name: 'Read question in English', exact: true});
  await expect(read).toHaveAttribute('aria-pressed', 'false');
  expect(await harness(page, 'snapshot')).toEqual([{id: 1, paused: true, plays: 2, pauses: 2}]);
  await read.click();
  await expect(page.getByRole('button', {name: 'Stop question in English', exact: true}))
    .toHaveAttribute('aria-pressed', 'true');
  expect(await harness(page, 'snapshot')).toEqual([
    {id: 1, paused: true, plays: 2, pauses: 2},
    {id: 2, paused: false, plays: 1, pauses: 0},
  ]);
});
