import {BoundedBodyReadError,readBoundedUtf8Body} from '@/lib/bounded-body.server';
import {texasReleaseEnabled} from '@/lib/texas-release-access';
import {getTexasRelease} from '@/lib/texas-release.server';
import {checkPractice} from '@/lib/texas-study-data.server';

export async function POST(request:Request){
  const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex'};
  const reject=(status:number)=>new Response(null,{status,headers});
  if(!texasReleaseEnabled())return reject(404);
  if(request.headers.get('sec-fetch-site')==='cross-site')return reject(403);
  if(request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return reject(415);
  let input:unknown;
  try {
    input=JSON.parse((await readBoundedUtf8Body(request.body,2048)).text);
  } catch(e){
    return reject(e instanceof BoundedBodyReadError && e.failure==='too-large'?413:400);
  }
  const result=checkPractice(getTexasRelease(),input);
  return result?Response.json(result,{headers}):reject(400);
}
