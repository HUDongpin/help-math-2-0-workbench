import {lessonDisplay} from '@/lib/lesson-display';
import Link from 'next/link';
import {ArrowRight, BookOpen} from 'lucide-react';

import type {Locale} from '@/content/types';
import {CONTROLLED_PREVIEW_COURSES} from '@/lib/controlled-current-js-preview';
import {isPublic1751Production} from '@/lib/current-js-1751-public-production';
import {SHARED_MODULE_TITLES, type SharedLessonCard} from '@/lib/shared-lesson-card';
import {spanishLessonTitle} from '@/lib/spanish-lesson-titles';
import styles from './controlled-preview-home.module.css';

export function ControlledPreviewHome({locale, sharedLessons = []}: {
  locale: Locale;
  sharedLessons?: readonly SharedLessonCard[];
}) {
  const spanish = locale === 'es';
  const publicCourses = isPublic1751Production();
  const grades = [3, 4, 5].map(grade => ({
    id: `grade-${grade}`,
    label: `${spanish ? 'Grado' : 'Grade'} ${grade}`,
    courses: CONTROLLED_PREVIEW_COURSES.filter(course => course.grade === grade).map(course => {
      const display = lessonDisplay(grade, course.lesson);
      return {
        ...course,
        id: `${grade}/${course.lesson}`,
        displayNumber: display.number,
        title: display[locale] ?? (spanish ? spanishLessonTitle(course.title) ?? course.title : course.title),
      };
    }),
  }));
  const modules = Object.entries(SHARED_MODULE_TITLES).map(([code, labels]) => ({
    id: code.toLowerCase(),
    label: labels[locale],
    courses: sharedLessons.filter(course => course.moduleCode === code).map(course => ({
      id: `shared/${code.toLowerCase()}/${course.lesson}`,
      href: course.href,
      displayNumber: course.lesson,
      title: course.title[locale],
      pageCount: course.activePageCount,
    })),
  })).filter(group => group.courses.length > 0);
  const groups = [...grades, ...modules];
  const courseCount = CONTROLLED_PREVIEW_COURSES.length + sharedLessons.length;
  const pageCount = CONTROLLED_PREVIEW_COURSES.reduce((sum, course) => sum + course.pageCount, 0)
    + sharedLessons.reduce((sum, course) => sum + course.activePageCount, 0);
  return <div className={styles.preview} data-controlled-preview-home="true" data-public-courses-home={publicCourses ? 'true' : undefined}>
    <header className={styles.header}>
      <Link className={styles.brand} href={spanish ? '/es' : '/'} aria-label="HELP Math">
        <BookOpen aria-hidden="true" size={26} />
        <span>HELP <strong>Math</strong></span>
      </Link>
      <nav className={styles.languages} aria-label={spanish ? 'Idioma' : 'Language'}>
        <Link href="/" lang="en" aria-current={!spanish ? 'page' : undefined}>EN</Link>
        <Link href="/es" lang="es" aria-current={spanish ? 'page' : undefined}>ES</Link>
      </nav>
    </header>
    <main id="main-content" className={styles.content}>
      <section className={styles.introduction} aria-labelledby="preview-title">
        <span className={styles.label}>{publicCourses ? (spanish ? 'APRENDE MATEMÁTICAS' : 'LEARN MATH') : (spanish ? 'VISTA PREVIA CONTROLADA' : 'CONTROLLED PREVIEW')}</span>
        <h1 id="preview-title">{publicCourses ? (spanish ? 'Explora tus lecciones.' : 'Explore your lessons.') : (spanish ? 'Revisa todas las lecciones.' : 'Review every lesson.')}</h1>
        <p>{publicCourses ? (spanish ? 'Elige una lección y aprende a tu ritmo con ejemplos y actividades.' : 'Choose a lesson and learn at your own pace with examples and activities.') : spanish
          ? 'Abre una lección para revisar sus páginas, los controles de reproducción y el audio disponible.'
          : 'Open a lesson to review its pages, playback controls, and available audio.'}</p>
        <div className={styles.scope} aria-label={spanish ? 'Lecciones disponibles' : 'Available lessons'}>
          <span><strong>{courseCount}</strong> {spanish ? 'lecciones' : 'lessons'}</span>
          <span><strong>{pageCount.toLocaleString(locale)}</strong> {spanish ? 'páginas' : 'pages'}</span>
          <span><strong>{modules.length ? '3–8' : '3–5'}</strong> {spanish ? 'grados' : 'grades'}</span>
        </div>
      </section>
      <nav className={styles.gradeNavigation} aria-label={spanish ? 'Ir a un grado o módulo' : 'Jump to a grade or module'}>
        {groups.map(({id, label}) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      {[grades, modules].map((band, index) => band.length > 0 && <section key={index}>
        {index === 1 && <h2 className={styles.sharedHeading}>
          {spanish ? 'Lecciones compartidas de los grados 6 a 8' : 'Shared lessons for Grades 6–8'}
        </h2>}
        <div className={index === 0 ? styles.grades : styles.modules}>
          {band.map(({id, label, courses}) => <section id={id} key={id} className={styles.grade} aria-labelledby={`${id}-title`}>
            <header className={styles.gradeHeader}>
              <h2 id={`${id}-title`}>{label}</h2>
              <p>{courses.length} {spanish ? 'lecciones' : 'lessons'} · {courses.reduce((sum, course) => sum + course.pageCount, 0)} {spanish ? 'páginas' : 'pages'}</p>
            </header>
            <ol className={styles.lessons}>
              {courses.map(course => <li key={course.id}>
                <Link className={styles.courseLink} href={`${spanish ? '/es' : ''}${course.href}`} prefetch={false}
                  data-preview-course={course.id} data-page-count={course.pageCount}>
                  <span className={styles.lessonNumber} aria-label={`${spanish ? 'Lección' : 'Lesson'} ${course.displayNumber}`}>{String(course.displayNumber).padStart(2, '0')}</span>
                  <span className={styles.courseName}><strong>{course.title}</strong><span>{course.pageCount} {spanish ? 'páginas' : 'pages'}</span></span>
                  <ArrowRight aria-hidden="true" size={19} />
                </Link>
              </li>)}
            </ol>
          </section>)}
        </div>
      </section>)}
      <footer className={styles.note}>
        <p>{publicCourses ? (spanish ? 'Puedes repetir los ejemplos cuando lo necesites.' : 'Replay examples whenever you need.') : spanish
          ? 'Esta vista previa reúne las páginas actuales en JavaScript. La revisión del comportamiento didáctico, del audio y la aprobación para publicar siguen siendo decisiones independientes.'
          : 'This preview brings together the current JavaScript pages. Teaching-behavior review, audio review, and approval to publish remain separate decisions.'}</p>
      </footer>
    </main>
  </div>;
}
