import 'server-only';

import {notFound} from 'next/navigation';
import type {ReactNode} from 'react';

import {resolveTexasNovaCapabilities} from '@/lib/nova-capabilities.server';
import type {TeacherTeksTools} from '@/lib/teacher-teks-tools';
import {reviewStep} from '@/lib/texas-pilot';
import {localPilot} from '@/lib/texas-pilot.server';
import {LessonTeksPanel, PathProgress} from './class-teks';
import {TexasLesson, TexasPilotBar, TexasPilotFrame} from './texas-pilot-client';

type Query = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

/** The requested pilot screen, or the link shown above the ordinary home page. */
export function texasPilotPage({locale, query, host}: {
  locale: 'en' | 'es'; query: Query; host: string | null;
}): {screen: ReactNode; entry: ReactNode; teacherTexas: TeacherTeksTools} | null {
  const pilot = localPilot(host);
  if (!pilot) return null;
  const screen = first(query.screen);
  const selected = first(query.pilot);
  const teacherTexas = {pilot, LessonPanel: LessonTeksPanel, PathProgress};
  const entry = <TexasPilotBar locale={locale} pilot={pilot} />;
  if (screen === 'texas' || screen === 'galaxy') {
    return {entry, teacherTexas, screen: <TexasPilotFrame locale={locale} pilot={pilot} requestedTopic={selected} screen={screen} />};
  }
  if (screen !== 'texas-lesson') return {entry, teacherTexas, screen: null};

  const topic = pilot.topics.find(item => item.id === selected);
  const step = first(query.step);
  const part = first(query.part);
  const review = first(query.review);
  const target = topic?.steps.find(item => step && item.codes.includes(step));
  if (!topic || (step && !target)) notFound();
  if (part && (!step || !/^[1-9]\d?$/.test(part))) notFound();
  if (review && (!target || !reviewStep(pilot, target, review))) notFound();
  return {entry, teacherTexas, screen: <TexasLesson key={[locale, topic.id, step, part, review].join(':')}
    locale={locale} pilot={pilot} topic={topic} requestedCode={step}
    novaCapabilities={resolveTexasNovaCapabilities(topic)}
    requestedPage={part ? Number(part) - 1 : undefined} review={review} />};
}
