// Only learning content and current, content-addressed recordings ship. The
// source corpus and earlier narration revisions stay out of the browser.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {
  lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync,
  rmSync, rmdirSync, unlinkSync, writeFileSync,
} from 'node:fs';
import {join, resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..');
const source = join(root, 'curriculum/texas/pilot');
const web = join(root, 'apps/web');
const audio = join(web, 'public/texas-audio');
const server = join(web, 'server-assets/texas-release');
const schema = 'help-math-texas-release-v1';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const read = name => JSON.parse(readFileSync(join(source, name + '.json'), 'utf8'));
const check = process.argv[2] === '--check';
assert(process.argv.length === (check ? 3 : 2), 'Use prepare-texas-release.mjs [--check]');

function packageData() {
  const {revision, ...data} = read('runtime');
  assert.equal(digest(JSON.stringify(data)), revision, 'Texas curriculum revision mismatch');
  const titles = read('lesson-titles');
  const paths = data.topics.map(t => ({
    id: t.id, units: [...new Set(t.steps.map(s => s.unit))], lab: t.lab,
    title: t.title, short: t.short, codes: t.steps.map(s => s.codes.join('+')),
  }));
  assert.deepEqual(paths, read('paths'), 'Texas path inventory mismatch');
  assert.equal(paths.length, 56);
  assert.equal(new Set(paths.flatMap(t => t.units)).size, 58);
  const steps = data.topics.flatMap(t => t.steps);
  assert.equal(steps.length, 270);
  assert.equal(new Set(steps.flatMap(s => s.codes)).size, 271);
  assert.deepEqual(Object.keys(titles).sort(), paths.flatMap(t => t.codes).sort());
  const tracks = {};
  for (const step of steps) {
    const key = step.codes.join('+');
    const pair = titles[key];
    assert(Array.isArray(pair) && pair.length === 2 &&
      pair.every(text => typeof text === 'string' && text.trim()), 'Missing title for ' + key);
    step.lessonTitle = pair;
    for (const activity of [step, ...step.questions, step.retest]) {
      assert.equal(activity.clip.length, 2);
      for (const [i, lang] of ['en', 'es'].entries()) {
        const id = activity.clip[i];
        assert(id.startsWith(lang + '/') && !Object.hasOwn(tracks, id), 'Invalid Texas clip ID');
        const {name, sha256, bytes, starts, duration, voice} = data.tracks[id];
        assert.equal(name, lang + '-' + sha256.slice(0, 24) + '.mp3');
        tracks[id] = {name, sha256, bytes, starts, duration, voice};
      }
    }
  }
  assert.equal(Object.keys(tracks).length, 3236);
  assert.equal(Object.keys(data.tracks).length, 3236);
  const payload = {version: data.version, revision, topics: data.topics, tracks};
  const json = JSON.stringify(payload);
  assert(!/\/(?:Volumes|Users|home|private|tmp)\/|file:\/\/|[A-Za-z]:\\\\/u.test(json),
    'Local file paths are not release data');
  return {schema, sha256: digest(json), data: payload};
}

function files(dir) {
  const stat = lstatSync(dir, {throwIfNoEntry: false});
  if (!stat) return [];
  assert(stat.isDirectory(), 'Expected a real directory at ' + dir);
  return readdirSync(dir).sort();
}

function recording(dir, track) {
  assert(/^(en|es)-[a-f0-9]{24}\.mp3$/.test(track.name));
  const target = join(dir, track.name);
  assert(lstatSync(target).isFile(), 'Invalid recording ' + track.name);
  const bytes = readFileSync(target);
  assert(bytes.length === track.bytes && digest(bytes) === track.sha256,
    'Recording mismatch for ' + track.name);
  return bytes;
}

// Never delete or overwrite unknown files, including in a disabled build.
function existingPackage() {
  const entries = files(server);
  const names = files(audio);
  if (!entries.length && !names.length) return null;
  assert.deepEqual(entries, ['runtime.json'], 'Unexpected files in Texas release directory');
  const file = join(server, 'runtime.json');
  assert(lstatSync(file).isFile());
  const previous = JSON.parse(readFileSync(file, 'utf8'));
  assert(previous.schema === schema && digest(JSON.stringify(previous.data)) === previous.sha256,
    'Invalid existing Texas bundle');
  const tracks = Object.values(previous.data.tracks);
  assert.deepEqual(names, tracks.map(t => t.name).sort(), 'Unexpected Texas audio inventory');
  for (const track of tracks) recording(audio, track);
  return previous;
}

function removePrevious(previous) {
  if (!previous) return;
  for (const track of Object.values(previous.data.tracks)) unlinkSync(join(audio, track.name));
  unlinkSync(join(server, 'runtime.json'));
}

function prepare() {
  const previous = existingPackage();
  if (process.env.HELP_MATH_TEXAS_RELEASE !== '1') {
    if (check) assert(!previous, 'Disabled release still contains Texas files');
    else removePrevious(previous);
    return {enabled: false, recordings: 0};
  }
  const bundle = packageData();
  const tracks = Object.values(bundle.data.tracks);
  assert.equal(new Set(tracks.map(t => t.name)).size, tracks.length);
  if (check) assert.equal(previous?.sha256, bundle.sha256, 'Missing or stale Texas release');
  if (previous?.sha256 === bundle.sha256) {
    for (const track of tracks) recording(join(source, 'audio'), track);
  } else {
    // Stage outside public/ so a failed source check leaves the previous build intact.
    mkdirSync(join(web, 'server-assets'), {recursive: true});
    const stage = mkdtempSync(join(web, 'server-assets/.texas-'));
    try {
      for (const track of tracks) {
        const bytes = recording(join(source, 'audio'), track);
        writeFileSync(join(stage, track.name), bytes, {flag: 'wx'});
      }
      writeFileSync(join(stage, 'runtime.json'), JSON.stringify(bundle), {flag: 'wx'});
      mkdirSync(server, {recursive: true});
      mkdirSync(audio, {recursive: true});
      removePrevious(previous);
      rmdirSync(audio);
      renameSync(join(stage, 'runtime.json'), join(server, 'runtime.json'));
      renameSync(stage, audio);
    } finally {
      rmSync(stage, {force: true, recursive: true});
    }
  }
  return {enabled: true, revision: bundle.data.revision, sha256: bundle.sha256,
    recordings: tracks.length, bytes: tracks.reduce((n, track) => n + track.bytes, 0)};
}
console.log(JSON.stringify(prepare()));
