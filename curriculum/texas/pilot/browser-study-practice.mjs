// Practice and clear only in a new, ephemeral learner context on loopback.
// No saved profiles, injected answers, clock changes or direct storage writes.
import assert from 'node:assert/strict';
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright';

const {values: {origin, out}} = parseArgs({options: {origin: {type: 'string'}, out: {type: 'string'}}});
assert(origin && out, 'Use --origin http://127.0.0.1:4391 --out <folder>');
const host = new URL(origin);
assert(host.origin === origin && host.protocol === 'http:' && host.hostname === '127.0.0.1');
const read = name => JSON.parse(readFileSync(join(import.meta.dirname, name), 'utf8'));
const pilot = read('runtime.json');
const step = pilot.topics.flatMap(t => t.steps).find(s => s.codes[0] === '4.5C');
const titles = read('lesson-titles.json')['4.5C'];
const key = read('expected-answers.json')['4.5C'];
const answers = [...(key.practice + key.check)].map(letter => 'ABC'.indexOf(letter));
assert.deepEqual(answers, step.questions.map(q => q.answer));
const unit = '/texas/grade-4/unit-07', lesson = unit + '/lesson-01';
const checkURL = origin + '/api/texas/check';
const report = {started: new Date().toISOString(), lesson, revision: step.revision,
  checks: [], playback: [], grading: [], issues: [], passed: false};
mkdirSync(out, {recursive: true});

const browser = await chromium.launch();
const context = await browser.newContext({serviceWorkers: 'block', reducedMotion: 'reduce',
  viewport: {width: 1366, height: 900}, locale: 'en-US'});
const page = await context.newPage();
page.setDefaultTimeout(30000);
const at = selector => page.locator(selector);
const next = at('button[data-lesson-nav="action-next"]:visible');
const stage = at('[data-texas-stage="4.5C"]');
const shot = name => page.screenshot({path: join(out, name + '.png'), fullPage: true});
const mark = result => {report.checks.push(result); console.log(result);};
const issue = message => report.issues.push(String(message).slice(0, 260));
let posts = 0;
await context.route('**/*', route => {
  const request = route.request(), url = new URL(request.url());
  if (url.origin !== origin || url.searchParams.get('role') === 'teacher') return route.abort();
  if (request.method() === 'POST' && request.url() === checkURL) {
    const input = request.postDataJSON();
    if (input.step !== step.id || input.revision !== step.revision ||
        ![...step.questions, step.retest].some(q => q.id === input.question)) return route.abort();
    posts++;
    return route.continue();
  }
  if (['GET', 'HEAD'].includes(request.method()) && !url.pathname.startsWith('/api/')) return route.continue();
  return route.abort();
});
page.on('pageerror', issue);
page.on('console', e => {if (e.type() === 'error') issue(e.text());});
page.on('response', response => {
  if (response.status() >= 400) issue(response.status() + ' ' + new URL(response.url()).pathname);
});

// Sample a copy of the element's signal. Do not alter its volume, position or speed.
await page.addInitScript(() => {
  let context;
  const observations = new WeakMap();
  window.studyPlayback = observations;
  document.addEventListener('pointerdown', () => {
    if (!document.querySelector('[data-texas-audio]')) return;
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume();
  }, true);
  document.addEventListener('playing', event => {
    const audio = event.target;
    if (!audio.matches?.('audio[data-texas-audio]') || observations.has(audio)) return;
    const data = {started: performance.now(), audible: 0, peak: 0, beats: [], ended: false};
    observations.set(audio, data);
    const stream = audio.captureStream();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    source.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const timer = setInterval(() => {
      if (audio.paused || audio.muted || !audio.volume || audio.playbackRate !== 1) return;
      analyser.getFloatTimeDomainData(samples);
      let power = 0;
      for (const sample of samples) power += sample * sample;
      const rms = Math.sqrt(power / samples.length);
      data.peak = Math.max(data.peak, rms);
      if (rms > .002) data.audible++;
      const beat = Number(audio.closest('[data-texas-stage]').dataset.beat);
      if (!data.beats.includes(beat)) data.beats.push(beat);
    }, 50);
    audio.addEventListener('ended', () => {
      data.ended = true;
      data.seconds = (performance.now() - data.started) / 1000;
      clearInterval(timer);
      source.disconnect();
      for (const track of stream.getTracks()) track.stop();
    }, {once: true});
  }, true);
});

async function activity(item, lang) {
  const i = lang === 'es' ? 1 : 0;
  await at('html[lang="' + lang + '"] [data-study-step="' + step.id + '"] [data-texas-id="' + item.id + '"]').waitFor();
  assert.equal(new URL(page.url()).pathname, (i ? '/es' : '') + lesson);
  assert.equal(await stage.locator('h1').innerText(), titles[i]);
  const clip = pilot.tracks[item.clip[i]];
  assert.equal(await at('[data-texas-audio]').getAttribute('src'), '/texas-audio/' + clip.name);
  assert.equal(await at('[data-texas-audio]').getAttribute('data-texas-audio'), clip.sha256);
  return clip;
}

async function play(item, lang) {
  const clip = await activity(item, lang);
  const response = page.waitForResponse(r => r.url() === origin + '/texas-audio/' + clip.name);
  const [media] = await Promise.all([response, at('[data-texas-listen]').click()]);
  assert([200, 206].includes(media.status()));
  assert.match(media.headers()['content-type'], /^audio\/mpeg/);
  await page.waitForFunction(() => {
    const audio = document.querySelector('audio[data-texas-audio]');
    return audio?.ended && window.studyPlayback.get(audio)?.ended;
  }, undefined, {timeout: Math.ceil(clip.duration * 1000) + 30000});
  const observed = await at('[data-texas-audio]').evaluate(el => ({
    ...window.studyPlayback.get(el), duration: el.duration, rate: el.playbackRate, muted: el.muted,
  }));
  assert(observed.audible > 8 && observed.rate === 1 && !observed.muted);
  assert(Math.abs(observed.duration - clip.duration) < .35);
  assert(observed.seconds >= clip.duration - .7);
  if (item === step) assert.deepEqual(observed.beats, [0, 1, 2]);
  report.playback.push({lang, clip: clip.name, status: media.status(), ...observed});
}

async function submit(item, value, expected, button) {
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url() === checkURL && r.request().method() === 'POST'),
    button.click(),
  ]);
  assert.equal(response.status(), 200);
  assert.match(response.headers()['cache-control'], /no-store/);
  const input = response.request().postDataJSON();
  assert.equal(input.question, item.id);
  assert.deepEqual(input.response, value);
  const result = await response.json();
  assert.equal(result.correct, expected);
  if (expected) assert.deepEqual(result.why, item.why);
  else assert(!Object.hasOwn(result, 'why'));
  report.grading.push({item: item.id, correct: expected, status: response.status()});
}

async function map(lang, done) {
  const path = (lang === 'es' ? '/es' : '') + unit;
  await page.waitForURL(origin + path);
  await at('html[lang="' + lang + '"] [data-texas-catalog="4-07"]').waitFor();
  await at('[data-study-star="4.5C"][data-complete="' + done + '"]').waitFor();
  await at('[data-study-lesson="4.5C"][data-complete="' + done + '"]').waitFor();
  assert.match(await at('[data-study-progress]').innerText(), done ? /1\s*\/\s*2/ : /0\s*\/\s*2/);
  assert.equal(await at('[data-study-star="4.5D"]').getAttribute('data-complete'), 'false');
}

async function clear(accept) {
  const [dialog] = await Promise.all([
    page.waitForEvent('dialog').then(async d => {
      const type = d.type();
      if (accept && type === 'confirm') await d.accept();
      else await d.dismiss();
      return type;
    }),
    at('[data-study-clear]').click(),
  ]);
  assert.equal(dialog, 'confirm');
}

try {
  const initial = await page.goto(origin + lesson, {waitUntil: 'domcontentloaded'});
  assert.equal(initial?.status(), 200);
  await activity(step, 'en');
  assert(await next.isDisabled());
  await play(step, 'en');
  assert(await next.isDisabled());
  await at('[data-lab-action="smaller"]').click();
  await at('[data-texas-complete="true"]').waitFor();
  await at('button[data-lesson-nav="action-next"]:enabled:visible').waitFor();
  await shot('model');
  mark('English narration played through all three cues and the geoboard unlocked practice');

  await at('[data-texas-language]').click();
  await activity(step, 'es');
  await page.reload();
  await activity(step, 'es');
  assert(await next.isEnabled());
  await next.click();
  const first = step.questions[0];
  await play(first, 'es');
  const wrong = (answers[0] + 1) % first.choices.length;
  await submit(first, wrong, false, at('[data-choice="' + wrong + '"]'));
  await at('[data-feedback="retry"]').waitFor();
  assert(await next.isDisabled());
  // Hold one check while the other tab updates the same lesson. The storage
  // refresh must win even when the original request subsequently rejects.
  const other = await context.newPage();
  await other.goto(page.url());
  await other.locator('[data-texas-hint]').waitFor();
  const held = Promise.withResolvers();
  await page.route(checkURL, route => held.resolve(route), {times: 1});
  await at('[data-choice="' + answers[0] + '"]').click();
  await page.getByText('Comprobando…', {exact: true}).waitFor();
  const route = await held.promise;
  await other.locator('[data-texas-hint]').click();
  await at('[data-feedback]').filter({hasText:first.hint[1]}).waitFor();
  await route.abort();
  await other.close();
  await at('[data-choice="' + answers[0] + '"]:enabled').waitFor();
  assert.equal(await page.getByText(/No se pudo comprobar/).count(), 0);
  assert(await next.isDisabled());
  mark('A second tab cancelled the pending check without a retry banner or stale credit');
  await at('[data-texas-language]').click();
  await activity(first, 'en');
  await page.reload();
  await activity(first, 'en');
  await at('[data-feedback="retry"]').waitFor();
  assert((await at('[data-feedback]').innerText()).includes(first.hint[0]));
  assert(await at('[data-choice="' + wrong + '"]').isDisabled());
  assert(await next.isDisabled());
  await shot('retry');
  mark('Spanish wrong answer and hint survived language change and refresh');

  for (const [index, question] of step.questions.entries()) {
    await activity(question, 'en');
    const correct = answers[index];
    await submit(question, correct, true, at('[data-choice="' + correct + '"]'));
    await at('[data-feedback="correct"]').waitFor();
    assert(await next.isEnabled());
    await next.click();
  }
  await activity(step.retest, 'en');
  assert(await next.isDisabled());
  assert(await at('[data-submit-retest]').isDisabled());
  for (const [i, value] of key.retest.entries()) {
    await at('[data-retest-field="' + i + '"]').fill(String(value));
  }
  await page.reload();
  await activity(step.retest, 'en');
  for (const [i, value] of key.retest.entries()) {
    assert.equal(await at('[data-retest-field="' + i + '"]').inputValue(), String(value));
  }
  await submit(step.retest, key.retest, true, at('[data-submit-retest]'));
  await at('[data-retest-result="match"]').waitFor();
  assert.equal(await at('[data-submit-retest]').count(), 0);
  await shot('retest');
  await next.click();
  await at('[data-texas-finished="4-07"]').waitFor();
  assert.equal(await at('[data-solved]').innerText(), '5/5');
  assert.equal(await at('[data-first-try]').innerText(), '4');
  assert.equal(await at('[data-retried]').innerText(), '1');
  assert.equal(report.grading.filter(item => item.item === step.retest.id).length, 1);
  assert.equal(await at('[data-steps]').innerText(), '1/1');
  await shot('completed');
  mark('Five guided questions, a restored draft and one successful independent submission');

  await at('[data-back-galaxy]').click();
  await map('en', true);
  await at('[data-study-language]').click();
  await map('es', true);
  await page.reload();
  await map('es', true);
  await page.setViewportSize({width: 390, height: 844});
  await shot('earned-star-es');
  await at('[data-study-star="4.5C"]').click();
  await activity(step, 'es');
  assert(await next.isEnabled());
  await next.click();
  await activity(first, 'es');
  await at('[data-feedback="correct"]').waitFor();
  assert.equal(await at('[data-choice][data-result="wrong"]').count(), 1);
  await at('[data-lesson-galaxy]').click();
  await map('es', true);
  mark('The earned star and previous attempts survived Spanish re-entry on a narrow screen');

  await clear(false);
  await map('es', true);
  await clear(true);
  await map('es', false);
  await page.reload();
  await map('es', false);
  await at('[data-study-language]').click();
  await map('en', false);
  await at('[data-study-lesson="4.5C"]').click();
  await activity(step, 'en');
  assert(await next.isDisabled());
  assert.equal(posts, answers.length + 2);
  assert.equal(report.grading.length, posts);
  mark('Cancel retained progress, confirmation cleared it, and review made no new submissions');
  assert.deepEqual(report.issues, []);
  report.passed = true;
} catch (error) {
  report.error = String(error.stack ?? error).slice(0, 1800);
  console.error(report.error);
  process.exitCode = 1;
  await shot('failure').catch(() => {});
} finally {
  report.ended = new Date().toISOString();
  writeFileSync(join(out, 'practice.json'), JSON.stringify(report, null, 2) + '\n');
  await context.close();
  await browser.close();
}
