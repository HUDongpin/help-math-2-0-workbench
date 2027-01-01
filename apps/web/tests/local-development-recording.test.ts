import assert from 'node:assert/strict';
import test from 'node:test';

import {localDevelopmentRecording} from '../lib/controlled-current-js-preview';

const recording = 'courses/course-g04-l03-fq-001/audio/host-intro-1.mp3'.split('/');

test('local development can play a packaged lesson recording', () => {
  assert.equal(
    localDevelopmentRecording(recording, {NODE_ENV: 'development'})?.assetPath,
    recording.join('/'),
  );
});

test('production, hosted and test environments never use the local shortcut', () => {
  for (const env of [
    {}, {NODE_ENV: 'production'}, {NODE_ENV: 'test'},
    {NODE_ENV: 'production', VERCEL_ENV: 'production'},
    {NODE_ENV: 'development', VERCEL_ENV: 'preview'},
  ]) assert.equal(localDevelopmentRecording(recording, env), undefined);
});

test('only registered recordings qualify', () => {
  const env = {NODE_ENV: 'development'};
  for (const path of [
    'courses/course-g04-l03-fq-001/audio/host-intro-9.mp3',
    'courses/course-g04-l03-fq-001/canvas-renderer.js',
    '../host-intro-1.mp3',
  ]) assert.equal(localDevelopmentRecording(path.split('/'), env), undefined, path);
});
