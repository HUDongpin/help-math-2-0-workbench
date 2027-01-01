import {ArrowRight, CalendarDays} from 'lucide-react';

import type {TeacherClass} from '@/lib/teacher-class-sample';
import type {TeacherLesson} from '@/lib/teacher-lesson';

import styles from './teacher-studio-hero.module.css';

export function TeacherStudioHero({current, lesson, locale, onPlan}: {
  current: TeacherClass;
  lesson: TeacherLesson | null;
  locale: 'en' | 'es';
  onPlan: () => void;
}) {
  const es = locale === 'es';
  const lang = es ? 1 : 0;
  const place = [
    `${es ? 'Grado' : 'Grade'} ${current.grade}`,
    current.period[lang],
    ...(lesson ? [`${es ? 'Lección' : 'Lesson'} ${lesson.number}`] : []),
  ].join(' \u00a0 · \u00a0 ');
  const title = lesson && (es && lesson.titleSpanish ? lesson.titleSpanish : lesson.title);
  return (
    <div className={styles.hero}>
      <div className={styles.copy}>
        <div className={styles.kicker}>{place}</div>
        <h1 id="studio-title" lang={title ? (es && lesson?.titleSpanish ? 'es' : 'en') : undefined} className={styles.title}>
          {title ?? (es ? 'Lista para empezar' : 'Ready to start')}
        </h1>
        <p>{current.results?.question[lang] ?? (es
          ? 'Esta clase aún no tiene resultados. Elige su primera lección.'
          : 'This class has no results yet. Choose its first lesson.')}</p>
        {es && lesson?.titleSpanishDraft && <small>Título traducido. Falta la revisión.</small>}
        <button type="button" onClick={onPlan}>
          <CalendarDays size={18} strokeWidth={1.9} aria-hidden="true" />
          {current.lesson
            ? (es ? 'Planificar el próximo día' : 'Plan next school day')
            : (es ? 'Planificar la primera lección' : 'Plan first lesson')}
          <ArrowRight size={18} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
