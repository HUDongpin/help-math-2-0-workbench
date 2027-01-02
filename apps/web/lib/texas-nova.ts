import {isAdaptive} from './adaptive-path';
import type {PilotStep, PilotTopic} from './texas-pilot';
import {tutorPageContext} from './tutor-integration';

/**
 * What Nova Tutor is told about a Texas page. The browser and the server both
 * build it from the same lesson, so the server can refuse anything else.
 */
export const TEXAS_RELEASE_PREFIX = 'texas-pilot-';
export const texasReleaseId = (topic: PilotTopic) => TEXAS_RELEASE_PREFIX + topic.id;

type TexasPage = Readonly<{id: string; step: PilotStep; section: readonly [string, string]; scored: boolean}>;

function texasPages(topic: PilotTopic): TexasPage[] {
  return topic.steps.flatMap(step => [
    {id: step.id, step, section: ['Example', 'Ejemplo'] as const, scored: false},
    ...step.questions.map(q => ({id: q.id, step, section: ['Question', 'Pregunta'] as const, scored: true})),
    ...(step.retest ? [{id: step.retest.id, step, section: ['Independent check', 'Comprobación independiente'] as const, scored: true}] : []),
    ...(step.fresh ?? []).map(q => ({id: q.id, step, section: ['New question', 'Pregunta nueva'] as const, scored: true})),
  ]);
}

/** Null when Nova does not cover this path or page. */
export function texasTutorPage(topic: PilotTopic, id: string, locale: 'en' | 'es') {
  if (!isAdaptive(topic)) return null;
  const pages = texasPages(topic), index = pages.findIndex(page => page.id === id), page = pages[index];
  if (!page) return null;
  const i = locale === 'es' ? 1 : 0, {step} = page, skill = step.codes.join(' / ');
  const sections = page.section.map(name => `Texas TEKS ${skill} · ${name}`) as [string, string];
  return {
    skill, unit: step.unit, sections,
    context: tutorPageContext({
      releaseId: texasReleaseId(topic),
      grade: step.grade,
      lesson: Number(step.unit.split('-')[1]),
      animationId: id,
      // TI is a section where the tutor gives hints and never the answer.
      sectionCode: page.scored ? 'TI' : 'IN',
      sectionTitle: sections[i],
      globalPageOrdinal: index + 1,
      activePageCount: pages.length,
      pageTitle: step.lessonTitle[i],
      pageTitleEnglish: step.lessonTitle[0],
      pageTitleSpanish: step.lessonTitle[1],
      locale,
    }),
  };
}
