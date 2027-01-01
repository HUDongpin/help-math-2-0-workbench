import assert from 'node:assert/strict';
import {afterEach, beforeEach, describe, it, mock} from 'node:test';

import {POST} from '../app/api/nova/route';
import {resolveNovaClientCapabilities} from '../lib/nova-capabilities.server';
import {novaTutorRequestSchema} from '../lib/nova-request-schema';
import {resetRequestBudgetsForTests} from '../lib/request-budget.server';
import {tutorPageContext} from '../lib/tutor-integration';
import {findWholeLessonCourseRegistration} from '../lib/whole-lesson-course-registry';

const localOrigin = 'http://127.0.0.1:3275';
const endpoint = 'https://api.openai.com/v1/chat/completions';
const model = 'gpt-5.6-luna';
const syntheticKey = 'sk-proj-' + 'TestOnly'.repeat(6);
const releaseId = 'lesson-g04-l03-negative-numbers';
const reply = 'Which direction on the number line takes you below zero?';
const choice = {message: {role: 'assistant', content: reply}, finish_reason: 'stop'};

function firstPage(grade: number, lesson: number) {
  const registration = findWholeLessonCourseRegistration(grade, lesson);
  assert.ok(registration);
  const {descriptor} = registration;
  const page = descriptor.pages[0]!;
  const section = descriptor.sections.find(({code}) => code === page.sectionCode);
  assert.ok(section);
  return novaTutorRequestSchema.parse({
    locale: 'en',
    message: 'How can I get started?',
    context: tutorPageContext({
      grade, lesson, releaseId: descriptor.releaseId,
      animationId: page.animationId,
      sectionCode: page.sectionCode,
      sectionTitle: section.labels.en.text,
      globalPageOrdinal: page.globalPageOrdinal,
      activePageCount: descriptor.course.activePageCount,
      pageTitle: page.labels.en.text,
      pageTitleEnglish: page.labels.en.text,
      pageTitleSpanish: page.labels.es.usesEnglishFallback ? null : page.labels.es.text,
      locale: 'en',
      pageTitleUsesEnglishFallback: page.labels.en.usesEnglishFallback,
    }),
  });
}

const lesson = firstPage(4, 3);
const otherLesson = firstPage(5, 4);

function capabilities(input = lesson) {
  return resolveNovaClientCapabilities({
    grade: input.context.grade,
    lesson: input.context.lesson,
    releaseId: input.context.releaseId,
    hostPresentation: 'modern-wide',
  });
}

function submit(body: unknown = lesson, origin = localOrigin) {
  return POST(new Request(`${origin}/api/nova`, {
    method: 'POST',
    headers: {
      origin,
      host: new URL(origin).host,
      'content-type': 'application/json',
      'sec-fetch-site': 'same-origin',
    },
    body: JSON.stringify(body),
  }));
}

const originalEnv = process.env;
const originalFetch = globalThis.fetch;
const calls: Request[] = [];
let upstream: Response;

beforeEach(() => {
  // Replace the environment wholesale so the suite never inherits live provider settings.
  process.env = {
    NODE_ENV: 'development',
    HELP_MATH_TRIAL_DEMO: '1',
    PORT: '3275',
    NOVA_LOCAL_OPENAI_ENABLED: 'true',
    OPENAI_API_KEY: syntheticKey,
    MODERN_WIDE_SHELL_ENABLED: 'true',
    NOVA_TUTOR_ENABLED: 'true',
    NOVA_TUTOR_RELEASE_IDS: releaseId,
  };
  mock.method(console, 'info', () => {});
  mock.method(console, 'warn', () => {});
  calls.length = 0;
  upstream = Response.json({model, choices: [choice], id: 'upstream-only'});
  globalThis.fetch = async (input, init) => {
    calls.push(new Request(input, init));
    return upstream.clone();
  };
});

afterEach(() => {
  mock.restoreAll();
  globalThis.fetch = originalFetch;
  process.env = originalEnv;
  resetRequestBudgetsForTests();
});

async function expectNoTransfer(body: unknown = lesson, origin = localOrigin) {
  const response = await submit(body, origin);
  assert.equal(calls.length, 0);
  assert.ok([403, 409, 422, 503].includes(response.status), `unexpected status ${response.status}`);
  assert.equal((await response.json()).ok, false);
}

describe('Direct OpenAI for local G4 L3 text tutoring', () => {
  it('uses only the OpenAI endpoint and returns a verified, text-only reply', async () => {
    const available = capabilities();
    assert.equal(available.text, true);
    assert.equal(available.currentLessonFrame, false);
    assert.equal(available.speechToDraft, false);
    // Typed questions from the actual client omit the speech provenance field.
    const response = await submit({...lesson, inputMethod: undefined});
    assert.equal(response.status, 200);
    assert.match(response.headers.get('cache-control') ?? '', /no-store/);
    const result = await response.json();
    assert.equal(result.ok, true);
    assert.equal(result.model, model);
    assert.equal(result.reply, reply);
    assert.ok(!JSON.stringify(result).includes('upstream-only'));
    assert.ok(!JSON.stringify(result).includes(syntheticKey));

    assert.equal(calls.length, 1);
    const request = calls[0]!;
    assert.equal(request.url, endpoint);
    assert.equal(request.method, 'POST');
    assert.equal(request.redirect, 'error');
    assert.ok(request.headers.get('authorization') === `Bearer ${syntheticKey}`);
    for (const name of ['http-referer', 'x-title', 'x-openrouter-title']) {
      assert.equal(request.headers.has(name), false);
    }
    const payload = await request.json();
    assert.equal(payload.model, model);
    assert.equal(payload.reasoning_effort, 'none');
    assert.equal(payload.store, false);
    assert.ok(!('provider' in payload) && !('reasoning' in payload));
    assert.ok(payload.messages.some((message: {role: string}) => message.role === 'user'));
  });

  for (const [name, overrides] of [
    ['production', {NODE_ENV: 'production'}],
    ['Vercel', {VERCEL: '1'}],
    ['Vercel Preview', {VERCEL_ENV: 'preview'}],
    ['a different server port', {PORT: '3276'}],
    ['the ordinary development server', {HELP_MATH_TRIAL_DEMO: '0'}],
    ['a live learning record store', {LRS_ENABLED: 'true'}],
    ['a production school login', {CLERK_PRODUCTION_SSO_ENABLED: 'true'}],
    ['a disabled local opt-in', {NOVA_LOCAL_OPENAI_ENABLED: 'false'}],
    ['an invalid key', {OPENAI_API_KEY: 'invalid'}],
    ['a missing key', {OPENAI_API_KEY: ''}],
    ['an OpenRouter credential', {OPENAI_API_KEY: 'sk-or-v1-' + 'TestOnly'.repeat(6)}],
    ['another model', {NOVA_MODEL: 'unreviewed'}],
    ['frame transfer enabled', {NOVA_ALLOW_FRAME_CONTEXT: 'true'}],
    ['speech enabled', {NOVA_ALLOW_SPEECH_INPUT: 'true'}],
    ['a UI mock', {NOVA_CLIENT_RENDER_MOCK_ENABLED: 'true'}],
    ['a fake upstream', {NOVA_TEST_FAKE_TRANSPORT_MODE: 'success'}],
    ['a different course', {NOVA_TUTOR_RELEASE_IDS: otherLesson.context.releaseId}],
    ['a wider rollout', {NOVA_TUTOR_RELEASE_IDS: `${releaseId},${otherLesson.context.releaseId}`}],
  ] as const) {
    it(`blocks direct access for ${name}`, async () => {
      Object.assign(process.env, overrides);
      assert.equal(capabilities().text, false);
      assert.equal(capabilities(otherLesson).text, false);
      await expectNoTransfer();
      if ('NOVA_TUTOR_RELEASE_IDS' in overrides) await expectNoTransfer(otherLesson);
    });
  }

  it('rejects other origins even when Origin and Host agree', async () => {
    await expectNoTransfer(lesson, 'https://school.invalid');
    await expectNoTransfer(lesson, 'http://127.0.0.1:3276');
  });

  it('rejects another registered lesson, speech drafts and valid frame envelopes', async () => {
    assert.equal(capabilities(otherLesson).text, false);
    await expectNoTransfer(otherLesson);
    await expectNoTransfer({...lesson, inputMethod: 'speech-to-draft'});
    const {animationId, globalPageOrdinal} = lesson.context;
    await expectNoTransfer(novaTutorRequestSchema.parse({
      ...lesson,
      frame: {
        animationId, globalPageOrdinal, releaseId, width: 1, height: 1,
        dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      },
    }));
  });

  for (const [reason, completion] of [
    ['unknown model', {model: 'other-model', choices: [choice]}],
    ['OpenRouter identity', {model: 'openai/gpt-6.1-terra', choices: [choice]}],
    ['truncated result', {model, choices: [{...choice, finish_reason: 'length'}]}],
    ['empty reply', {model, choices: [{...choice, message: {role: 'assistant', content: ' '}}]}],
    ['multiple replies', {model, choices: [choice, choice]}],
  ] as const) {
    it(`rejects invalid upstream responses (${reason}) without fallback`, async () => {
      upstream = Response.json(completion);
      const response = await submit();
      assert.equal(response.status, 502);
      assert.equal((await response.json()).ok, false);
      assert.deepEqual(calls.map(({url}) => url), [endpoint]);
    });
  }

  it('never retries an authorization rejection through another gateway', async () => {
    upstream = new Response(null, {status: 401});
    const response = await submit();
    assert.equal(response.status, 503);
    assert.equal((await response.json()).ok, false);
    assert.deepEqual(calls.map(({url}) => url), [endpoint]);
  });

  it('does not repeat a direct model call after an upstream outage', async () => {
    upstream = new Response(null, {status: 503});
    const response = await submit();
    assert.equal(response.status, 502);
    assert.deepEqual(calls.map(({url}) => url), [endpoint]);
  });
});
