// node --import tsx scripts/narrate-ccss-supplements.mjs [--write]
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {lessons, explain} from '../apps/web/components/ccss/content.ts';
import {modelLines} from '../apps/web/components/ccss/model-lines.ts';
import {sha, root} from '../curriculum/shared/library.mjs';
import {speak, speechKey} from '../curriculum/texas/pilot/narrate.mjs';
import {spokenMath} from './lib/ccss-supplement-speech.mjs';

const folder = join(root, 'catalog/ccss/supplement-audio');
const index = join(folder, 'tracks.json');
const write = process.argv.includes('--write');
const previous = existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : {};
const requests = [];
for (const lang of ['en', 'es']) {
  const es = lang === 'es';
  const read = pair => spokenMath(pair[es ? 1 : 0], lang);
  const add = (key, spoken) => {
    assert(spoken && !/[∠′°×÷=+−/]/u.test(spoken), spoken);
    requests.push({key: lang + '-' + key, lang, spoken});
  };
  for (const [id, lesson] of Object.entries(lessons)) {
    const title = read(lesson.title).replace(/([^.!?])$/u, '$1.');
    add(id + '-intro', title + ' ' + read(lesson.objective));
    add(id + '-directions', read(lesson.explanation));
    for (const [i, step] of lesson.steps.entries()) {
      const prefix = id + '-q' + (i + 1);
      add(prefix + '-prompt', read(step.prompt));
      for (const [n, choice] of (step.choices ?? []).entries()) {
        const label = es ? ['Primera opción', 'Segunda opción', 'Tercera opción']
          : ['First option', 'Second option', 'Third option'];
        add(prefix + '-choice' + (n + 1), label[n] + '. ' + read(choice));
      }
      add(prefix + '-retry', (es ? 'Inténtalo de nuevo. ' : 'Try again. ') + read(step.hint));
      add(prefix + '-correct', (es ? '¡Correcto! ' : 'Correct! ') + read(step.reason));
    }
    add(id + '-explain', read(explain[id].prompt));
    add(id + '-example', read(explain[id].example));
  }
  add('equation', es
    ? 'Escribe la suma conocida después del signo más, luego el total después del signo igual. Abajo, escribe el valor de equis.'
    : 'Enter the known sum after the plus sign, then the total after the equals sign. Below, enter the value of X.');
  for (let n = 0; n <= 4; n++) {
    add('score-' + n, es ? 'Aciertos al primer intento. ' + n + ' de cuatro.'
      : 'Correct on the first try. ' + n + ' out of four.');
  }
  for (const [cue, pair] of Object.entries(modelLines)) {
    const prefix = /^jump-\d+$/u.test(cue) ? (es ? 'Llegaste al ' : 'You reached ') : '';
    const words = pair[es ? 1 : 0];
    add('model-' + cue, prefix ? prefix + words.toLowerCase() : words);
  }
}
assert.equal(new Set(requests.map(r => r.key)).size, requests.length);
const stage = write ? mkdtempSync(join(tmpdir(), 'ccss-speech-')) : null;
const tracks = {};
const rendered = new Map();
try {
  if (write) mkdirSync(folder, {recursive: true});
  for (const [key, track] of Object.entries(previous)) {
    const path = join(folder, track.name);
    if (existsSync(path) && sha(readFileSync(path)) === track.sha256) rendered.set(track.speechKey, track);
    else assert(write, 'Missing or damaged recording ' + key);
  }
  async function render({key, lang, spoken}, i) {
    const lines = [spoken];
    const hash = speechKey(lines, lang);
    if (!rendered.has(hash)) {
      assert(write, 'Missing or stale recording ' + key);
      const slot = join(stage, String(i));
      mkdirSync(slot, {recursive: true});
      rendered.set(hash, speak(lines, lang, slot, folder));
    }
    return [key, {...await rendered.get(hash), spoken}];
  }
  for (let start = 0; start < requests.length; start += 4) {
    const batch = await Promise.allSettled(requests.slice(start, start + 4).map(render));
    for (const result of batch) {
      if (result.status === 'rejected') throw result.reason;
      const [key, clip] = result.value;
      tracks[key] = clip;
    }
    if (write && start % 40 === 0) console.log(start + batch.length, '/', requests.length);
  }
  if (write) {
    const pending = index + '.' + process.pid + '.tmp';
    writeFileSync(pending, JSON.stringify(tracks, null, 2) + '\n', {flag: 'wx'});
    renameSync(pending, index);
  } else assert.deepEqual(tracks, previous, 'Rebuild the CCSS narration index');
  for (const lang of ['en', 'es']) {
    const clips = Object.entries(tracks).filter(([k]) => k.startsWith(lang + '-')).map(([, clip]) => clip);
    console.log(lang, clips.length, 'cues,', new Set(clips.map(t => t.name)).size, 'files,',
      Math.round(clips.reduce((sum, t) => sum + t.duration, 0)), 'seconds');
  }
} finally {
  if (stage) rmSync(stage, {recursive: true, force: true});
}
