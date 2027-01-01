'use client';

import {useEffect, useId, useRef, useState, type FormEvent} from 'react';
import {ArrowRight, Check, Languages, Pause, Play, RotateCcw, Volume2, VolumeX, X} from 'lucide-react';
import {GeometryModel} from './geometry';
import {NumberModel} from './numbers';
import {PolygonModel} from './polygons';
import {lessons, explain, type LessonKey} from './content';
import type {SupplementLesson} from './types';
import type {ModelNarration} from './model-lines';
import {questionCues, useNarration} from './use-narration';
import styles from './supplement.module.css';

function Model({lesson, spanish, narrate}: {lesson: LessonKey; spanish: boolean; narrate: ModelNarration}) {
  if (lesson === 'shared-geo001-l02') return <PolygonModel spanish={spanish} narrate={narrate} />;
  if (lesson === 'shared-geo001-l03' || lesson === 'shared-geo001-l08') {
    return <GeometryModel lesson={lesson} spanish={spanish} narrate={narrate} />;
  }
  return <NumberModel lesson={lesson} spanish={spanish} narrate={narrate} />;
}

function Practice({lesson, spanish, voice}: {
  lesson: LessonKey; spanish: boolean; voice: ReturnType<typeof useNarration>;
}) {
  const content: SupplementLesson = lessons[lesson];
  const lang = spanish ? 1 : 0;
  const [index, setIndex] = useState(0);
  const [firstTry, setFirstTry] = useState(0);
  const [retried, setRetried] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'retry' | null>(null);
  const [writing, setWriting] = useState('');
  const [compare, setCompare] = useState(false);
  const question = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = content.steps[index];
  const complete = feedback === 'correct';
  const prefix = 'q' + (index + 1);
  const {speaking} = voice;
  const readQuestion = () => voice.start(step ? questionCues(lesson, index) : ['explain'], {manual: true});
  useEffect(() => {
    if (index > 0) question.current?.focus();
  }, [index]);
  useEffect(() => {
    if (complete) next.current?.focus();
  }, [complete]);

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (complete) return;
    const values = new FormData(event.currentTarget);
    const correct = 'equation' in step
      ? Number(values.get('known')) === step.equation.known &&
        Number(values.get('total')) === step.equation.total &&
        Number(values.get('solution')) === step.equation.total - step.equation.known
      : values.get('choice') === String(step.answer);
    if (correct && !retried) setFirstTry(firstTry + 1);
    if (!correct) setRetried(true);
    setFeedback(correct ? 'correct' : 'retry');
    voice.start([prefix + (correct ? '-correct' : '-retry')]);
  }

  function advance() {
    setIndex(index + 1);
    setFeedback(null);
    setRetried(false);
    voice.start(index + 1 === content.steps.length
      ? ['score-' + firstTry, 'explain'] : questionCues(lesson, index + 1));
  }

  return <div className={styles.body}>
    <section className={styles.explore} aria-label={spanish ? 'Explora' : 'Explore'}>
      <div className={styles.readRow}>
        <p data-speaking={speaking === 'directions'}>{content.explanation[lang]}</p>
        <button type="button" data-listen="directions"
          aria-label={spanish ? 'Escuchar instrucciones' : 'Read instructions'}
          onClick={() => voice.start(['intro', 'directions'], {manual: true})}>
          <Volume2 size={19} />
        </button>
      </div>
      <div data-speaking={speaking.startsWith('model-')}>
        <Model lesson={lesson} spanish={spanish} narrate={cue => voice.start(['model-' + cue])} />
      </div>
    </section>
    <section className={styles.questions}>
      <div className={styles.progress} aria-hidden="true">
        {content.steps.map((_, i) =>
          <span key={i} data-done={i < index || (i === index && complete)} />)}
      </div>
      <div className={styles.readRow}>
        <p className={styles.tag} data-speaking={speaking.startsWith('score-')}>
          {step ? <>{spanish ? 'Pregunta' : 'Question'} {index + 1} / {content.steps.length}</>
            : <>{spanish ? 'Aciertos al primer intento' : 'Correct on the first try'} · {firstTry}/{content.steps.length}</>}
        </p>
        <button type="button" data-listen="question" onClick={readQuestion}
          aria-label={spanish ? 'Escuchar la pregunta' : 'Read question'}><Volume2 size={19} /></button>
      </div>
      {step ? <form key={index} onSubmit={check} onChange={(event) => {
        setFeedback(null);
        const target = event.target;
        if (target instanceof HTMLInputElement && target.name === 'choice') {
          voice.start([prefix + '-choice' + (Number(target.value) + 1)]);
        } else {
          voice.silence(['equation']);
        }
      }}>
        <h3 data-speaking={speaking === prefix + '-prompt'} tabIndex={-1} ref={question} id="skill-question">{step.prompt[lang]}</h3>
        <fieldset aria-labelledby="skill-question" disabled={complete}>
          {'choices' in step ? step.choices.map((choice, number) =>
            <label key={number} className={styles.choice} data-speaking={speaking === prefix + '-choice' + (number + 1)}>
              <input type="radio" required name="choice" value={number} />
              <span>{choice[lang]}</span>
            </label>) :
            <div className={styles.equation} data-speaking={speaking === 'equation'}>
              <div>x + <input name="known" aria-label={spanish ? 'Suma conocida' : 'Known sum'} inputMode="numeric" required pattern="[0-9]+" maxLength={3} />
                {' = '}<input name="total" aria-label={spanish ? 'Suma total' : 'Total sum'} inputMode="numeric" required pattern="[0-9]+" maxLength={3} /></div>
              <div>x = <input name="solution" aria-label={spanish ? 'Valor de x' : 'Value of x'} inputMode="numeric" required pattern="[0-9]+" maxLength={3} /></div>
            </div>}
        </fieldset>
        <div aria-live="polite" aria-atomic="true">
          {feedback && <p className={styles.feedback} data-feedback={feedback} data-speaking={speaking === prefix + '-' + feedback}>
            <b>{complete ? (spanish ? '¡Correcto!' : 'Correct!') : (spanish ? 'Inténtalo de nuevo.' : 'Try again.')}</b>
            {' '}{complete ? step.reason[lang] : step.hint[lang]}
          </p>}
        </div>
        {complete ? <button key="next" type="button" ref={next} className={styles.action}
          onClick={advance}>
          {index + 1 === content.steps.length ? (spanish ? 'Explica tu idea' : 'Explain your thinking')
            : (spanish ? 'Siguiente' : 'Next')} <ArrowRight size={18} />
        </button> : <button key="check" type="submit" className={styles.action}>
          <Check size={18}/>{spanish ? 'Comprobar' : 'Check answer'}
        </button>}
      </form> : <>
        <h3 data-speaking={speaking === 'explain'} tabIndex={-1} ref={question} id="skill-question">{explain[lesson].prompt[lang]}</h3>
        <textarea aria-labelledby="skill-question" value={writing} rows={5} maxLength={1200}
          onChange={(event) => setWriting(event.target.value)} />
        <p className={styles.note}>{spanish
          ? 'Revisa tu explicación con tu docente. Se borra al cerrar o reiniciar.'
          : 'Review your explanation with your teacher. It clears when you close or restart.'}</p>
        <button type="button" className={styles.action} aria-expanded={compare}
          disabled={!writing.trim() && !compare} onClick={() => {
            if (compare) voice.silence(['explain']);
            else voice.start(['example']);
            setCompare(!compare);
          }}>
          {compare ? (spanish ? 'Ocultar ejemplo' : 'Hide example')
            : (spanish ? 'Comparar con un ejemplo' : 'Compare with an example')}
        </button>
        {compare && <p className={styles.feedback} role="status" data-speaking={speaking === 'example'}>{explain[lesson].example[lang]}</p>}
      </>}
    </section>
  </div>;
}

export default function Supplement({englishOnly = false, lesson, initialSpanish, onClose}: {
  englishOnly?: boolean; lesson: LessonKey; initialSpanish: boolean; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [spanish, setSpanish] = useState(initialSpanish);
  const [attempt, setAttempt] = useState(0);
  const lang = spanish ? 1 : 0;
  const audio = useRef<HTMLAudioElement>(null);
  const voice = useNarration(audio, lesson, spanish);
  const playing = voice.state === 'playing';
  const muted = voice.state === 'muted';
  const playLabel = {
    playing: ['Pause', 'Pausar'], paused: ['Resume', 'Continuar'],
    ended: ['Listen again', 'Repetir audio'], blocked: ['Retry audio', 'Reintentar audio'],
    muted: ['Listen', 'Escuchar'],
  }[voice.state][lang];
  useEffect(() => {
    const active = dialog.current?.querySelector<HTMLElement>('[data-speaking=true]');
    if (active && !voice.speaking.startsWith('model-')) {
      active.scrollIntoView({block: 'nearest', behavior: 'instant'});
    }
  }, [voice.speaking]);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  function close() {
    voice.pause();
    dialog.current?.close();
    onClose();
  }
  return <dialog ref={dialog} lang={spanish ? 'es' : 'en'} aria-labelledby={title}
    className={styles.dialog} data-supplement={lesson}
    onCancel={(event) => {event.preventDefault(); close();}}>
    <audio ref={audio} preload="none" data-narration={voice.state} />
    <header className={styles.header}>
      {!englishOnly && <button type="button" onClick={() => {voice.switchLanguage(); setSpanish(!spanish);}} lang={spanish ? 'en' : 'es'}>
        <Languages size={18} />{spanish ? 'English' : 'Español'}
      </button>}
      <button type="button" aria-label={spanish ? 'Reiniciar' : 'Restart'}
        onClick={() => {setAttempt(attempt + 1); voice.intro(); dialog.current?.scrollTo(0, 0);}}>
        <RotateCcw size={18} /><span>{spanish ? 'Reiniciar' : 'Restart'}</span>
      </button>
      <button type="button" data-transport="play" aria-label={playLabel} title={playLabel} onClick={voice.togglePlay}>
        {playing ? <Pause size={18} /> : <Play size={18} />}<span>{playLabel}</span>
      </button>
      <button type="button" data-transport="mute" aria-pressed={muted}
        aria-label={spanish ? 'Silenciar narración' : 'Mute narration'} onClick={voice.toggleMute}>
        {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
      </button>
      <button type="button" aria-label={spanish ? 'Cerrar' : 'Close'} onClick={close}>
        <X size={21}/>
      </button>
    </header>
    {voice.state === 'blocked' && <p className={styles.error} role="alert">
      {spanish ? 'Audio en pausa. Pulsa reproducir para reintentar.' : 'Audio paused. Press play to retry.'}
    </p>}
    <div className={styles.intro} data-speaking={voice.speaking === 'intro'}>
      <h2 id={title}>{lessons[lesson].title[lang]}</h2>
      <p>{lessons[lesson].objective[lang]}</p>
    </div>
    <Practice key={attempt} lesson={lesson} spanish={spanish} voice={voice} />
  </dialog>;
}
