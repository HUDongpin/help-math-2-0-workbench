import assert from 'node:assert/strict';
import test from 'node:test';

import {workspaceSearch, workspaceView} from '../lib/workspace-view';

const view = (query: string, options: Parameters<typeof workspaceView>[1] = {designer: false}) =>
  workspaceView(new URLSearchParams(query), options);

test('each screen opens again from its own address', () => {
  for (const options of [{designer: false}, {designer: true}, {designer: false, trialRole: 'teacher'}] as const) {
    for (const role of ['student', 'teacher'] as const) {
      if ('trialRole' in options && role === 'student') continue;
      for (const screen of ['today', 'practice', 'words', 'lessons', 'studio', 'class', 'prep', 'notes'] as const) {
        for (const activity of ['stories', 'line', 'daily'] as const) {
          const opened = view(`role=${role}&screen=${screen}&activity=${activity}`, options);
          const again = view(workspaceSearch(opened, options), options);
          assert.deepEqual([again.role, again.screen], [opened.role, opened.screen]);
          if (opened.screen === 'practice') assert.equal(again.activity, activity);
        }
      }
    }
  }
});

test('an unknown or other-role screen opens that role’s home', () => {
  assert.equal(view('').screen, 'today');
  assert.equal(view('screen=class').screen, 'today');
  assert.equal(view('screen=notes').screen, 'today');
  assert.equal(view('role=teacher&screen=words').screen, 'studio');
  assert.equal(view('screen=words', {designer: false, trialRole: 'teacher'}).screen, 'studio');
  assert.equal(workspaceSearch(view(''), {designer: false}), '');
  assert.equal(view('role=teacher&screen=class', {designer: false, teacherAllowed: false}).role, 'student');
});
