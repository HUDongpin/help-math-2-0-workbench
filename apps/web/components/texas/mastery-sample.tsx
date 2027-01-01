'use client';

import {useMemo} from 'react';

import {estimateSkill, MASTERY, MIN_EVIDENCE, type MasteryStatus} from '@/lib/skill-mastery';
import {MADE_UP_STUDENTS, MASTERY_TOPIC, playStudent} from '@/lib/skill-mastery-sample';
import {needsHelp, pathHold, pathLimit} from '@/lib/adaptive-path';
import type {PilotData, PilotTopic} from '@/lib/texas-pilot';

import css from './mastery-sample.module.css';

const labels: Record<MasteryStatus, [string, string]> = {
  'not-enough': ['Not enough evidence yet', 'Aún no hay datos suficientes'],
  learning: ['Still learning', 'Sigue aprendiendo'],
  mastered: ['Likely mastered', 'Dominio probable'],
};

export function MasterySample({pilot, topic, locale}: {pilot: PilotData; topic: PilotTopic; locale: 'en' | 'es'}) {
  const i = locale === 'es' ? 1 : 0;
  const t = (en: string, es: string) => i ? es : en;
  const rows = useMemo(() => topic.id !== MASTERY_TOPIC ? [] : MADE_UP_STUDENTS.map(student => {
    const progress = playStudent(pilot, topic, student.work);
    return {name: student.name, next: pathLimit(topic, progress), held: Boolean(pathHold(topic, progress)),
      reviews: topic.steps.map(step => progress.work[step.id]?.reviewedAt !== undefined),
      help: topic.steps.map(step => needsHelp(topic, step, progress)), skills: topic.steps.map(step => estimateSkill(step, progress.work[step.id]))};
  }), [pilot, topic]);
  if (!rows.length) return null;
  return <section className={css.mastery} data-mastery-sample={topic.id} aria-labelledby="mastery-sample-title">
    <h3 id="mastery-sample-title">{t('Skill mastery · made-up students', 'Dominio por habilidad · estudiantes ficticios')}</h3>
    <p>{t(
      `Estimated from first tries without a hint, the independent check and new questions. “Likely mastered” needs ${MASTERY * 100}% and at least ${MIN_EVIDENCE} usable answers. The model uses starting values that have not been tuned with real students.`,
      `Se estima con los primeros intentos sin pista, la comprobación independiente y las preguntas nuevas. “Dominio probable” requiere ${MASTERY * 100} % y al menos ${MIN_EVIDENCE} respuestas útiles. El modelo usa valores iniciales que no se han ajustado con estudiantes reales.`)}</p>
    <div className={css.scroll} role="region" tabIndex={0} aria-labelledby="mastery-sample-title">
      <table>
        <thead><tr>
          <th scope="col">{t('Student', 'Estudiante')}</th>
          {topic.steps.map(step => <th scope="col" key={step.id}>{step.short?.[i] ?? step.lessonTitle[i]}<small>TEKS {step.codes.join(' / ')}</small></th>)}
          <th scope="col">{t('Path now', 'Camino ahora')}</th>
        </tr></thead>
        <tbody>{rows.map(row => <tr key={row.name}>
          <th scope="row">{row.name}</th>
          {row.skills.map((skill, n) => <td key={topic.steps[n].id} data-mastery={skill.status}>
            {skill.status !== 'not-enough' && <b>{Math.floor(skill.probability * 100)}%</b>}
            <span>{labels[skill.status][i]}</span>
            <small>{t(`${skill.correct} of ${skill.evidence} correct`, `${skill.correct} de ${skill.evidence} correctas`)}{row.reviews[n] && ' · ' + t('reviewed', 'repasado')}
              {row.help[n] && ' · ' + t('needs help', 'necesita ayuda')}</small>
          </td>)}
          <td data-path-now={row.held ? 'review' : 'open'}>{row.next === topic.steps.length ? t('Finished', 'Terminado')
            : (row.held ? t('Review: ', 'Repasar: ') : t('Continue: ', 'Continuar: ')) + (topic.steps[row.next].short?.[i] ?? topic.steps[row.next].lessonTitle[i])}</td>
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}
