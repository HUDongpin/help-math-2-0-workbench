import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {renderToStaticMarkup} from 'react-dom/server';

import program from '../config/current-js-controlled-preview.v1.json' with {type: 'json'};
import {LocaleProvider} from '../i18n/navigation';
import {spanishLessonTitle} from '../lib/spanish-lesson-titles';
import {G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR} from '../lib/g4-l3-whole-lesson-player-descriptor';
import {wholeLessonCourseRegistrations} from '../lib/whole-lesson-course-registry';
import {
  isModernWideShellEnabled,
  resolveWholeLessonHostPresentation,
  wholeLessonContentPlane,
  type WholeLessonHostPresentation,
} from '../lib/whole-lesson-host-presentation';

// Node's static render has no Next asset loader. The real registry, both React
// player implementations and the lesson shell still run. No playback is inferred.
const assets = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.module.css')) return {format: 'module', shortCircuit: true, source: 'export default {}'};
    if (url.endsWith('/next/image.js')) return {format: 'module', shortCircuit: true, source: 'export default () => null'};
    return next(url, context);
  },
});
const {WholeLessonCoursePlayer} = await import('../components/whole-lesson-course-player');
const {G4L3WholeLessonPlayer} = await import('../components/g4-l3-whole-lesson-player');
assets.deregister();

const switches = [undefined, 'true', 'false', '', '0', '1', 'TRUE', ' true ', 'invalid'] as const;
const locales = ['en', 'es'] as const;

test('a deployment override can select only a presentation declared by the lesson', () => {
  for (const flag of switches) {
    const enabled = isModernWideShellEnabled({MODERN_WIDE_SHELL_ENABLED: flag});
    const modern = flag === undefined || flag === 'true';
    assert.equal(enabled, modern, String(flag));
    const resolve = (declared?: readonly WholeLessonHostPresentation[]) =>
      resolveWholeLessonHostPresentation({declared, enabled});
    assert.equal(resolve(), 'legacy-composite');
    assert.equal(resolve([]), 'legacy-composite');
    assert.equal(resolve(['legacy-composite']), 'legacy-composite');
    assert.equal(resolve(['modern-wide']), 'modern-wide');
    assert.equal(resolve(['legacy-composite', 'modern-wide']), modern ? 'modern-wide' : 'legacy-composite');
  }
});

function assertModern(html: string, where: string) {
  assert.ok(html.includes('data-host-presentation="modern-wide"'), where);
  assert.ok(html.includes('data-modern-control-presentation="true"'), where);
  assert.ok(html.includes('class="lesson-shell2__spine"'), where);
  assert.equal(html.match(/class="lesson-shell2__modern-toolbar"/gu)?.length, 1, where);
  assert.ok(html.includes('data-teaching-fullscreen="false"'), where);
  assert.equal(html.match(/data-responsive-focus-key="fullscreen"/gu)?.length, 1, where);
  assert.ok(html.includes('data-map-open="false"'), where);
  assert.equal(html.match(/<h[1-6]\b/u)?.[0], '<h1', where);
  assert.equal(html.match(/<h1\b/gu)?.length, 1, where);
  for (const [, attrs, children] of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gu)) {
    assert.ok(/ (?:aria-label(?:ledby)?|title)="[^"]+"/u.test(attrs) ||
      children.replace(/<[^>]+>/gu, '').trim(), where + ' unnamed button ' + attrs);
  }
  assert.ok(html.includes('data-strict-completion="false"'), where);
  assert.ok(html.includes('data-public-release="false"'), where);
  assert.doesNotMatch(html, /data-host-presentation="legacy-composite"|lesson-shell2__(?:source-chrome|legacy-header-hits|legacy-tools|legacy-hit|media-hits|chrome-lesson-title)/u, where);
}

test('all 29 elementary registrations render modern controls in both languages, including stale callers', () => {
  const registrations = wholeLessonCourseRegistrations();
  assert.equal(registrations.length, 29);
  assert.equal(registrations.reduce((n, {descriptor}) => n + descriptor.pages.length, 0), 1751);
  assert.deepEqual(registrations.filter(r => r.player.kind === 'preserved-custom').map(r => r.descriptor.course.href), ['/courses/4/3']);
  for (const course of program.courses) {
    const registration = registrations.find(r => r.descriptor.releaseId === course.releaseId);
    assert.ok(registration, course.releaseId);
    const {descriptor} = registration;
    assert.equal(descriptor.schemaVersion, 2);
    assert.equal(descriptor.course.href, '/courses/' + course.grade + '/' + course.lesson);
    assert.equal(descriptor.pages.length, course.pageCount);
    assert.deepEqual(descriptor.visualSkin.presentations, ['modern-wide']);
    for (const flag of switches) {
      const enabled = isModernWideShellEnabled({MODERN_WIDE_SHELL_ENABLED: flag});
      assert.equal(resolveWholeLessonHostPresentation({declared: descriptor.visualSkin.presentations, enabled}),
        'modern-wide', course.releaseId + ' flag ' + String(flag));
    }
    for (const locale of locales) {
      for (const presentation of [{}, {hostPresentation: 'legacy-composite' as const}]) {
        const where = course.releaseId + ' / ' + locale + ' / ' + JSON.stringify(presentation);
        const html = renderToStaticMarkup(<LocaleProvider locale={locale}>
          <WholeLessonCoursePlayer registration={registration} locale={locale} candidateMode={false}
            releasePublished={false} strictCompleteMemberCount={0} {...presentation}/>
        </LocaleProvider>);
        assertModern(html, where);
        if (locale === 'es') {
          assert.match(html, /<h1[^>]*lang="es"[^>]*>Introducción<\/h1>/u, where);
          assert.doesNotMatch(html, /La fuente no proporciona un título|limitado al contenido fuente en inglés/u, where);
        }
        const title = html.match(/class="lesson-shell2__spine-mark">[^<]*<span lang="(en|es)">([^<]+)<\/span>/u);
        assert.equal(title?.[1], locale, where);
        const english: string = course.grade === 3 && course.lesson === 9 ? 'Geometry'
          : course.grade === 5 && course.lesson === 1 ? 'Place Value'
          : descriptor.course.labels.en.text;
        const expected: string | undefined = locale === 'es' ? spanishLessonTitle(english) : english;
        const number = course.grade === 3 && course.lesson >= 8 ? course.lesson - 1
          : course.grade === 5 && course.lesson === 13 ? 9 : course.lesson;
        assert.ok(html.includes('class="lesson-shell2__spine-mark">L' + number + ' · '), where);
        assert.equal(title?.[2]?.replaceAll('&amp;', '&'), expected, where);
        assert.doesNotMatch(html, /data-spine-english-fallback="course-title"/u, where);
        assert.ok(html.includes('data-release-id="' + course.releaseId + '"'), where);
        assert.ok(html.includes('data-current-js-pages="' + course.pageCount + '"'), where);
      }
    }
  }
});

test('direct G4 L3 keeps the original 800 × 415 content band and the localized modern title', () => {
  const {visualSkin, stage} = G4_L3_WHOLE_LESSON_PLAYER_DESCRIPTOR;
  const plane = wholeLessonContentPlane({stage, headerHeight: visualSkin.header.height, footerHeight: visualSkin.footer.height});
  assert.deepEqual([stage.width, stage.height, plane.top, plane.width, plane.height], [800, 600, 109, 800, 415]);
  for (const locale of locales) {
    const html = renderToStaticMarkup(<LocaleProvider locale={locale}>
      <G4L3WholeLessonPlayer locale={locale}
        candidateMode={false} releasePublished={false} strictCompleteMemberCount={0}/>
    </LocaleProvider>);
    assertModern(html, locale);
    assert.match(html, /--lesson-stage-aspect:\s*800\s*\/\s*415[;"]/u);
    const mark = html.match(/class="lesson-shell2__spine-mark">[^<]*<span lang="(en|es)">([^<]+)<\/span>/u);
    assert.equal(mark?.[1], locale);
    assert.equal(mark?.[2], locale === 'es' ? 'Números negativos' : 'Negative Numbers');
    assert.ok(!html.includes(visualSkin.chromeAsset));
  }
});
