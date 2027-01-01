import {practiceMode, type PracticeMode} from './student-practice';

export type WorkspaceRole = 'student' | 'teacher';
export type WorkspaceScreen = 'today' | 'practice' | 'words' | 'lessons' | 'studio' | 'class' | 'prep' | 'notes';
export interface WorkspaceView {
  readonly activity: PracticeMode;
  readonly role: WorkspaceRole;
  readonly screen: WorkspaceScreen;
}

const SCREENS: Readonly<Record<WorkspaceRole, readonly WorkspaceScreen[]>> = {
  student: ['today', 'practice', 'words', 'lessons'],
  teacher: ['studio', 'class', 'prep', 'lessons'],
};

/** The address decides which workspace screen is open. */
export function workspaceView(
  query: {get(name: string): string | null},
  {designer, teacherAllowed = true, trialRole = null}: Readonly<{
    designer: boolean;
    /** False when real sign-in is on and the account is not a teacher's. */
    teacherAllowed?: boolean;
    trialRole?: WorkspaceRole | null;
  }>,
): WorkspaceView {
  const role = trialRole ?? (teacherAllowed && query.get('role') === 'teacher' ? 'teacher' : 'student');
  const allowed: WorkspaceScreen[] = [...SCREENS[role]];
  if (designer) allowed.push('notes');
  return {
    activity: practiceMode(query.get('activity') ?? undefined),
    role,
    screen: allowed.find(screen => screen === query.get('screen')) ?? allowed[0]!,
  };
}

/** The address of a screen, without the language path. Student home has no query. */
export function workspaceSearch(
  {activity, role, screen}: WorkspaceView,
  {designer, trialRole = null}: Readonly<{designer: boolean; trialRole?: WorkspaceRole | null}>,
): string {
  const query = new URLSearchParams();
  if (role !== 'student' || screen !== 'today') {
    if (!trialRole || screen !== 'lessons') query.set('role', role);
    query.set('screen', screen);
  }
  if (screen === 'practice' && activity !== 'stories') query.set('activity', activity);
  if (designer) query.set('view', 'designer');
  return query.size ? `?${query}` : '';
}
