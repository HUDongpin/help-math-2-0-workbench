/** Dynamic HTML enforces a nonce in production. The parallel report-only
 * policy also probes strict-dynamic. Static adapters keep separate rules. */
export const CSP_REPORT_PATH = '/api/csp-report';
export const CSP_REPORT_GROUP = 'csp-report-only';
export const CSP_REPORTING_ENDPOINTS_HEADER = `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"`;

/** 128 random bits, base64. Generated per document request in the proxy. */
export function createCspNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

const reportDirectives = [`report-uri ${CSP_REPORT_PATH}`, `report-to ${CSP_REPORT_GROUP}`];

/** Same local-Clerk origins as next.config.ts securityHeaders. Empty unless local auth is ready. */
export const LOCAL_CLERK_SCRIPT_SOURCES = ' https://*.clerk.accounts.dev https://*.clerk.com https://*.protect.clerk.com';
export const LOCAL_CLERK_CONNECT_SOURCES = ' https://api.clerk.com https://*.clerk.accounts.dev https://*.clerk.com https://*.protect.clerk.com https://img.clerk.com';
export const LOCAL_CLERK_IMAGE_SOURCES = ' https://img.clerk.com';
export const LOCAL_CLERK_FRAME_SOURCES = ' https://*.protect.clerk.com';

/**
 * Page policy: same sources as the enforced securityHeaders policy, except
 * scripts must carry the per-request nonce ('strict-dynamic' lets those
 * scripts load their own chunks) instead of relying on 'unsafe-inline'.
 * Local Clerk origins are included only when the caller has enabled local auth.
 */
export function pageReportOnlyCsp(
  nonce: string,
  production = process.env.NODE_ENV === 'production',
  localClerk = false,
): string {
  const clerkConnect = localClerk ? LOCAL_CLERK_CONNECT_SOURCES : '';
  const clerkFrame = localClerk ? LOCAL_CLERK_FRAME_SOURCES : '';
  const clerkImage = localClerk ? LOCAL_CLERK_IMAGE_SOURCES : '';
  const clerkScript = localClerk ? LOCAL_CLERK_SCRIPT_SOURCES : '';
  return [
    "default-src 'self'",
    "base-uri 'self'",
    `connect-src 'self' https://challenges.cloudflare.com${clerkConnect}`,
    "font-src 'self' data:",
    "form-action 'self'",
    "frame-ancestors 'none'",
    `frame-src 'self' https://challenges.cloudflare.com${clerkFrame}`,
    `img-src 'self' data: blob:${clerkImage}`,
    "object-src 'none'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${production ? '' : " 'unsafe-eval' 'wasm-unsafe-eval'"} https://challenges.cloudflare.com${clerkScript}`,
    "style-src 'self' 'unsafe-inline'",
    "worker-src 'self' blob:",
    ...reportDirectives,
  ].join('; ');
}

/**
 * Embedded course adapter policy: these are static files, so no per-request
 * nonce is possible. The probe mirrors the enforced adapter policy minus
 * script 'unsafe-inline', to measure how much inline script the adapters use.
 */
export const EMBEDDED_COURSE_ADAPTER_REPORT_ONLY_CSP = [
  "default-src 'self'",
  "base-uri 'self'",
  "connect-src 'none'",
  "font-src 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
  "img-src 'self' data:",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  ...reportDirectives,
].join('; ');
