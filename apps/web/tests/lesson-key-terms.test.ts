import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {firstPagePerWord, lessonKeyTerms} from '../lib/lesson-key-terms';
import type {PageOnlyLessonGlossaryEntry} from '../lib/whole-lesson-player-descriptor';

const entry = (id: string, en: string, es: string, den: string, des: string) =>
  ({id, labels: {en, es}, definitions: {en: den, es: des}}) as unknown as PageOnlyLessonGlossaryEntry;

test('key terms are alphabetical and leave out or correct known source mistakes', () => {
  const glossary = [
    entry('time', 'Time', 'Tiempo', 'Each number in a sequence is called a term.', 'Período de una experiencia.'),
    entry('question', 'Question', 'Pregunta', 'Find the mean.', 'Encontrar la mediana de este conjunto de números'),
    entry('area', 'Area', 'Área', 'The amount of surface a shape covers. ', 'La superficie.'),
  ];
  assert.deepEqual(lessonKeyTerms(glossary, 'en').map(({id}) => id), ['area', 'question']);
  const spanish = lessonKeyTerms(glossary, 'es');
  assert.deepEqual(spanish.map(({id}) => id), ['area', 'question', 'time']);
  assert.match(spanish[1]!.definition, /la media de este conjunto/);
});

test('a word taught on several pages is listed once, at its first page', () => {
  const page = (n: number, en: string) => ({n, labels: {en: {text: en}, es: {text: en}}});
  assert.deepEqual(
    firstPagePerWord([page(1, 'Sum'), page(2, 'Sum'), page(3, 'Model')], 'en').map(({n}) => n),
    [1, 3],
  );
});

test('the learner Key Terms panel carries no migration notes', async () => {
  const source = await readFile(
    new URL('../components/descriptor-driven-whole-lesson-player.tsx', import.meta.url), 'utf8');
  const panel = source.slice(source.indexOf('const vocabularyPageList'), source.indexOf('const sectionLabel ='));
  assert.ok(panel.length > 0);
  assert.doesNotMatch(panel, /XML|SHA-256|private bridge|puente privado|VB003/i);
  assert.match(panel, /showEvidenceNotes=\{reviewerMode\}/);
});
