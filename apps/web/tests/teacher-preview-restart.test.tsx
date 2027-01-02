import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import test from 'node:test';
import {isValidElement, type ReactElement, type ReactNode} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

import {LocaleProvider} from '../i18n/navigation';
import {wholeLessonCourseRegistrations} from '../lib/whole-lesson-course-registry';

// Keep the real players, but hand their shell props to the test instead of drawing them.
const captured = globalThis as typeof globalThis & {shellProps?: {status: ReactNode}};
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.module.css')) return {format: 'module', shortCircuit: true, source: 'export default {}'};
    if (url.endsWith('/next/image.js')) return {format: 'module', shortCircuit: true, source: 'export default () => null'};
    if (url.endsWith('/components/legacy-responsive-lesson-shell.tsx')) {
      return {format: 'module', shortCircuit: true, source: `export const lessonSectionSymbol = () => null;
        export const LegacyResponsiveLessonShell = props => {globalThis.shellProps = props; return null;};`};
    }
    return next(url, context);
  },
});
const {WholeLessonCoursePlayer} = await import('../components/whole-lesson-course-player');
hooks.deregister();

function restartButton(node: ReactNode): (() => void) | undefined {
  if (Array.isArray(node)) return node.map(restartButton).find(Boolean);
  if (!isValidElement(node)) return undefined;
  const {children, onClick} = (node as ReactElement<{children?: ReactNode; onClick?: () => void}>).props;
  return onClick && /^Restart (?:tour|entire lesson)$/u.test(String(children)) ? onClick : restartButton(children);
}

test('Restart clears a student’s quiz answers but never from a teacher preview', () => {
  const saved = new Map<string, string>();
  Object.assign(globalThis, {window: {confirm: () => true, addEventListener() {}, removeEventListener() {}, localStorage: {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => saved.set(key, value),
    removeItem: (key: string) => saved.delete(key),
  }}});
  const registrations = wholeLessonCourseRegistrations();
  const custom = registrations.find(({player}) => player.kind === 'preserved-custom')!;
  const generic = registrations.find(({player}) => player.kind !== 'preserved-custom')!;
  for (const registration of [custom, generic]) {
    const quizPage = registration.descriptor.pages.find(({sectionCode}) => sectionCode === 'FQ')!;
    const key = `helpmath:quiz:v1:${quizPage.animationId}`;
    for (const previewSection of ['FQ', undefined]) {
      saved.set(key, 'a saved quiz');
      // Draw outside the browser, as the server does.
      const {window} = globalThis;
      Reflect.deleteProperty(globalThis, 'window');
      renderToStaticMarkup(<LocaleProvider locale="en">
        <WholeLessonCoursePlayer candidateMode={false} locale="en" previewSection={previewSection}
          registration={registration} releasePublished={false} strictCompleteMemberCount={0} />
      </LocaleProvider>);
      Object.assign(globalThis, {window});
      const restart = restartButton(captured.shellProps?.status);
      assert.ok(restart, registration.descriptor.releaseId);
      restart();
      assert.equal(saved.get(key), previewSection ? 'a saved quiz' : undefined,
        `${registration.descriptor.releaseId} / ${previewSection ?? 'student'}`);
    }
  }
});
