import {expect, test, type Page} from '@playwright/test';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

// Mount the real runtime, including its seek effect and completion callback.
// Only the module catalog/rendering is replaced: these tests need no server,
// lesson assets, audio, provider authentication or source-archive access.
let bundle: string;
test.beforeAll(async () => {
  const web = fileURLToPath(new URL('..', import.meta.url));
  const result = await build({
    absWorkingDir: web, bundle: true, write: false, format: 'iife',
    jsx: 'automatic', define: {'process.env.NODE_ENV': '"development"'},
    stdin: {resolveDir: web, loader: 'tsx', contents: `
      import {createRoot} from 'react-dom/client';
      import {flushSync} from 'react-dom';
      import {AnimationRuntime} from './components/animation-runtime';
      const root = createRoot(document.getElementById('root'));
      let props = {animationId: 'once', moduleKey: 'once', query: {}, paused: true,
        audioEnabled: false, labels: {replay: 'Replay', reduced: 'Reduced',
          prototype: 'Test', unavailable: 'Unavailable', loading: 'Loading'}};
      window.reports = 0;
      window.renderRuntime = (patch) => {
        props = {...props, ...patch};
        flushSync(() => root.render(<AnimationRuntime {...props}
          onPlaybackComplete={() => {
            window.reports++;
            localStorage.setItem('completed', props.animationId);
          }} />));
      };
      window.renderRuntime({});
    `},
    plugins: [{name: 'completion-fixtures', setup(builder) {
      builder.onResolve({filter: /^@helpmath\/demos\/(animation-registry|prototype-manifest)$/},
        ({path}) => ({path, namespace: 'fixture'}));
      builder.onLoad({filter: /.*/, namespace: 'fixture'}, ({path}) => ({
        loader: 'tsx', resolveDir: web,
        contents: path.endsWith('prototype-manifest')
          ? 'export const matchPrototype = () => undefined;'
          : `export async function loadAnimationModule(key) {
              const frameCount = key === 'loop' ? 24 : 193;
              return {key, movie: {stage: {width: 800, height: 600}, fps: 12,
                frameCount, durationMs: frameCount * 1000 / 12},
                playbackMode: key === 'loop' ? 'loop' : 'once',
                playbackEndFrame: frameCount, audioCues: [], scenarios: [],
                completionMode: key === 'activity' ? 'activity' : 'timeline',
                transport: {mode: 'visual-frame-inspector', frameDomains: ['root'], stepFrames: 1},
                getFrameState: (frame) => ({frame}),
                Renderer: ({onActivityComplete}) => <button onClick={onActivityComplete}>Answer</button>};
            }`,
      }));
    }}],
  });
  bundle = result.outputFiles[0].text;
});

async function render(page: Page, patch: Record<string, unknown>) {
  await page.evaluate((patch) => (window as unknown as {renderRuntime: (patch: Record<string, unknown>) => void}).renderRuntime(patch), patch);
}
const stage = (page: Page) => page.locator('.runtime-stage');
const complete = (page: Page) => page.locator('[data-runtime-playback-complete]');
async function reports(page: Page, count: number) {
  await expect.poll(() => page.evaluate(() => (window as unknown as {reports: number}).reports)).toBe(count);
}
async function seek(page: Page, frame: number, requestId = 1) {
  await render(page, {paused: true, seekRequest: {frame, requestId}});
  await expect(stage(page)).toHaveAttribute('data-flash-frame', String(frame));
}

test.beforeEach(async ({page}) => {
  await page.route('http://completion.test/', (route) => route.fulfill({
    contentType: 'text/html', body: '<div id="root"></div>',
  }));
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('http://completion.test/');
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await page.addScriptTag({content: bundle});
  await expect(stage(page)).toHaveAttribute('data-flash-frame', '1');
});

test('inspection of the final frame cannot complete or persist a page', async ({page}) => {
  await seek(page, 193);
  await expect(complete(page)).toHaveAttribute('data-runtime-playback-complete', 'false');
  await reports(page, 0);
  expect(await page.evaluate(() => localStorage.getItem('completed'))).toBeNull();
});

test('resume after inspection stays unearned; Replay restores natural completion', async ({page}) => {
  await seek(page, 193);
  await render(page, {paused: false, seekRequest: null});
  await page.clock.runFor(20_000);
  await reports(page, 0);
  await expect(complete(page)).toHaveAttribute('data-runtime-playback-complete', 'false');
  expect(await page.evaluate(() => localStorage.getItem('completed'))).toBeNull();
  await page.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(stage(page)).toHaveAttribute('data-flash-frame', '1');
  await page.clock.runFor(16_100);
  await reports(page, 1);
  expect(await page.evaluate(() => localStorage.getItem('completed'))).toBe('once');
});

test('partial and repeated inspection cannot earn completion at a later endpoint', async ({page}) => {
  await seek(page, 100);
  await render(page, {paused: false});
  await page.clock.runFor(2000);
  await seek(page, 180, 2);
  await render(page, {paused: false, seekRequest: null});
  await page.clock.runFor(2000);
  await expect(stage(page)).toHaveAttribute('data-flash-frame', '193');
  await reports(page, 0);
});

test('ordinary pause/resume earns once; later inspection preserves earned completion', async ({page}) => {
  await render(page, {paused: false});
  await page.clock.runFor(1000);
  await render(page, {paused: true});
  const frame = await stage(page).getAttribute('data-flash-frame');
  await page.clock.runFor(30_000);
  await expect(stage(page)).toHaveAttribute('data-flash-frame', frame!);
  await reports(page, 0);
  await render(page, {paused: false});
  await page.clock.runFor(15_100);
  await reports(page, 1);
  await seek(page, 1);
  await expect(complete(page)).toHaveAttribute('data-runtime-playback-complete', 'true');
  await render(page, {paused: false, seekRequest: null});
  await page.clock.runFor(20_000);
  await reports(page, 1);
});

test('page identity and Replay clear inspection; loops complete across delayed frames', async ({page}) => {
  await seek(page, 193);
  await render(page, {moduleKey: 'loop', animationId: 'loop', seekRequest: null});
  await expect(stage(page)).toHaveAttribute('data-animation-module', 'loop');
  await render(page, {paused: false});
  await page.clock.fastForward(10_000);
  await reports(page, 1);
  await seek(page, 1, 2);
  await expect(complete(page)).toHaveAttribute('data-runtime-playback-complete', 'true');
  await page.getByRole('button', {name: 'Replay', exact: true}).click();
  await expect(complete(page)).toHaveAttribute('data-runtime-playback-complete', 'false');
  await render(page, {paused: false, seekRequest: null});
  await page.clock.fastForward(10_000);
  await reports(page, 2);
});

test('resuming an inspected loop cannot earn credit on later cycles', async ({page}) => {
  await render(page, {moduleKey: 'loop', animationId: 'loop'});
  await expect(stage(page)).toHaveAttribute('data-animation-module', 'loop');
  await seek(page, 24);
  await render(page, {paused: false, seekRequest: null});
  await page.clock.fastForward(10_000);
  await reports(page, 0);
  await render(page, {paused: true});
  await expect(complete(page)).toHaveAttribute('data-runtime-playback-complete', 'false');
});

test('inspection does not replace activity success or reduced-motion completion', async ({page}) => {
  await render(page, {moduleKey: 'activity', animationId: 'activity'});
  await expect(stage(page)).toHaveAttribute('data-animation-module', 'activity');
  await seek(page, 193);
  await render(page, {paused: false, seekRequest: null});
  await page.clock.runFor(20_000);
  await reports(page, 0);
  await page.getByRole('button', {name: 'Answer', exact: true}).click();
  await reports(page, 1);
  await page.emulateMedia({reducedMotion: 'reduce'});
  await render(page, {moduleKey: 'reduced', animationId: 'reduced'});
  await reports(page, 2);
});
