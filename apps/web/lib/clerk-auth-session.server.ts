import 'server-only';

import type {AuthSession} from './auth-session';
import {isLocalAuthEnabled} from './local-auth-access';

export async function readAuthSession(): Promise<AuthSession> {
  if (!isLocalAuthEnabled()) return {status: 'disabled'};

  const {auth} = await import('@clerk/nextjs/server');
  const session = await auth();
  if (!session.userId || !session.sessionId) return {status: 'signed-out'};

  return {
    provider: 'clerk',
    providerSubject: session.userId,
    sessionId: session.sessionId,
    status: 'signed-in',
  };
}
