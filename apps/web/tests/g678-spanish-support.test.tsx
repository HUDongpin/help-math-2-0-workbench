import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import type {ComponentProps} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';

import {LocaleProvider} from '../i18n/navigation';
import {useLessonSpanishSupport} from '../hooks/use-spanish-support';
import {saveSpanishSupport} from '../lib/spanish-support';
import type {LegacyResponsiveLessonShell as Shell} from '../components/g678/legacy-responsive-lesson-shell';

// A static render always uses the server value of the setting. Here it follows
// `spanishOn`, so the real Grades 6–8 lesson shell can be drawn both ways.
const setting = globalThis as typeof globalThis & {spanishOn?: boolean};
const staticSetting = 'data:text/javascript,export const useLessonSpanishSupport = () => globalThis.spanishOn;';
const hooks = registerHooks({
  resolve: (specifier, context, next) => specifier === '@/hooks/use-spanish-support'
    ? {url: staticSetting, shortCircuit: true} : next(specifier, context),
  load(url, context, next) {
    if (url.endsWith('.module.css')) return {format: 'module', shortCircuit: true, source: 'export default {}'};
    if (url.endsWith('/next/image.js')) return {format: 'module', shortCircuit: true, source: 'export default () => null'};
    return next(url, context);
  },
});
const {LegacyResponsiveLessonShell} = await import('../components/g678/legacy-responsive-lesson-shell');
hooks.deregister();

const label = {text: 'Integers', sourceLanguage: 'en', usesEnglishFallback: false} as const;
function lesson(locale: 'en' | 'es', presentation: 'modern-wide' | 'legacy-composite') {
  const props = {
    activeTool: null, audioAvailable: false, backgroundCompanionVisible: false, calculatorEvidence: {},
    candidateMode: false, completionLabel: '', completionPercent: 0,
    courseContext: {courseTitle: label, pageTitle: label, section: {title: label}},
    courseHref: '/courses/shared/nms002/1', currentAnimationId: 'shared-nms002-l01-p001', currentPage: 1,
    gradeLessonLabel: 'Lesson 1', helpPanel: null, idPrefix: 'test', keyTermsPanel: null, locale, mapOpen: true,
    mapPanel: null, narrationStatus: 'unavailable', nextControlLabel: 'Next', nextDisabled: false, nextLabel: 'Next',
    pageComplete: false, pageHeading: null, paused: false, playbackFrame: 1, playbackFrameCount: 1,
    playbackFrameDomain: 'root', playbackInspectionActive: false, playbackSeekAvailable: false, playbackStepFrames: 1,
    playbackTransportMode: 'none', previousDisabled: true, releaseBoundary: {}, runtimeAvailable: false, sections: [],
    sectionProgress: {currentPage: 1, totalPages: 1}, stage: null, status: null, totalPages: 9, volume: 1,
    visualSkin: {presentation, controlAssets: {kind: 'modern-functional-equivalent'},
      authoredStage: {width: 800, height: 600}, chromeAsset: '/test.png', chromeHeaderHeight: 109, chromeFooterHeight: 76},
  } as unknown as ComponentProps<typeof Shell>;
  return renderToStaticMarkup(
    <LocaleProvider locale={locale}><LegacyResponsiveLessonShell {...props} /></LocaleProvider>,
  );
}

test('the Grades 6–8 language buttons follow the teacher’s Spanish setting', () => {
  for (const locale of ['en', 'es'] as const) {
    for (const presentation of ['modern-wide', 'legacy-composite'] as const) {
      setting.spanishOn = true;
      assert.match(lesson(locale, presentation), /data-modern-language-switch|lesson-shell2__language/u);
      setting.spanishOn = false;
      assert.doesNotMatch(lesson(locale, presentation),
        /data-modern-language-switch|lesson-shell2__language|data-responsive-focus-key="language-/u);
    }
  }
});

test('the Grades 6–8 page list is called All pages in both languages', () => {
  setting.spanishOn = true;
  for (const presentation of ['modern-wide', 'legacy-composite'] as const) {
    assert.match(lesson('en', presentation), /<h2>All pages<\/h2>/u);
    assert.doesNotMatch(lesson('en', presentation), />Map<|[Cc]ourse map|Use Map/u);
    assert.match(lesson('es', presentation), /<h2>Todas las páginas<\/h2>/u);
    assert.doesNotMatch(lesson('es', presentation), /\b[Mm]apa\b/u);
  }
});

test('a Spanish lesson opens in English on the next page after Spanish is turned off', () => {
  // The component draws nothing, so React needs only a container.
  const listeners = {addEventListener() {}, removeEventListener() {}};
  const document = {nodeType: 9, ...listeners, activeElement: null, cookie: '', defaultView: {HTMLIFrameElement: class {}}};
  const replaced: string[] = [];
  Object.assign(globalThis, {document, window: {...listeners, document,
    location: {replace: (href: string) => replaced.push(href)}}});
  const root = createRoot({nodeType: 1, nodeName: 'DIV', tagName: 'DIV', namespaceURI: 'http://www.w3.org/1999/xhtml',
    ownerDocument: document, ...listeners, textContent: ''} as unknown as HTMLElement);
  let shown: boolean | undefined;
  function Lesson({page, spanish}: {page: number; spanish: boolean}) {
    shown = useLessonSpanishSupport({currentPage: page, englishHref: '/courses/shared/nms002/1', spanish});
    return null;
  }
  // The second render flushes the effects of the first.
  const draw = (page: number, spanish = true) => {
    for (let i = 0; i < 2; i++) flushSync(() => root.render(<Lesson page={page} spanish={spanish} />));
  };

  draw(3);
  draw(4);
  assert.equal(shown, true);
  flushSync(() => {saveSpanishSupport(false);});
  draw(4);
  assert.equal(shown, false);
  assert.deepEqual(replaced, [], 'the student finishes the current page');
  draw(5);
  assert.deepEqual(replaced, ['/courses/shared/nms002/1']);

  replaced.length = 0;
  draw(6, false);
  draw(7, false);
  assert.deepEqual(replaced, [], 'an English lesson stays open');
  flushSync(() => root.unmount());
});
