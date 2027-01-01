import type {PublicAuthStatus} from './auth-session';

/**
 * Who may open the Teacher Console. Without real accounts everyone sees the
 * made-up classes. Once real sign-in is on, `?role=teacher` must never be
 * enough: no account is recorded as a teacher yet, so nobody gets in.
 *
 * When roles are stored on the server, pass the stored role here. Never take
 * it from the address, the browser or an editable profile. Class data needs
 * its own check of the class as well.
 */
export function teacherConsoleAccess(status: PublicAuthStatus): 'sample' | 'denied' {
  return status === 'disabled' ? 'sample' : 'denied';
}
