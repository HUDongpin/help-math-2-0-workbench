// Run in a server-only process. Keep React renderer imports in a separate client process.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {wholeLessonCourseRegistrations} from '../lib/whole-lesson-course-registry.ts';
import {G678_VERCEL_PREVIEW_INPUT_DIR} from '../lib/g678-release-runtime-lock.ts';
import {verifyRoster, verifySequences} from './release-roster.mjs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const lessons = read('../config/current-js-controlled-preview.v1.json').courses;
const elementary = wholeLessonCourseRegistrations();
assert.equal(elementary.length, 29, 'G3–G5 must register all 29 lessons');
const courses = [];
const sequences = [];

function add(path, descriptor) {
  const {pages, course, releaseId} = descriptor;
  assert.equal(course.courseShellCount ?? 0, 0, path);
  assert.equal(pages.length, course.activePageCount, path);
  const ids = pages.map(({globalPageOrdinal, animationId, rendererAvailability}, index) => {
    assert.equal(globalPageOrdinal, index + 1, path);
    assert.equal(rendererAvailability.kind, 'registered', `${path} missing renderer ${animationId}`);
    assert.equal(rendererAvailability.moduleKey, animationId, path);
    return animationId;
  });
  courses.push({path, pageCount: ids.length, releaseId, firstAnimationId: ids[0]});
  sequences.push(ids);
}

for (const lesson of lessons) {
  const {grade, lesson: number, releaseId, href, pageCount} = lesson;
  const path = `/courses/${grade}/${number}`;
  const descriptor = elementary.find(entry => entry.descriptor.course.href === path)?.descriptor;
  assert(descriptor, `Missing elementary course ${path}`);
  assert.equal(href, path + '?mode=focus');
  assert.equal(descriptor.releaseId, releaseId, path);
  assert.equal(descriptor.pages.length, pageCount, path);
  add(path, descriptor);
}

const catalog = read(`../${G678_VERCEL_PREVIEW_INPUT_DIR}/REGISTERED-COURSES.json`);
for (const {moduleCode, lessonNumber, descriptor, hfrPageCount} of catalog.lessons) {
  const path = `/courses/shared/${moduleCode.toLowerCase()}/${lessonNumber}`;
  assert.equal(descriptor.course.moduleCode, moduleCode, path);
  assert.equal(descriptor.course.lesson, lessonNumber, path);
  assert.equal(descriptor.course.gradeScope, 'G6-G8-shared', path);
  assert.equal(descriptor.pages.length, hfrPageCount, path);
  add(path, descriptor);
}
verifyRoster(courses);
verifySequences(sequences);
console.log('Course roster: 29 elementary (1,751 placements) + 44 shared (2,282 placements).');

if (process.argv.includes('--load-renderers')) {
  const check = spawnSync(process.execPath,
    ['--import', 'tsx', fileURLToPath(new URL('./verify-course-loaders.mjs', import.meta.url))], {
      input: JSON.stringify(sequences.flat()),
      stdio: ['pipe', 'inherit', 'inherit'],
      // Mirror the values compiled into the public loader, in this child only.
      env: {PATH: process.env.PATH, NODE_ENV: 'production', HELP_MATH_G678_CURRENT_JS_EXPERIENCE: '1'},
    });
  if (check.error) throw check.error;
  assert.equal(check.status, 0, 'Lesson renderer import failed');
}
