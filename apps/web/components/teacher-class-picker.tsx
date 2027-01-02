'use client';

import {UsersRound} from 'lucide-react';

import {useTeacherClass} from '@/hooks/use-teacher-class';
import {selectTeacherClass} from '@/lib/teacher-workspace-state';

import styles from './teacher-class-picker.module.css';

/** One choice for Today, Skill mastery and Lesson prep. */
export function TeacherClassPicker({locale}: {locale: 'en' | 'es'}) {
  const {classes, current} = useTeacherClass();
  const es = locale === 'es';
  return (
    <label className={styles.picker} data-teacher-class={current.id}>
      <UsersRound aria-hidden="true" size={18} />
      {es ? 'Clase' : 'Class'}
      <select value={current.id} onChange={(event) => selectTeacherClass(event.target.value)}>
        {classes.map(({id, name}) => <option key={id} value={id}>{name[es ? 1 : 0]}</option>)}
      </select>
    </label>
  );
}
