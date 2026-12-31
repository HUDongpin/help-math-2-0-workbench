import 'server-only';

import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {getWorkspaceRoot} from './catalog';
import type {PilotData} from './texas-pilot';
import {texasEnabled} from './texas-pilot-access';

const folder = () => resolve(getWorkspaceRoot(), 'curriculum/texas/pilot');
const digest = (s: Uint8Array|string) => createHash('sha256').update(s).digest('hex');
let cache: PilotData | undefined;

export function localPilot(host: string | null) {
  if (!texasEnabled(process.env,host)) return null;
  if (!cache) {
    const source = readFileSync(resolve(folder(),'runtime.json'),'utf8');
    const data = JSON.parse(source) as PilotData;
    const {revision,...payload} = data;
    const paths = JSON.parse(readFileSync(resolve(folder(),'paths.json'),'utf8'));
    const contents = data.topics.map(t=>({id:t.id,units:[...new Set(t.steps.map(s=>s.unit))],
      lab:t.lab,title:t.title,short:t.short,codes:t.steps.map(s=>s.codes.join('+'))}));
    if (digest(JSON.stringify(payload)) !== revision || !contents.length ||
        JSON.stringify(contents)!==JSON.stringify(paths)) {
      throw new Error('Texas pilot inputs changed. Rebuild the pilot.');
    }
    cache = data;
  }
  return cache;
}

export function localNarration(host: string|null,name: string) {
  if (!/^(en|es)-[a-f0-9]{24}\.mp3$/.test(name)) return null;
  const pilot = localPilot(host);
  const track = pilot && Object.values(pilot.tracks).find(t=>t.name===name);
  if (!track) return null;
  const bytes = readFileSync(resolve(folder(),'audio',name));
  if (bytes.length !== track.bytes || digest(bytes) !== track.sha256) {
    throw new Error('Unexpected Texas narration content');
  }
  return bytes;
}
