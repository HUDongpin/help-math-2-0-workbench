import {ArrowRight, CalendarDays} from 'lucide-react';

import {G4_L3_LESSON, type G4L3Locale} from '@/lib/g4-l3-lesson-navigation';

import styles from './teacher-studio-hero.module.css';

export function TeacherStudioHero({locale, onPlan}: {locale: G4L3Locale; onPlan: () => void}) {
  const es = locale === 'es';
  return (
    <div className={styles.hero}>
      <div className={styles.copy}>
        <div className={styles.kicker}>
          {es
            ? 'Grado 4 \u00a0 · \u00a0 Período 2 \u00a0 · \u00a0 Lección 3'
            : 'Grade 4 \u00a0 · \u00a0 Period 2 \u00a0 · \u00a0 Lesson 3'}
        </div>
        <h1 id="studio-title" lang="en" className={styles.title}>{G4_L3_LESSON.titleEnglish}</h1>
        <p>{es ? '¿Cómo representarías tres grados bajo cero?' : 'How would you show three degrees below zero?'}</p>
        <button type="button" onClick={onPlan}>
          <CalendarDays size={18} strokeWidth={1.9} aria-hidden="true" />
          {es ? 'Planificar mañana' : 'Plan tomorrow'}
          <ArrowRight size={18} strokeWidth={1.9} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
