import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {notFound} from 'next/navigation';

import {LearningPlatformWorkspace} from '@/components/learning-platform-workspace';
import {TexasLesson} from '@/components/texas/texas-lesson';
import {reviewStep} from '@/lib/texas-pilot';
import {pilotHost} from '@/lib/texas-pilot-access';
import {localPilot} from '@/lib/texas-pilot.server';
import {isLocale} from '@/content';
import {readAuthSession} from '@/lib/clerk-auth-session.server';
import {
  allLearningLessons,
  availableLearningLessons,
} from '@/lib/learning-lesson-availability.server';
import {lastLessonFor} from '@/lib/last-lesson';
import {createPageMetadata} from '@/lib/metadata';
import {practiceMode} from '@/lib/student-practice';
import {
  isMigrationStatusAvailable,
  isMigrationStatusDesignerViewRequested,
} from '@/lib/migration-status-access';
import {
  EMPTY_NOVA_CLIENT_CAPABILITIES,
} from '@/lib/nova-capabilities';
import {resolveNovaClientCapabilities, resolveTexasNovaCapabilities} from '@/lib/nova-capabilities.server';
import {
  isModernWideShellEnabled,
  resolveWholeLessonHostPresentation,
} from '@/lib/whole-lesson-host-presentation';
import {teacherConsoleAccess} from '@/lib/teacher-console-access';
import {teacherLessons} from '@/lib/teacher-lessons.server';
import {findWholeLessonCourseRegistration} from '@/lib/whole-lesson-course-registry';

type WorkspaceQuery = Record<string, string | string[] | undefined>;

const NOVA_HOME_COURSE_PRIORITY = Object.freeze([
  [4, 3],
  [5, 4],
  [3, 2],
  [4, 5],
  [4, 10],
  [4, 11],
  [5, 3],
  [5, 5],
] as const);

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function workspaceState(query: WorkspaceQuery, designerToolsVisible: boolean, texas: boolean, teacherAllowed: boolean) {
  const role = teacherAllowed && first(query.role) === 'teacher'
    ? 'teacher' as const
    : 'student' as const;
  const requested = first(query.screen);
  const allowed = role === 'teacher'
    ? designerToolsVisible ? ['studio', 'class', 'prep', 'lessons', 'notes'] as const : ['studio', 'class', 'prep', 'lessons'] as const
    : designerToolsVisible ? ['today', 'practice', 'words', 'lessons', 'notes'] as const : ['today', 'practice', 'words', 'lessons'] as const;
  const screen = texas && role === 'teacher' && requested === 'texas' ? 'texas' as const
    : texas && role === 'student' && requested === 'galaxy' ? 'galaxy' as const
    : allowed.find((candidate) => candidate === requested)
    ?? (role === 'teacher' ? 'studio' : 'today');
  return {role, screen};
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  if (!isLocale(locale)) notFound();
  const availableLessons = availableLearningLessons();
  let description = locale === 'es'
    ? 'Tu espacio bilingüe de HELP Math con práctica, vocabulario, apoyos de aprendizaje y límites de disponibilidad claros.'
    : 'Your bilingual HELP Math workspace with practice, vocabulary, learning supports, and clear availability boundaries.';
  if (availableLessons.length > 1) {
    description = locale === 'es'
      ? `Tu plataforma bilingüe de aprendizaje: abre ${availableLessons.length} lecciones modernas con animaciones y apoyos para aprender.`
      : `Your bilingual learning platform: open ${availableLessons.length} modern lessons with animation and learning supports.`;
  } else if (availableLessons.length === 1) {
    description = locale === 'es'
      ? 'Tu plataforma bilingüe de aprendizaje: abre una lección disponible con animaciones y apoyos para aprender.'
      : 'Your bilingual learning platform: open an available lesson with animation and learning supports.';
  }
  return createPageMetadata(locale, locale === 'es' ? {
    title: 'Aprende matemáticas con HELP Math',
    description,
  } : {
    title: 'Learn math with HELP Math',
    description,
  });
}

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<WorkspaceQuery>;
}) {
  const [{locale}, query] = await Promise.all([params, searchParams]);
  if (!isLocale(locale)) notFound();
  const authSession = await readAuthSession();
  const pilot = authSession.status === 'disabled' && process.env.HELP_MATH_TEXAS_PILOT === '1'
    ? localPilot(pilotHost(await headers())) : null;
  const selected = first(query.pilot);
  if (pilot && first(query.screen) === 'texas-lesson') {
    const topic = pilot.topics.find(p => p.id === selected);
    const step = first(query.step);
    const part = first(query.part);
    if (!topic || (step && !topic.steps.some(s => s.codes.includes(step)))) notFound();
    if (part && (!step || !/^[1-9]\d?$/.test(part))) notFound();
    const review = first(query.review);
    if (review) {
      const target = topic.steps.find(s=>step && s.codes.includes(step));
      if (!target || !reviewStep(pilot,target,review)) notFound();
    }
    return <TexasLesson key={`${locale}:${topic.id}:${step ?? ''}:${part ?? ''}:${review ?? ''}`} locale={locale} review={review}
      novaCapabilities={resolveTexasNovaCapabilities(topic)}
      pilot={pilot} topic={topic} requestedCode={step} requestedPage={part ? Number(part)-1 : undefined} />;
  }
  const migrationStatusAvailable = isMigrationStatusAvailable();
  const designerToolsVisible = migrationStatusAvailable
    && isMigrationStatusDesignerViewRequested(query.view);
  const teacherAllowed = teacherConsoleAccess(authSession.status) === 'sample';
  const state = workspaceState(query, designerToolsVisible, Boolean(pilot), teacherAllowed);
  const activity = practiceMode(first(query.activity));
  const availableLessons = availableLearningLessons();
  // The workspace's Today/Words/progress surfaces still use the historical
  // G4 L3 fixture. Never point that fixture at a shared middle-school route;
  // a generic lesson-session model must be introduced before a G6–G8 lesson
  // can become the active learner lesson.
  const legacyAvailableLessons = availableLessons.filter((lesson) =>
    lesson.moduleCode === undefined,
  );
  const allLessons = allLearningLessons();
  let novaCourseHref: string | null = null;
  let novaCapabilities = EMPTY_NOVA_CLIENT_CAPABILITIES;
  for (const [grade, lesson] of NOVA_HOME_COURSE_PRIORITY) {
    const learnerVisibleLesson = availableLessons.find(
      (candidate) => candidate.grade === grade && candidate.lesson === lesson,
    );
    if (!learnerVisibleLesson) continue;
    const registration = findWholeLessonCourseRegistration(grade, lesson);
    if (
      !registration ||
      registration.descriptor.releaseId !== learnerVisibleLesson.releaseId
    ) continue;
    const capabilities = resolveNovaClientCapabilities({
      grade,
      lesson,
      releaseId: registration.descriptor.releaseId,
      hostPresentation: resolveWholeLessonHostPresentation({
        declared: registration.descriptor.visualSkin.presentations,
        enabled: isModernWideShellEnabled(),
      }),
    });
    if (!capabilities.text) continue;
    novaCourseHref = learnerVisibleLesson.href;
    novaCapabilities = capabilities;
    break;
  }
  const starterCourse = legacyAvailableLessons.find((lesson) =>
    lesson.grade === 4 && lesson.lesson === 3
  ) ?? legacyAvailableLessons[0];
  const starter = starterCourse &&
    findWholeLessonCourseRegistration(starterCourse.grade, starterCourse.lesson);
  return <LearningPlatformWorkspace
    allLessons={allLessons}
    authStatus={authSession.status}
    availableLessons={availableLessons}
    designerToolsVisible={designerToolsVisible}
    initialPracticeMode={activity}
    initialRole={state.role}
    initialScreen={state.screen}
    initialSkillPractice={state.screen === 'lessons' && first(query.practice) === 'ccss'}
    teacherAllowed={teacherAllowed}
    teacherRefused={!teacherAllowed && first(query.role) === 'teacher'}
    texasPilot={pilot}
    initialTexasTopic={pilot ? selected : undefined}
    key={`${locale}:${state.role}:${state.screen}:${activity}:${designerToolsVisible ? 'designer' : 'learner'}`}
    locale={locale}
    migrationStatusAvailable={migrationStatusAvailable}
    teacherLessons={teacherAllowed ? teacherLessons(legacyAvailableLessons) : []}
    novaCapabilities={novaCapabilities}
    novaCourseHref={novaCourseHref}
    starterLesson={starter ? lastLessonFor(starter) : null}
  />;
}
