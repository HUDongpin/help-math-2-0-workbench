// New questions for the adaptive trial in unit 3-01. They stay out of
// runtime.json, so its revision and every saved answer sheet stay valid.
//   node curriculum/texas/pilot/fresh-checks.mjs --narrate   record new or changed prompts
//   node curriculum/texas/pilot/fresh-checks.mjs             verify without writing
import assert from 'node:assert/strict';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {sha} from '../../shared/library.mjs';
import {arithmeticSpeech, data, folder, placeSpeech, speak, speechKey} from './narrate.mjs';

const write = process.argv.includes('--narrate');
const bank = data('fresh-checks');
const pilot = data('runtime');
const steps = pilot.topics.find(t => t.id === 'place3').steps;
const pair = value => Array.isArray(value) && value.length === 2 && value.every(s => typeof s === 'string' && s.trim());
assert.deepEqual(Object.keys(bank).sort(), steps.map(s => s.codes[0]).sort());

const out = join(folder, 'fresh-runtime.json');
const audio = join(folder, 'fresh-audio');
let prior = {tracks: {}};
try { prior = JSON.parse(readFileSync(out, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const dir = write ? mkdtempSync(join(tmpdir(), 'help-math-fresh-')) : null;
if (write) mkdirSync(audio, {recursive: true});
const questions = {}, tracks = {};
let recorded = 0;
try {
  for (const step of steps) {
    const code = step.codes[0], rows = bank[code];
    assert.equal(rows.length, 6, code);
    const used = new Set([...step.questions, step.retest].map(q => q.prompt[0]));
    questions[step.id] = [];
    for (const [n, q] of rows.entries()) {
      assert(pair(q.prompt) && pair(q.why) && !used.has(q.prompt[0]), code + ' ' + n);
      used.add(q.prompt[0]);
      if (q.choices) {
        assert(q.choices.length === 3 && q.choices.every(pair) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3);
        for (const i of [0, 1]) assert.equal(new Set(q.choices.map(c => c[i])).size, 3);
      } else assert(Number.isSafeInteger(q.answer) && q.answer > 0);
      const clip = [];
      for (const [i, lang] of ['en', 'es'].entries()) {
        const key = `${lang}/${code}/fresh${n}`;
        const lines = [arithmeticSpeech(placeSpeech(q.prompt[i], lang), lang)];
        let track = prior.tracks[key];
        if (track?.speechKey !== speechKey(lines, lang)) {
          assert(write, 'Missing or changed narration for ' + key);
          track = await speak(lines, lang, dir, audio);
          recorded++;
        }
        assert.equal(sha(readFileSync(join(audio, track.name))), track.sha256, key);
        tracks[key] = track;
        clip.push(key);
      }
      questions[step.id].push({id: `${step.id}-fresh-v1-${n + 1}`, ...q, clip});
    }
  }
} finally {
  if (dir) rmSync(dir, {recursive: true});
}
const payload = {questions, tracks};
const result = JSON.stringify({...payload, revision: sha(JSON.stringify(payload))}, null, 2) + '\n';
if (write) writeFileSync(out, result);
else assert.equal(readFileSync(out, 'utf8'), result, 'Run with --narrate to update fresh-runtime.json');
console.log('Fresh questions', Object.values(questions).flat().length, '· clips', Object.keys(tracks).length, '· recorded', recorded);
