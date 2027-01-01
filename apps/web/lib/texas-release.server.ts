import 'server-only';

import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {getWorkspaceRoot} from './catalog';
import type {PilotData} from './texas-pilot';
import {texasReleaseEnabled} from './texas-release-access';

let cache: PilotData | undefined;

/** Full server data. Send only the requested learning content to client components. */
export function getTexasRelease(): PilotData {
  if (!texasReleaseEnabled()) throw new Error('Texas release is disabled');
  if (!cache) {
    const file = join(getWorkspaceRoot(), 'apps/web/server-assets/texas-release/runtime.json');
    const {schema, sha256, data} = JSON.parse(readFileSync(file, 'utf8'));
    if (schema !== 'help-math-texas-release-v1' ||
        createHash('sha256').update(JSON.stringify(data)).digest('hex') !== sha256) {
      throw new Error('Texas release integrity check failed');
    }
    cache = data as PilotData;
  }
  return cache;
}
