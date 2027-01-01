'use client';

import {useEffect} from 'react';

import {rememberLastLesson, type LastLesson} from '@/lib/last-lesson';

/** Opening a lesson makes it the one shown on the student home page. */
export function RememberLesson({lesson}: {lesson: LastLesson}) {
  useEffect(() => rememberLastLesson(lesson), [lesson]);
  return null;
}
