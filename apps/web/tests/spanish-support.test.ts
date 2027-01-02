import assert from 'node:assert/strict';
import test from 'node:test';

import {NextRequest} from 'next/server';

import {englishLessonPath, spanishSupportFromCookies} from '../lib/spanish-support';
import {proxyForRequest} from '../proxy';

test('Spanish support is on unless the saved value is exactly off', () => {
  for (const cookies of [null, '', 'a=1', 'helpmath-spanish-support=on', 'helpmath-spanish-support=',
    'x-helpmath-spanish-support=off']) {
    assert.equal(spanishSupportFromCookies(cookies), true, String(cookies));
  }
  assert.equal(spanishSupportFromCookies('a=1; helpmath-spanish-support=off'), false);
});

test('only Spanish lesson links have an English replacement', () => {
  assert.equal(englishLessonPath('/es/courses/4/3', null), '/courses/4/3');
  assert.equal(englishLessonPath('/es', 'texas-lesson'), '/');
  assert.equal(englishLessonPath('/es', 'studio'), null);
  assert.equal(englishLessonPath('/es/privacy', null), null);
  assert.equal(englishLessonPath('/courses/4/3', null), null);
});

test('Off opens a Spanish lesson link in English and keeps its query', async () => {
  const url = 'http://127.0.0.1:3000/es/courses/4/3?mode=focus';
  const off = await proxyForRequest(new NextRequest(url, {
    headers: {cookie: 'helpmath-spanish-support=off'},
  }));
  assert.equal(off.status, 307);
  const target = new URL(off.headers.get('location') ?? '');
  assert.equal(target.pathname + target.search, '/courses/4/3?mode=focus');
  assert.match(off.headers.get('cache-control') ?? '', /no-store/);

  const on = await proxyForRequest(new NextRequest(url));
  assert.equal(on.headers.get('location'), null);

  const teacher = await proxyForRequest(new NextRequest(
    'http://127.0.0.1:3000/es?role=teacher&screen=studio',
    {headers: {cookie: 'helpmath-spanish-support=off'}},
  ));
  assert.equal(teacher.headers.get('location'), null);
});
