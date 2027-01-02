import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {AppRouterContext, type AppRouterInstance} from 'next/dist/shared/lib/app-router-context.shared-runtime';
import {SearchParamsContext} from 'next/dist/shared/lib/hooks-client-context.shared-runtime';
import {renderToStaticMarkup} from 'react-dom/server';

import {G4_L3_WORD_EXAMPLES, g4L3WordExample} from '../lib/g4-l3-words';
import {LESSON_CATALOG_SAMPLE, WORDS_G4_L3, WORDS_G5_L4} from '../lib/learning-platform-sample-data';
import type {SharedLessonCard} from '../lib/shared-lesson-card';

// Render the real student console without a Next.js build: no styles, plain links and images.
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.module.css')) return {format: 'module', shortCircuit: true, source: 'export default {}'};
    const plain = /\/next\/(link|image)\.js$/u.exec(url)?.[1];
    if (plain) return {format: 'module', shortCircuit: true, source: `import {createElement} from 'react';
      export default ({href, src, alt, children}) => createElement('${plain === 'link' ? 'a' : 'img'}', {href, src, alt}, children);`};
    return next(url, context);
  },
});
const {LearningPlatformWorkspace} = await import('../components/learning-platform-workspace');
hooks.deregister();

function render(locale: 'en' | 'es', sharedCount: number, screen: 'today' | 'lessons' = 'today') {
  const sharedLessons = Array.from({length: sharedCount}, (_, i): SharedLessonCard => ({
    activePageCount: 1, href: `/courses/shared/${i}`, lesson: i + 1, moduleCode: 'NUM', storageKey: `test:shared:${i}`, title: {en: 'Lesson', es: 'Lección'},
  }));
  return renderToStaticMarkup(
    <AppRouterContext.Provider value={{} as AppRouterInstance}>
      <SearchParamsContext.Provider value={new URLSearchParams(screen === 'today' ? '' : `role=student&screen=${screen}`)}>
        <LearningPlatformWorkspace authStatus="disabled" availableLessons={[]} designerToolsVisible={false}
          locale={locale} migrationStatusAvailable={false} sharedLessons={sharedLessons} starterLesson={null} />
      </SearchParamsContext.Provider>
    </AppRouterContext.Provider>,
  );
}

test('the Lessons name announces the number of lessons listed, in both languages', () => {
  for (const [locale, name] of [['en', 'Lessons'], ['es', 'Lecciones']] as const) {
    for (const shared of [0, 3, 44]) {
      const total = LESSON_CATALOG_SAMPLE.length + shared;
      const html = render(locale, shared, 'lessons');
      assert.ok(html.includes(`aria-label="${name} ${total}"`), `${locale} ${total}`);
      assert.equal(html.match(/data-lesson-card-copy/gu)?.length, total);
    }
    assert.ok(render(locale, 44).includes(`aria-label="${name} 73"`));
  }
});

test('each Grade 4 Lesson 3 word keeps its own example, whatever the list order', () => {
  assert.deepEqual(Object.keys(G4_L3_WORD_EXAMPLES).sort(), WORDS_G4_L3.map(word => word.en).sort());
  for (const word of [...WORDS_G4_L3].reverse()) {
    assert.equal(g4L3WordExample(word), G4_L3_WORD_EXAMPLES[word.en]);
  }
  const example = (key: string) => g4L3WordExample(WORDS_G4_L3.find(word => word.en === key)!)?.[0];
  assert.equal(example('Negative Numbers'), '−3');
  assert.equal(example('Pattern'), '−2, 0, 2');
  // Grade 5 also teaches "Zero", without this lesson's example.
  assert.equal(g4L3WordExample(WORDS_G5_L4.find(word => word.en === 'Zero')!), undefined);
});
