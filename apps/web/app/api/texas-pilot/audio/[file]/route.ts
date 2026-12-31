import {resolveByteRange} from '@/lib/media-byte-range';
import {pilotHost} from '@/lib/texas-pilot-access';
import {localNarration} from '@/lib/texas-pilot.server';

export async function GET(request: Request, {params}: {params: Promise<{file:string}>}) {
  const {file} = await params;
  const headers = new Headers({
    'Accept-Ranges':'bytes',
    'Cache-Control':'private, no-store',
    'X-Content-Type-Options':'nosniff',
    'X-Robots-Tag':'noindex, nofollow',
  });
  const audio = localNarration(pilotHost(request.headers), file);
  if (!audio) return new Response(null,{status:404,headers});
  const range = resolveByteRange(request.headers.get('range'), audio.length);
  if (range === 'unsatisfiable') {
    headers.set('Content-Range','bytes */'+audio.length);
    return new Response(null,{status:416,headers});
  }
  const output = range ? audio.subarray(range.start,range.end+1) : audio;
  if (range) headers.set('Content-Range',`bytes ${range.start}-${range.end}/${audio.length}`);
  headers.set('Content-Type','audio/mpeg');
  headers.set('Content-Length',String(output.byteLength));
  return new Response(output,{status:range?206:200,headers});
}
