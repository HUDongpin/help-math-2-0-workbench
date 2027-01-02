import {NextResponse, type NextRequest} from 'next/server';

import {isPublic1751Production} from '@/lib/current-js-1751-public-production';
import {trialDemoEnabled} from '@/lib/trial-demo-access';
import {readBoundedUtf8Body} from '@/lib/bounded-body.server';
import {GUEST_ACCESS_COOKIE, GUEST_MAX_AGE, guestAccessEnabled, guestCredential, isGuestCredential} from '@/lib/guest-access.server';
import {isSameOriginServerRequest} from '@/lib/same-origin-request.server';

export const dynamic = 'force-dynamic';

function enabled(request: Request) {
  return guestAccessEnabled() && process.env.LRS_ENABLED !== 'true' && process.env.CLERK_LOCAL_AUTH_ENABLED !== 'true' &&
    (isPublic1751Production() || trialDemoEnabled(process.env, request.headers.get('host')));
}

const headers = {'Cache-Control': 'private, no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow'};

function reply(status: number) {
  return new NextResponse(null, {status, headers});
}

function withCookie(request: Request, value: string, maxAge: number) {
  const response = reply(204);
  response.cookies.set(GUEST_ACCESS_COOKIE, value, {
    httpOnly: true,
    maxAge,
    path: '/api/guest-access',
    sameSite: 'lax',
    secure: request.headers.get('origin')!.startsWith('https:'),
  });
  return response;
}

// Per-visitor state belongs here, outside the cacheable locale layout.
export function GET(request: NextRequest) {
  if (!enabled(request)) return reply(404);
  const site = request.headers.get('sec-fetch-site');
  if ((site && site !== 'same-origin' && site !== 'none') ||
      (request.headers.has('origin') && !isSameOriginServerRequest(request))) return reply(403);
  const invited = isGuestCredential(request.cookies.get(GUEST_ACCESS_COOKIE)?.value);
  return NextResponse.json({invited}, {headers});
}

export async function POST(request: Request) {
  if (!enabled(request)) return reply(404);
  if (!isSameOriginServerRequest(request)) return reply(403);
  let input: {username?: unknown; password?: unknown} | null;
  try {
    input = JSON.parse((await readBoundedUtf8Body(request.body, 1_024)).text);
  } catch {
    return reply(400);
  }
  const credential = guestCredential(input?.username, input?.password);
  // 400 days is the longest that browsers keep a cookie.
  return credential ? withCookie(request, credential, GUEST_MAX_AGE) : reply(401);
}

export async function DELETE(request: Request) {
  return isSameOriginServerRequest(request) ? withCookie(request, '', 0) : reply(403);
}
