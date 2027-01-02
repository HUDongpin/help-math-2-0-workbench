'use client';

import {Moon, Sun} from 'lucide-react';
import Image from 'next/image';
import {useLayoutEffect, useState} from 'react';

import {TrialAccount, useTrialDemo} from '@/components/auth/trial-demo';
import {TeacherClassPicker} from '@/components/teacher-class-picker';
import {useSpanishSupport} from '@/hooks/use-spanish-support';
import {Link} from '@/i18n/navigation';
import {galaxyHref, lessonHref, teacherHref, type PilotData} from '@/lib/texas-pilot';
import {lessonLearner} from '@/lib/texas-learners';
import {ClassTeksPanel} from './class-teks';
import {KnowledgeGalaxy} from './knowledge-galaxy';
import styles from './texas-pilot-frame.module.css';
import {TexasStudio} from './texas-studio';
import {useTexasProgress, useViewedLearner} from './use-texas-progress';

type Locale = 'en' | 'es';
type Theme = 'light' | 'dark';
type FrameProps = {pilot: PilotData; locale: Locale; screen: 'texas' | 'galaxy'; requestedTopic?: string};

// The same saved choice as the learning workspace.
const THEME_KEY = 'helpmath:learning-workspace-theme:v1';
const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';

function useWorkspaceTheme() {
  const [theme, setTheme] = useState<Theme>('light');
  useLayoutEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(THEME_KEY);
    } catch {
      // Use the page or system theme when storage is unavailable.
    }
    const page = document.documentElement.dataset.learningPlatformTheme;
    const next = isTheme(saved) ? saved : isTheme(page) ? page
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.dataset.learningPlatformTheme = next;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setTheme(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const change = () => {
    const next: Theme = theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.learningPlatformTheme = next;
    setTheme(next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // The choice still applies to this page.
    }
  };
  return {theme, change};
}

/** Whose work the pilot screens show. A signed-in practice teacher chooses a student. */
function useScreenLearner() {
  const trial = useTrialDemo();
  const {learner, choose} = useViewedLearner();
  return trial?.role === 'teacher' ? {learner: learner.id, choose} : {learner: lessonLearner(trial).id, choose: undefined};
}

/** The pilot's teacher and galaxy screens, kept apart from the public workspace. */
export function TexasPilotFrame({pilot, locale, screen, requestedTopic}: FrameProps) {
  const es = locale === 'es';
  const t = (en: string, spanish: string) => es ? spanish : en;
  const {theme, change} = useWorkspaceTheme();
  const spanishOn = useSpanishSupport() || screen === 'texas';
  const {learner, choose} = useScreenLearner();
  const {progress, record, ready, temporary} = useTexasProgress(pilot, locale, learner);
  const assigned = pilot.topics.find(topic => topic.id === progress.assigned);
  const topic = pilot.topics.find(item => item.id === requestedTopic) ?? assigned ?? pilot.topics[0]!;
  const href = screen === 'texas' ? teacherHref(topic.id) : galaxyHref(topic.id);
  return <div className={styles.frame} data-texas-frame={screen} data-theme={theme}>
    <header className={styles.header}>
      <div className={styles.headerRow}>
        <Link className={styles.brand} href="/">
          <Image alt="" height={40} priority src="/brand/help-math-2-logo.png" width={40} />HELP Math
        </Link>
        <nav aria-label={t('Texas pilot', 'Piloto de Texas')} className={styles.links}>
          <Link aria-current={screen === 'texas' ? 'page' : undefined} data-texas-nav="studio" href={teacherHref(topic.id)}>
            {t('Teacher planning', 'Planificación docente')}</Link>
          <Link aria-current={screen === 'galaxy' ? 'page' : undefined} data-texas-nav="galaxy" href={galaxyHref(topic.id)}>
            {t('Knowledge Galaxy', 'Galaxia del conocimiento')}</Link>
          {ready && assigned && <Link data-texas-nav="lesson" href={lessonHref(assigned.id)}>{t('My lesson', 'Mi lección')}</Link>}
        </nav>
        <div className={styles.tools}>
          {spanishOn && <>
            <Link aria-current={es ? undefined : 'true'} href={href} locale="en">EN</Link>
            <Link aria-current={es ? 'true' : undefined} href={href} locale="es">ES</Link>
          </>}
          <button className={styles.theme} onClick={change} type="button"
            aria-label={theme === 'light' ? t('Switch to dark theme', 'Cambiar a tema oscuro') : t('Switch to light theme', 'Cambiar a tema claro')}>
            {theme === 'light' ? <Moon aria-hidden="true" size={20} /> : <Sun aria-hidden="true" size={20} />}
          </button>
        </div>
        <TrialAccount />
      </div>
    </header>
    <main aria-busy={!ready} className={styles.main} id="main-content" tabIndex={-1}>
      {ready && (screen === 'texas'
        ? <>
          <TeacherClassPicker locale={locale} />
          <ClassTeksPanel locale={locale} pilot={pilot} topic={topic} />
          <TexasStudio pilot={pilot} topic={topic} locale={locale} progress={progress} temporary={temporary}
            learner={learner} onLearner={choose}
            onAssign={id => record({type: 'assign', topic: id})}
            onJudge={(step, decision) => record({type: 'judge', topic: topic.id, step, decision})} />
          </>
        : <KnowledgeGalaxy key={learner + topic.id} pilot={pilot} topic={topic} progress={progress} locale={locale} />)}
    </main>
  </div>;
}

/** A way into the pilot from the home page. Shown only while the local pilot is on. */
export function TexasPilotBar({pilot, locale}: {pilot: PilotData; locale: Locale}) {
  const es = locale === 'es';
  const {progress} = useTexasProgress(pilot, locale, useScreenLearner().learner);
  const assigned = pilot.topics.find(topic => topic.id === progress.assigned);
  const id = (assigned ?? pilot.topics[0]!).id;
  return <nav aria-label={es ? 'Piloto de Texas' : 'Texas pilot'} className={styles.bar} data-texas-entry>
    <strong>{es ? 'Piloto Texas TEKS · solo en este equipo' : 'Texas TEKS pilot · this computer only'}</strong>
    <Link href={galaxyHref(id)}>{es ? 'Galaxia del conocimiento' : 'Knowledge Galaxy'}</Link>
    <Link href={teacherHref(id)}>{es ? 'Planificación docente' : 'Teacher planning'}</Link>
    {assigned && <Link href={lessonHref(assigned.id)}>{es ? 'Mi lección' : 'My lesson'}</Link>}
  </nav>;
}
