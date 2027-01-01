import {createHash} from 'node:crypto';
import {readFile, stat} from 'node:fs/promises';
import {join} from 'node:path';
import {getWorkspaceRoot} from '@/lib/catalog';
import {isExactLoopbackHostHeader} from '@/lib/local-reference-diagnostic-access';
import {resolveByteRange} from '@/lib/media-byte-range';

interface Track {
  name: string;
  bytes: number;
  sha256: string;
}

let index: {version: string; tracks: Record<string, Track>} | undefined;

async function readTrack(cue: string) {
  const folder = join(getWorkspaceRoot(), 'catalog/ccss/supplement-audio');
  const path = join(folder, 'tracks.json');
  const info = await stat(path);
  const version = [info.ino, info.size, info.mtimeMs].join('/');
  if (index?.version !== version) {
    index = {version, tracks: JSON.parse(await readFile(path, 'utf8'))};
  }
  const track = index.tracks[cue];
  if (!track || !/^(en|es)-[a-f0-9]{24}\.mp3$/u.test(track.name) ||
      !track.name.startsWith(cue.slice(0, 3))) return null;
  const bytes = await readFile(join(folder, track.name));
  if (bytes.length !== track.bytes || createHash('sha256').update(bytes).digest('hex') !== track.sha256) {
    return null;
  }
  return bytes;
}

export async function GET(request: Request, {params}: {params: Promise<{file: string}>}) {
  const {file} = await params;
  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex, nofollow',
  });
  const forwarded = request.headers.get('x-forwarded-host');
  if (process.env.NODE_ENV !== 'development' || process.env.VERCEL || process.env.VERCEL_ENV ||
      !isExactLoopbackHostHeader(request.headers.get('host')) ||
      (forwarded !== null && !isExactLoopbackHostHeader(forwarded)) ||
      !/^(en|es)-[a-z0-9-]+\.mp3$/u.test(file)) {
    return new Response(null, {status: 404, headers});
  }
  const bytes = await readTrack(file.slice(0, -4)).catch(() => null);
  if (!bytes) return new Response(null, {status: 404, headers});
  const range = resolveByteRange(request.headers.get('range'), bytes.length);
  if (range === 'unsatisfiable') {
    headers.set('Content-Range', 'bytes */' + bytes.length);
    return new Response(null, {status: 416, headers});
  }
  const body = range ? bytes.subarray(range.start, range.end + 1) : bytes;
  if (range) headers.set('Content-Range', `bytes ${range.start}-${range.end}/${bytes.length}`);
  headers.set('Content-Type', 'audio/mpeg');
  headers.set('Content-Length', String(body.length));
  return new Response(body, {status: range ? 206 : 200, headers});
}
