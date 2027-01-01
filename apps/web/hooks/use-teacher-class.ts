'use client';

import {useMemo, useSyncExternalStore} from 'react';

import {useTrialDemo} from '@/components/auth/trial-demo';
import {
  parseSchoolClasses,
  readSchoolClassesRaw,
  SCHOOL_CLASSES,
  subscribeSchoolClasses,
} from '@/lib/school-sign-in-demo';
import {importedClass, SAMPLE_CLASSES} from '@/lib/teacher-class-sample';
import {
  readTeacherWorkspace,
  readTeacherWorkspaceOnServer,
  subscribeTeacherWorkspace,
} from '@/lib/teacher-workspace-state';

/** Classes the demo teacher imported in this tab. */
export function useImportedClassIds() {
  const raw = useSyncExternalStore(subscribeSchoolClasses, readSchoolClassesRaw, () => null);
  return useMemo(() => parseSchoolClasses(raw), [raw]);
}

/** The teacher's classes, the one being shown, and the choices saved for it. */
export function useTeacherClass() {
  const saved = useSyncExternalStore(
    subscribeTeacherWorkspace, readTeacherWorkspace, readTeacherWorkspaceOnServer,
  );
  const imported = useImportedClassIds();
  const teacher = useTrialDemo()?.schoolUser?.role === 'teacher';
  const classes = useMemo(() => [
    ...SAMPLE_CLASSES,
    ...(teacher ? SCHOOL_CLASSES.filter(({id}) => imported.includes(id)).map(importedClass) : []),
  ], [imported, teacher]);
  // A class that was removed or belongs to another person falls back to the first.
  const current = classes.find(({id}) => id === saved.classId) ?? SAMPLE_CLASSES[0];
  return {classes, current, choices: saved.classes[current.id] ?? {}};
}
