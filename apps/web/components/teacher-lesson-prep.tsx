'use client';

import {Check, CircleCheck, ClipboardCheck, Languages, Printer} from 'lucide-react';
import {useState} from 'react';

import {G4_L3_LESSON, type G4L3Locale} from '@/lib/g4-l3-lesson-navigation';
import {useTeacherWorkspace} from '@/hooks/use-teacher-workspace';
import {LEARNING_SECTIONS, WORDS_G4_L3} from '@/lib/learning-platform-sample-data';
import {TEACHER_CLASS} from '@/lib/teacher-class-sample';
import {summarizeClass} from '@/lib/teacher-class-summary';
import {toggleTeacherWorkspace} from '@/lib/teacher-workspace-state';

import styles from './teacher-lesson-prep.module.css';

const vocabulary = WORDS_G4_L3.filter((word) => !word.en.includes('Practice'));
const periodMinutes = 45;

const classSummary = summarizeClass(TEACHER_CLASS);

function Tick() {
  return <span aria-hidden="true" className={styles.tick}><Check size={16} strokeWidth={3} /></span>;
}

export function TeacherPrepScreen({locale}: {locale: G4L3Locale}) {
  const spanish = locale === 'es';
  const {steps: selected, words} = useTeacherWorkspace();
  const [assigned, setAssigned] = useState(false);
  const steps = LEARNING_SECTIONS.filter((section) => selected.includes(section.code));
  const pages = steps.reduce((sum, section) => sum + section.pages, 0);
  const minutes = Math.round(pages * 1.45);
  const pageCount = (count: number) => spanish
    ? `${count} ${count === 1 ? 'página' : 'páginas'}`
    : `${count} ${count === 1 ? 'page' : 'pages'}`;

  return <section aria-labelledby="prep-title" className={styles.prep} data-workspace-screen="prep">
    <div className={styles.heading}>
      <div>
        <h1 id="prep-title" lang="en" aria-label="Grade 4, Lesson 3 — Negative Numbers">
          {G4_L3_LESSON.titleEnglish}
        </h1>
        <p>{spanish ? 'Grado 4 · Lección 3 · Miércoles' : 'Grade 4 · Lesson 3 · Wednesday'} · {periodMinutes} min</p>
        {spanish && !G4_L3_LESSON.titleSpanish &&
          <small className={styles.warning}>Título en inglés. La fuente no incluye un título en español.</small>}
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />{spanish ? 'Imprimir plan' : 'Print plan'}
        </button>
        <button
          aria-describedby="prep-preview-note"
          aria-pressed={assigned}
          disabled={!steps.length}
          onClick={() => setAssigned((current) => !current)}
          type="button"
        >
          {assigned ? <CircleCheck size={18} aria-hidden="true" /> : <ClipboardCheck size={18} aria-hidden="true" />}
          {assigned
            ? (spanish ? 'Asignación lista' : 'Assignment ready')
            : (spanish ? 'Asignar al Período 2' : 'Assign to Period 2')}
        </button>
      </div>
    </div>

    {assigned && <div className={styles.preview} role="status">
      <strong>{spanish ? 'Período 2 · Vista previa' : 'Period 2 · Assignment preview'}</strong>
      <p>{steps.map((section) => section[locale]).join(' → ')}</p>
      {words.length > 0 && <p>{vocabulary.filter((word) => words.includes(word.en))
        .map((word) => `${word.en} / ${word.es}`).join(' · ')}</p>}
      <small>{spanish ? 'No se envió ninguna tarea.' : 'No assignment was sent.'}</small>
    </div>}

    <div className={styles.grid}>
      <article className={styles.panel}>
        <div className={styles.line}>
          <h2>{spanish ? 'Secuencia de la lección' : 'Lesson sequence'}</h2>
          <span className={styles.count}>{steps.length} / {LEARNING_SECTIONS.length}</span>
        </div>
        <div className={styles.time} aria-live="polite" aria-atomic="true">
          <div className={styles.line}>
            <strong>{pageCount(pages)}</strong>
            <span>{spanish ? 'Unos' : 'About'} {minutes} min</span>
          </div>
          <div aria-hidden="true" className={styles.track}>
            <span style={{width: `${Math.min(100, minutes / periodMinutes * 100)}%`}} />
          </div>
          {minutes > periodMinutes && <small className={styles.warning}>
            {spanish ? 'Se supera el tiempo de clase en' : 'Over the class period by'} {minutes - periodMinutes} min
          </small>}
          {!steps.length && <small>{spanish
            ? 'Elige al menos un paso para preparar la asignación.'
            : 'Select at least one step to preview the assignment.'}</small>}
        </div>
        {LEARNING_SECTIONS.map((section, index) => <button
          aria-pressed={selected.includes(section.code)}
          className={styles.option}
          key={section.code}
          onClick={() => {
            toggleTeacherWorkspace('steps', section.code);
            setAssigned(false);
          }}
          type="button"
        >
          <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
          <span className={styles.name}>
            {section[locale]}
            {['TI', 'TS', 'FQ'].includes(section.code) &&
              <small>{spanish ? 'Nova Tutor solo da pistas' : 'Nova Tutor gives hints only'}</small>}
          </span>
          <small>{pageCount(section.pages)}</small>
          <Tick />
        </button>)}
        <p className={styles.note} id="prep-preview-note">{spanish
          ? 'Solo vista previa. Tu selección se guarda en este navegador y no se envía a la clase.'
          : 'Preview only. Your selections are saved in this browser and won’t be sent to the class.'}</p>
      </article>

      <div className={styles.aside}>
        <article className={styles.panel}>
          <h2>{spanish ? 'Vocabulario para enseñar antes' : 'Words to pre-teach'}</h2>
          {vocabulary.map((word) => <button
            aria-pressed={words.includes(word.en)}
            className={styles.option}
            key={word.en}
            onClick={() => {
              toggleTeacherWorkspace('words', word.en);
              setAssigned(false);
            }}
            type="button"
          >
            <span className={styles.name} lang="en">{word.en}</span>
            <span className={styles.translation} lang="es">{word.es}</span>
            <Tick />
          </button>)}
        </article>
        <article className={styles.panel}>
          <div className={styles.label}><Languages size={18} aria-hidden="true" />
            {spanish ? 'Objetivo de lenguaje' : 'Language objective'}
          </div>
          <h2>{spanish ? 'Describir una temperatura' : 'Describe a temperature'}</h2>
          <p>{spanish
            ? <>Describe una temperatura con <i lang="en">above zero</i> o <i lang="en">below zero</i> en una oración completa.</>
            : <>Describe a temperature using <i>above zero</i> or <i>below zero</i> in a complete sentence.</>}</p>
          <div className={styles.example}>
            <p lang="en">Three degrees <b>below zero</b> is −3°.</p>
            <p lang="es">Tres grados <b>bajo cero</b> son −3°.</p>
          </div>
        </article>
      </div>

      <article className={styles.panel}>
        <h2>{spanish ? 'Objetivo de contenido' : 'Content objective'}</h2>
        <p>{spanish
          ? 'Ubica números positivos y negativos en una recta numérica y explica qué separa el cero.'
          : 'Locate positive and negative numbers on a number line and explain what zero separates.'}</p>
        <div className={styles.example}>
          <p lang="en">______ is <b>below</b> zero, so I write ______.</p>
          <p lang="es">______ está <b>bajo</b> cero, entonces escribo ______.</p>
          <p lang="en">On the number line, ______ is to the <b>left of</b> zero.</p>
          <p lang="es">En la recta numérica, ______ está a la <b>izquierda</b> del cero.</p>
        </div>
      </article>
      <article className={styles.panel}>
        <h2>{spanish ? 'Notas de la clase de ejemplo' : 'Sample class notes'}</h2>
        <ul className={styles.insights}>
          <li>{spanish
            ? <><strong>{classSummary.strongNumberLine} estudiantes</strong> tienen un nivel sólido en la recta numérica (80% o más). Pueden comenzar en <i lang="en">Learn It</i>.</>
            : <><strong>{classSummary.strongNumberLine} students</strong> are Strong on the number line (80% or higher). Let them start at <i>Learn It</i>.</>}</li>
          <li>{spanish
            ? <><strong>{classSummary.startingNegatives} estudiantes</strong> tienen un nivel inicial en números negativos (menos de 50%). Las páginas de <i lang="en">Owing</i> dan más práctica.</>
            : <><strong>{classSummary.startingNegatives} students</strong> are Starting in negative numbers (below 50%). The <i>Owing</i> pages give more practice.</>}</li>
          <li>{spanish
            ? <><strong>{classSummary.startingEnglishLearners} de ellos</strong> son aprendices de inglés. Enseña la palabra inglesa <i lang="en">below</i> con el termómetro.</>
            : <><strong>{classSummary.startingEnglishLearners} of them</strong> are English learners. Introduce the word <i>below</i> with the thermometer.</>}</li>
        </ul>
      </article>
    </div>
  </section>;
}
