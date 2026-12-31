import {NextResponse} from 'next/server';

import {readBoundedUtf8Body} from '@/lib/bounded-body.server';
import {GUEST_ACCESS_COOKIE, guestAccessEnabled, guestCredential} from '@/lib/guest-access.server';
import {isSameOriginServerRequest} from '@/lib/same-origin-request.server';

export const dynamic = 'force-dynamic';

function reply(status: number) {
  return new NextResponse(null, {
    status,
    headers: {'Cache-Control': 'private, no-store, max-age=0', 'X-Robots-Tag': 'noindex, nofollow'},
  });
}

function withCookie(request: Request, value: string, maxAge: number) {
  const response = reply(204);
  response.cookies.set(GUEST_ACCESS_COOKIE, value, {
    httpOnly: true,
    maxAge,
    path: '/',
    sameSite: 'lax',
    secure: request.headers.get('origin')!.startsWith('https:'),
  });
  return response;
}

export async function POST(request: Request) {
  if (!guestAccessEnabled()) return reply(404);
  if (!isSameOriginServerRequest(request)) return reply(403);
  let input: {username?: unknown; password?: unknown} | null;
  try {
    input = JSON.parse((await readBoundedUtf8Body(request.body, 1_024)).text);
  } catch {
    return reply(400);
  }
  const credential = guestCredential(input?.username, input?.password);
  // 400 days is the longest that browsers keep a cookie.
  return credential ? withCookie(request, credential, 400 * 86_400) : reply(401);
}

export async function DELETE(request: Request) {
  return isSameOriginServerRequest(request) ? withCookie(request, '', 0) : reply(403);
}
