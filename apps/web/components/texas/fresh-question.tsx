'use client';

import {useState} from 'react';
import {Check, Send} from 'lucide-react';

import {parseResponse, validFresh, type FreshQuestion} from '@/lib/texas-pilot';

import styles from './texas-lesson.module.css';

const format = new Intl.NumberFormat('en-US');

/** One new question after a review. One try, no hints, then the explanation. */
export function FreshTask({question, locale, response, result, onAnswer}: {
  question: FreshQuestion; locale: 'en' | 'es'; response?: number; result?: {correct: number; total: number};
  onAnswer: (value: number) => void;
}) {
  const es = locale === 'es', i = es ? 1 : 0;
  const t = (en: string, spanish: string) => es ? spanish : en;
  const [entry, setEntry] = useState('');
  const answered = response !== undefined, right = response === question.answer;
  const typed = parseResponse(entry);
  const ready = validFresh(question, typed);
  return <section className={styles.question} data-fresh={question.id}>
    {question.choices ? <fieldset>
      <legend>{question.prompt[i]}</legend>
      {question.choices.map((choice, n) => <button key={n} type="button" data-choice={n} className={styles.choice}
        disabled={answered} data-result={!answered ? undefined : n === question.answer ? 'right' : n === response ? 'wrong' : undefined}
        onClick={() => onAnswer(n)}>
        <span>{String.fromCharCode(65 + n)}</span><strong>{choice[i]}</strong>
        {answered && n === question.answer && <span><Check aria-label={t('Correct answer', 'Respuesta correcta')} size={21}/></span>}
        {answered && n === response && !right && <span>{t('Your answer', 'Tu respuesta')}</span>}
      </button>)}
    </fieldset> : <form className={styles.independent} onSubmit={event => {
      event.preventDefault();
      if (!answered && ready) onAnswer(typed);
    }}>
      <div className={styles.responses}><label>{question.prompt[i]}
        <input type="text" inputMode="numeric" autoComplete="off" data-fresh-field readOnly={answered}
          value={answered ? format.format(response) : entry} onChange={event => setEntry(event.target.value)}/>
      </label></div>
      {!answered && <button type="submit" className={styles.send} data-fresh-send disabled={!ready}>
        <Send size={17} aria-hidden="true"/>{t('Check my answer', 'Comprobar mi respuesta')}</button>}
    </form>}
    {!answered && <p className={styles.reminder}>
      {t('You get one try on each question.', 'Tienes un intento en cada pregunta.')}</p>}
    <div aria-live="polite" role="status" className={styles.feedback}
      data-feedback={!answered ? 'none' : right ? 'correct' : 'retry'} data-fresh-result={answered ? right : undefined}>
      {answered && <><b>{right ? t('Correct!', '¡Correcto!') : t('Not yet.', 'Todavía no.')}</b> {question.why[i]}</>}
      {result && <p data-fresh-score={result.correct}>{t(`You got ${result.correct} of ${result.total} new questions.`,
        `Acertaste ${result.correct} de ${result.total} preguntas nuevas.`)}</p>}
    </div>
  </section>;
}
