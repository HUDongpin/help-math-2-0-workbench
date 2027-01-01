import type {ComponentType} from 'react';

import type {TeacherClass} from './teacher-class-sample';
import type {TeacherLesson} from './teacher-lesson';
import type {TeacherClassChoices} from './teacher-workspace-state';
import type {PilotData, PilotTopic} from './texas-pilot';

type Locale = 'en' | 'es';

/**
 * The Teacher Console's Texas parts. Only the local pilot passes them in, so
 * a release build of the console never includes the pilot's code.
 */
export type TeacherTeksTools = Readonly<{
  pilot: PilotData;
  LessonPanel: ComponentType<{
    choices: TeacherClassChoices; current: TeacherClass; lesson: TeacherLesson; locale: Locale; pilot: PilotData;
  }>;
  PathProgress: ComponentType<{current: TeacherClass; locale: Locale; topic: PilotTopic}>;
}>;
