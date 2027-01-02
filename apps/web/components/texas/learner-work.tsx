'use client';

import {TEXAS_LEARNERS} from '@/lib/texas-learners';
import type {PilotTopic} from '@/lib/texas-pilot';
import type {TexasAnswer} from '@/lib/texas-answers';

import css from './learner-work.module.css';
import {useTexasAnswers} from './use-texas-progress';

type Locale = 'en' | 'es';

const kinds: Record<TexasAnswer['kind'], [string, string]> = {
  warmup: ['Warm-up', 'Actividad inicial'],
  practice: ['Practice', 'Práctica'],
  check: ['Check', 'Comprobación'],
  independent: ['Independent check', 'Comprobación independiente'],
  new: ['New question', 'Pregunta nueva'],
};

/** Shown to a signed-in practice teacher. Every student is made up. */
export function LearnerChooser({learner, onChoose, locale}: {learner: string; onChoose: (id: string) => void; locale: Locale}) {
  const i = locale === 'es' ? 1 : 0;
  return <label className={css.chooser}>
    <span>{i ? 'Trabajo de' : 'Work by'}</span>
    <select data-learner-chooser value={learner} onChange={event => onChoose(event.target.value)}>
      {TEXAS_LEARNERS.map(({id, name}) => <option key={id} value={id}>{name[i]}</option>)}
    </select>
    <small>{i ? 'Estudiantes ficticios. Las rutas se asignan por estudiante.' : 'Made-up students. Paths are assigned to one student at a time.'}</small>
  </label>;
}

/** Every scored answer on this path, newest first. */
export function AnswerRecords({learner, topic, locale}: {learner: string; topic: PilotTopic; locale: Locale}) {
  const i = locale === 'es' ? 1 : 0;
  const t = (en: string, es: string) => i ? es : en;
  const answers = useTexasAnswers(learner).filter(answer => answer.topic === topic.id).reverse();
  const inSpanish = answers.filter(answer => answer.language === 'es').length;
  const withHint = answers.filter(answer => answer.hint).length;
  const when = new Intl.DateTimeFormat(i ? 'es-US' : 'en-US', {month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'});
  const prompt = (answer: TexasAnswer) => {
    const step = topic.steps.find(s => s.id === answer.step);
    return [...(step?.questions ?? []), ...(step?.fresh ?? []), ...(step?.retest ? [step.retest] : [])]
      .find(q => q.id === answer.question)?.prompt[i] ?? t('Question no longer in this lesson', 'La pregunta ya no está en esta lección');
  };
  return <details className={css.records} data-answer-records={answers.length}>
    <summary>{t('Answer record', 'Registro de respuestas')} · {answers.length}</summary>
    {answers.length === 0 ? <p>{t('No answers recorded yet. Answers given before this record began are not listed.',
      'Aún no hay respuestas registradas. No se muestran las respuestas anteriores a este registro.')}</p> : <>
      <p>{t(`${answers.length - inSpanish} in English, ${inSpanish} in Spanish, ${withHint} after a hint. Saved in this browser only.`,
        `${answers.length - inSpanish} en inglés, ${inSpanish} en español, ${withHint} después de una pista. Solo se guarda en este navegador.`)}</p>
      <div className={css.scroll} role="region" tabIndex={0} aria-label={t('Answer record', 'Registro de respuestas')}>
        <table>
          <thead><tr>
            <th scope="col">{t('When', 'Cuándo')}</th><th scope="col">TEKS</th><th scope="col">{t('Question', 'Pregunta')}</th>
            <th scope="col">{t('Try', 'Intento')}</th><th scope="col">{t('Result', 'Resultado')}</th>
            <th scope="col">{t('Hint', 'Pista')}</th><th scope="col">{t('Language', 'Idioma')}</th>
          </tr></thead>
          <tbody>{answers.map((answer, n) => <tr key={answers.length - n} data-answer={answer.question} data-correct={String(answer.correct)}>
            <td>{when.format(answer.at)}</td>
            <td>{answer.skill ?? t('Earlier skill', 'Habilidad previa')}</td>
            <td><small>{kinds[answer.kind][i]}</small>{prompt(answer)}</td>
            <td>{answer.attempt}</td>
            <td>{answer.correct === null ? t('Teacher decides', 'Decide el docente') : answer.correct ? t('Correct', 'Correcta') : t('Not correct', 'Incorrecta')}</td>
            <td>{answer.hint ? t('Yes', 'Sí') : t('No', 'No')}</td>
            <td>{answer.language === 'es' ? t('Spanish', 'Español') : t('English', 'Inglés')}
              {answer.language === 'en' && answer.spanishSupport && <small>{t('Spanish available', 'Español disponible')}</small>}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </>}
  </details>;
}
