import type {Metadata} from 'next';
import {lessonDisplay} from '@/lib/lesson-display';
import {pageAlternates} from '@/lib/metadata';
import {notFound} from 'next/navigation';
import {headers} from 'next/headers';

import {LessonMap} from '@/components/lesson-navigation';
import {Container} from '@/components/ui';
import {WholeLessonCoursePlayer} from '@/components/whole-lesson-course-player';
import {Link} from '@/i18n/navigation';
import {completeAnimations, getCatalog, isLessonReleasePublished, publishedAnimations} from '@/lib/catalog';
import {readAuthSession} from '@/lib/clerk-auth-session.server';
import {
  currentJsShowcasePublication,
  G5_L4_SHOWCASE_RELEASE_ID,
} from '@/lib/current-js-showcase-publication';
import {isG5L4ShowcaseAudioAuthorized} from '@/lib/g5-l4-preview-asset-policy';
import {controlledPreviewReleaseAvailable, isControlledCurrentJsPreview} from '@/lib/controlled-current-js-preview';
import {isG4L12PrivateAudioCalibrationAllowed} from '@/lib/g4-l12-private-audio-calibration-access.server';
import {readG4L12PrivateAudioCalibrationAssets} from '@/lib/g4-l12-private-audio-calibration-assets.server';
import {readG4L12Vb036PrivateBehavior} from '@/lib/g4-l12-vb036-private-behavior.server';
import {findLessonNavigationForRoute} from '@/lib/lesson-navigation';
import {findPageOnlyCurrentJsNavigationForRoute} from '@/lib/page-only-current-js-navigation.server';
import {protectedAtomicReleaseIdForScope} from '@/lib/lesson-release-publication';
import {
  isMigrationStatusAvailable,
  isMigrationStatusDesignerViewRequested,
} from '@/lib/migration-status-access';
import {isReviewerInstrumentationEnabled} from '@/lib/reviewer-instrumentation';
import {resolveNovaClientCapabilities} from '@/lib/nova-capabilities.server';
import {resolveNovaTutorMode} from '@/lib/tutor-integration';
import {
  isModernWideShellEnabled,
  resolveWholeLessonHostPresentation,
} from '@/lib/whole-lesson-host-presentation';
import {findWholeLessonCourseRegistration} from '@/lib/whole-lesson-course-registry';
import {
  resolveWholeLessonReleaseView,
  wholeLessonDescriptorMatchesNavigation,
} from '@/lib/whole-lesson-player-descriptor';

// Whole-lesson players mount only after descriptor/release cross-binding and
// the independent server publication or controlled-preview gate.

export const dynamic = 'force-dynamic';

type CourseParams = Promise<{locale: 'en' | 'es'; grade: string; lesson: string}>;

export async function generateMetadata({params}: {params: CourseParams}): Promise<Metadata> {
  const {locale, grade, lesson} = await params;
  if (!/^[3-5]$/.test(grade) || !/^[1-9]\d?$/.test(lesson)) return {};
  // Use the stable route ID even where the learner-facing lesson number differs.
  return {alternates: pageAlternates(locale, `/courses/${grade}/${lesson}`)};
}

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<{
    mode?: string | string[];
    preview?: string | string[];
    view?: string | string[];
  }>;
}) {
  const {locale, grade, lesson} = await params;
  const {mode, preview, view} = await searchParams;
  const previewCode = Array.isArray(preview) ? preview[0] : preview;
  const novaTutorMode = resolveNovaTutorMode(mode);
  const designerView = isMigrationStatusAvailable()
    && isMigrationStatusDesignerViewRequested(view);
  if (!/^[3-5]$/.test(grade) || !/^\d{1,2}$/.test(lesson)) notFound();

  const spanish = locale === 'es';
  const lessonNumber = Number(lesson);
  const display = lessonDisplay(Number(grade), lessonNumber);
  const developmentAuditPreview = process.env.NODE_ENV !== 'production';
  const catalog = getCatalog();
  const complete = completeAnimations(catalog);
  const published = publishedAnimations(catalog);

  const courseRegistration = findWholeLessonCourseRegistration(grade, lessonNumber);
  const catalogNavigation = findLessonNavigationForRoute(
    catalog,
    grade,
    lessonNumber,
  );
  const pageOnlyNavigation = findPageOnlyCurrentJsNavigationForRoute(
    grade,
    lessonNumber,
  );
  // Select the exact navigation that cross-binds to the registered course.
  // This admits a formal page-only manifest when a superseded catalog release
  // exists for the same grade/lesson without hiding schema-2 courses whose
  // current page-only release already lives in the catalog itself.
  const releaseDescriptor = courseRegistration
    ? [catalogNavigation, pageOnlyNavigation].find(
        (candidate) => candidate && wholeLessonDescriptorMatchesNavigation(
          courseRegistration.descriptor,
          candidate,
        ),
      )
    : catalogNavigation ?? pageOnlyNavigation;
  const protectedReleaseId = protectedAtomicReleaseIdForScope(Number(grade), lessonNumber);
  if (!releaseDescriptor && protectedReleaseId) notFound();
  if (courseRegistration) {
    if (
      !releaseDescriptor ||
      !wholeLessonDescriptorMatchesNavigation(
        courseRegistration.descriptor,
        releaseDescriptor,
      )
    ) {
      notFound();
    }

    const auditPreview = developmentAuditPreview;
    const releasePublished = isLessonReleasePublished(
      catalog,
      courseRegistration.descriptor.releaseId,
    );
    const showcasePublication = currentJsShowcasePublication(
      courseRegistration.descriptor.releaseId,
    );
    if (!auditPreview && !releasePublished && !showcasePublication.enabled) {
      notFound();
    }

    const releaseView = resolveWholeLessonReleaseView(
      courseRegistration.descriptor,
      {
        releaseId: releaseDescriptor.releaseId,
        releasePublished,
        strictCompleteAnimationIds: new Set(
          complete.map((animation) => animation.animationId),
        ),
      },
    );
    // The registered descriptor controls which layouts are eligible. Only a
    // dual-layout historical lesson can use the compatibility preference.
    const hostPresentation = resolveWholeLessonHostPresentation({
      declared: courseRegistration.descriptor.visualSkin.presentations,
      enabled: isModernWideShellEnabled(),
    });
    const novaCapabilities = resolveNovaClientCapabilities({
      grade: Number(grade),
      lesson: lessonNumber,
      releaseId: courseRegistration.descriptor.releaseId,
      hostPresentation,
    });
    const authSession = await readAuthSession();
    const privateAudioCalibrationAssets = grade === '4' && lessonNumber === 12
      && isG4L12PrivateAudioCalibrationAllowed({headers: await headers()})
      ? await readG4L12PrivateAudioCalibrationAssets() : null;
    const privateVb036Behavior = privateAudioCalibrationAssets !== null
      && grade === '4' && lessonNumber === 12
      && isG4L12PrivateAudioCalibrationAllowed({headers: await headers()})
      ? await readG4L12Vb036PrivateBehavior() : null;
    return <WholeLessonCoursePlayer
      audioEnabled={
        (isControlledCurrentJsPreview()
          && controlledPreviewReleaseAvailable(courseRegistration.descriptor.releaseId))
        || (courseRegistration.descriptor.releaseId === G5_L4_SHOWCASE_RELEASE_ID
          && isG5L4ShowcaseAudioAuthorized())
      }
      authStatus={authSession.status}
      candidateMode={designerView && (auditPreview || !releasePublished)}
      hostPresentation={hostPresentation}
      learningEventsEnabled={process.env.LRS_ENABLED === 'true'}
      reviewerMode={isReviewerInstrumentationEnabled()}
      locale={locale}
      novaCapabilities={novaCapabilities}
      novaTutorMode={novaTutorMode}
      privateAudioCalibrationAssets={privateAudioCalibrationAssets ?? undefined}
      privateVb036Behavior={privateVb036Behavior ?? undefined}
      previewSection={courseRegistration.descriptor.sections.find(({code}) => code === previewCode)?.code}
      registration={courseRegistration}
      releasePublished={releasePublished}
      strictCompleteMemberCount={releaseView.strictCompleteMemberCount}
    />;
  }

  if (releaseDescriptor) {
    const titleSpanish = display.es ?? releaseDescriptor.titleSpanish;
    const auditPreview = developmentAuditPreview;
    const completeAnimationIds = new Set(complete.map((animation) => animation.animationId));
    const releasePublished = isLessonReleasePublished(catalog, releaseDescriptor.releaseId);
    if (!auditPreview && !releasePublished) notFound();
    const statusById = Object.fromEntries(catalog.animations
      .filter((animation) => releaseDescriptor.memberAnimationIds.includes(animation.animationId))
      .map((animation) => [animation.animationId, animation.migration.status]));

    return <main id="main-content">
      <header className="archive-page-header archive-page-header--course">
        <Container>
          <p className="eyebrow">{spanish
            ? `Grado ${releaseDescriptor.grade} · Lección ${display.number}`
            : `Grade ${releaseDescriptor.grade} · Lesson ${display.number}`}</p>
          <h1 lang={titleSpanish && spanish ? 'es' : 'en'}>{
            titleSpanish && spanish
              ? titleSpanish
              : display.en ?? releaseDescriptor.titleEnglish
          }</h1>
          {spanish && !titleSpanish
            ? <p className="lesson-source-caveat">El catálogo fuente no contiene un título de lección en español; se muestra el título original en inglés sin inventar una traducción.</p>
            : null}
          <p>{auditPreview
            ? (spanish
                ? `Entorno local de auditoría: orden XML exacto de ${releaseDescriptor.activePageCount} páginas activas y el shell del curso.`
                : `Local audit environment: exact XML order for ${releaseDescriptor.activePageCount} active pages and the course shell.`)
            : (spanish
                ? `La lección completa se publica de forma atómica solo después de que sus ${releaseDescriptor.activePageCount} páginas y el shell superen la admisión estricta.`
                : `The complete lesson is published atomically only after all ${releaseDescriptor.activePageCount} pages and the shell pass strict admission.`)}</p>
        </Container>
      </header>
      <section className="catalog-section">
        <Container>
          <LessonMap
            auditPreview={auditPreview}
            completeAnimationIds={completeAnimationIds}
            descriptor={releaseDescriptor}
            locale={locale}
            releasePublished={releasePublished}
            statusById={statusById}
          />
        </Container>
      </section>
    </main>;
  }

  const animations = published
    .filter((item) => String(item.classification.grade) === grade && String(item.classification.lesson) === String(lessonNumber))
    .sort((a, b) => (a.classification.page?.ordinal ?? 0) - (b.classification.page?.ordinal ?? 0));
  const title = display[locale] ?? animations[0]?.classification.lessonTitleDisplay ?? `${spanish ? 'Grado' : 'Grade'} ${grade} · ${spanish ? 'Lección' : 'Lesson'} ${display.number}`;
  const sections = Map.groupBy(animations, (item) => item.classification.section?.code ?? 'OTHER');

  return <main id="main-content">
    <header className="archive-page-header archive-page-header--course">
      <Container>
        <p className="eyebrow">{spanish ? `Grado ${grade} · Lección ${display.number}` : `Grade ${grade} · Lesson ${display.number}`}</p>
        <h1>{title}</h1>
        <p>{spanish ? 'La secuencia conserva el orden de la lección original y solo enlaza contenido aprobado.' : 'The sequence preserves original lesson order and links only strict-complete content.'}</p>
      </Container>
    </header>
    <section className="catalog-section">
      <Container>
        {animations.length ? [...sections].map(([code, items]) => <section className="lesson-section" key={code}>
          <header><span>{code}</span><h2>{items[0]?.classification.section?.label ?? code}</h2></header>
          <ol>{items.map((animation) => <li key={animation.animationId}><Link href={`/animations/${animation.animationId}`}>{animation.classification.titleDisplay}</Link><small>{animation.classification.page?.number ?? '—'} · {animation.classification.domain}</small></li>)}</ol>
        </section>) : <div className="archive-empty">
          <h2>{spanish ? 'Esta lección aún no tiene páginas aprobadas.' : 'This lesson has no strict-complete pages yet.'}</h2>
          <p><Link href="/library">← {spanish ? 'Volver a la biblioteca' : 'Back to library'}</Link></p>
        </div>}
      </Container>
    </section>
  </main>;
}
