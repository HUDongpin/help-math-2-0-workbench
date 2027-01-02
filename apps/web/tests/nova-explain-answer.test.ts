import assert from 'node:assert/strict';
import test from 'node:test';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

import {LessonNovaTutor} from '../components/lesson-nova-tutor';
import {tutorPageContext} from '../lib/tutor-integration';

type State = {answered: boolean; explained: boolean; asked: boolean; otherPage?: boolean};

function panel(locale: 'en' | 'es', state: State, modal = false) {
  const page = (animationId: string) => tutorPageContext({
    releaseId: 'texas-pilot-place3', grade: 3, lesson: 1,
    sectionCode: 'TI', sectionTitle: 'Question', animationId,
    globalPageOrdinal: 2, activePageCount: 48, pageTitle: 'Place value',
    pageTitleEnglish: 'Place value', pageTitleSpanish: 'Valor posicional', locale,
  });
  return renderToStaticMarkup(createElement(LessonNovaTutor, {
    capabilities: {schemaVersion: 1, text: true, speechToDraft: false, currentLessonFrame: false},
    context: page('question-1'), frameSnapshot: null, id: 'nova-panel', locale, modal, onClose: () => {},
    nova: {
      answered: state.answered, askNova: async () => false, busy: false, error: '',
      conversation: state.asked ? [
        {role: 'user', text: 'Help', assessment: true}, {role: 'assistant', text: 'Look at the 8.', assessment: true},
      ] : [],
      explained: state.explained, hintsOnly: !state.answered,
      lastContext: state.asked ? page(state.otherPage ? 'question-0' : 'question-1') : null,
      lastModel: null, ReplyMarkdown: undefined,
    },
  }));
}

test('Nova offers to explain the answer only once the question is answered', () => {
  const button = /<button[^>]*>Explain the answer<\/button>/u;
  const open = {answered: false, explained: false, asked: false};
  assert.doesNotMatch(panel('en', open), button);
  assert.match(panel('en', {...open, answered: true}), button);
  assert.match(panel('es', {...open, answered: true}), /<button[^>]*>Explica la respuesta<\/button>/u);
  // A hint given before the answer, or an explanation of another page, does not hide it.
  assert.match(panel('en', {answered: true, explained: false, asked: true}), button);
  assert.match(panel('en', {answered: true, explained: true, asked: true, otherPage: true}), button);
  assert.doesNotMatch(panel('en', {answered: true, explained: true, asked: true}), button);
});

test('the panel is a dialog on phones and a complementary region on desktop', () => {
  const state = {answered: false, explained: false, asked: false};
  for (const locale of ['en', 'es'] as const) {
    assert.match(panel(locale, state), /^<div [^>]*role="complementary"/u);
    assert.match(panel(locale, state, true), /^<div [^>]*aria-modal="true"[^>]*role="dialog"/u);
  }
});
