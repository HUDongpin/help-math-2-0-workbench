import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {renderToStaticMarkup} from 'react-dom/server';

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
  assert.ok(html.includes('data-map-open="false"'), where);
  assert.ok(html.includes('data-strict-completion="false"'), where);
  assert.ok(html.includes('data-public-release="false"'), where);
  assert.doesNotMatch(html, /data-host-presentation="legacy-composite"|lesson-shell2__(?:source-chrome|legacy-header-hits|legacy-tools|legacy-hit|media-hits|chrome-lesson-title)/u, where);
}

test('all elementary registrations render modern controls in both languages, including stale callers', () => {
  const registrations = wholeLessonCourseRegistrations();
  const routes = registrations.map(({descriptor}) => descriptor.course.href);
  assert.deepEqual(routes, [
    '/courses/3/2', '/courses/4/3', '/courses/4/5', '/courses/4/10',
    '/courses/4/11', '/courses/5/3', '/courses/5/4', '/courses/5/5',
  ]);
  assert.deepEqual(registrations.filter(r => r.player.kind === 'preserved-custom').map(r => r.descriptor.course.href), ['/courses/4/3']);
  for (const registration of registrations) {
    const {descriptor} = registration;
    assert.equal(descriptor.schemaVersion, 2);
    assert.deepEqual(descriptor.visualSkin.presentations, ['modern-wide']);
    for (const flag of switches) {
      const enabled = isModernWideShellEnabled({MODERN_WIDE_SHELL_ENABLED: flag});
      assert.equal(resolveWholeLessonHostPresentation({declared: descriptor.visualSkin.presentations, enabled}),
        'modern-wide', descriptor.releaseId + ' flag ' + String(flag));
    }
    for (const locale of locales) {
      for (const presentation of [{}, {hostPresentation: 'legacy-composite' as const}]) {
        const where: string = descriptor.releaseId + ' / ' + locale + ' / ' + JSON.stringify(presentation);
        const html = renderToStaticMarkup(<LocaleProvider locale={locale}>
          <WholeLessonCoursePlayer registration={registration} locale={locale} candidateMode={false}
            releasePublished={false} strictCompleteMemberCount={0} {...presentation}/>
        </LocaleProvider>);
        assertModern(html, where);
        const mark = html.match(/class="lesson-shell2__spine-mark" lang="(en|es)">(?:L[0-9]+ · )?([^<]+)<\/p>/u);
        const expected: string | undefined = locale === 'es' ? spanishLessonTitle(descriptor.course.labels.en.text) : descriptor.course.labels.en.text;
        assert.equal(mark?.[1], locale, where);
        assert.equal(mark?.[2]?.replaceAll('&amp;', '&'), expected, where);
        assert.ok(html.includes('class="lesson-shell2__spine-name">' +
          (locale === 'es' ? 'Introducción' : 'Introduction') + '</span>'), where);
        assert.ok(html.includes('data-release-id="' + descriptor.releaseId + '"'), where);
        assert.ok(html.includes('data-current-js-pages="' + descriptor.pages.length + '"'), where);
      }
    }
  }
});

test('direct G4 L3 keeps the original 800 × 415 content band with modern controls in both languages', () => {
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
    assert.ok(html.includes('lang="' + locale + '"'));
    assert.ok(!html.includes(visualSkin.chromeAsset));
  }
});
