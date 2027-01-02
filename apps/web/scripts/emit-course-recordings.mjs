#!/usr/bin/env node
// Keep the original course path on both sides of the authenticated rewrite.
// Never overwrite a source recording, even when another lesson reuses it.
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const web = fileURLToPath(new URL('../', import.meta.url));
const json = async file => JSON.parse(await readFile(path.join(web, file), 'utf8'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const [lesson, quiz, supplement] = await Promise.all([
  json('../../packages/demos/src/math-lesson-readings.json'),
  json('../../packages/demos/src/math-quiz-readings.json'),
  json('config/current-js-controlled-preview-supplement.v1.json'),
]);
const originals = new Map(supplement.entries.map(row => [row.assetPath, row.sha256]));
const outputs = new Set();
for (const [key, pin] of [...Object.entries(lesson), ...Object.entries(quiz)]) {
  if (outputs.has(key) || !/^courses\/course-[a-z0-9-]+\/audio\/[a-zA-Z0-9_-]+\.mp3$/u.test(key) ||
      !/^[a-f0-9]{64}$/u.test(pin.sha256) || originals.get(key) !== pin.originalSha256) {
    throw new Error('Unexpected recording source: ' + key);
  }
  const bytes = await readFile(path.join(web, 'server-assets/math-revisions', pin.sha256 + '.mp3'));
  if (bytes.length !== pin.bytes || digest(bytes) !== pin.sha256) throw new Error('Recording changed: ' + key);
  const target = path.join(web, 'public/current-js-preview-assets/math-revisions', key);
  await mkdir(path.dirname(target), {recursive: true});
  await writeFile(target, bytes);
  outputs.add(key);
}
console.log('Verified and emitted ' + outputs.size + ' revised recording paths.');
